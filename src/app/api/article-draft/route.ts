import { readDraft } from "@/logaxp/lib/articles/draft";

export const maxDuration = 60;
const error = (status: number, code: string) => Response.json({code}, {status});
const properties = {title:{type:"string"}, summary:{type:"string"}, body:{type:"string"}};

export async function POST(req: Request) {
  const authorization = req.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return error(401,"session");
  const {brief} = await req.json().catch(() => null) ?? {};
  if (typeof brief !== "string" || brief.trim().length < 20 || brief.length > 4000) return error(400,"brief");
  const base = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5500/api/v1").replace(/\/+$/, "");
  try {
    const me = await fetch(base+"/auth/me", {
      headers: {authorization}, cache:"no-store", redirect:"error", signal:AbortSignal.timeout(6000)
    });
    if (!me.ok) return error(me.status === 401 ? 401 : me.status === 403 ? 403 : 503,"session");
    const account = await me.json();
    if ((account?.isSiteAdmin ?? account?.user?.isSiteAdmin) !== true) return error(403,"access");
  } catch { return error(503,"session"); }

  const key = process.env.OPENAI_API_KEY?.trim();
  // Installations with AI provisioned on the existing API retain that integration.
  if (!key) return error(503,"use_backend");
  try {
    const res = await fetch("https://api.openai.com/v1/responses", {
      method:"POST", redirect:"error", cache:"no-store", signal:AbortSignal.timeout(48000),
      headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},
      body:JSON.stringify({
        model:process.env.OPENAI_ARTICLE_MODEL || "gpt-4.1-mini", store:false, max_output_tokens:3200,
        instructions:"Draft a useful LogaXP blog article from the supplied brief. Do not invent facts, testimonials, names or statistics. Title 3-180 characters, summary 1-320 characters. Body in Markdown with short paragraphs, level two headings and lists where useful. Omit the title from the body. No HTML, images or links.",
        input:brief,
        text:{format:{type:"json_schema",name:"article",strict:true,schema:{
          type:"object",additionalProperties:false,properties,required:Object.keys(properties)
        }}}
      })
    });
    if ([401,403].includes(res.status)) return error(503,"key");
    if (res.status===429) return error(429,"limit");
    if (!res.ok) return error(502,"provider");
    const data = await res.json();
    if (data.status!=="completed" || !Array.isArray(data.output)) return error(502,"incomplete");
    const parts: {type:string;text?:string}[] = data.output.flatMap((item:{content?:unknown[]})=>item.content ?? []);
    if (parts.some(part=>part.type==="refusal")) return error(422,"refusal");
    const content = parts.find(part=>part.type==="output_text")?.text;
    const draft = typeof content==="string" ? readDraft(JSON.parse(content)) : null;
    if (!draft) return error(502,"incomplete");
    return Response.json(draft,{headers:{"Cache-Control":"no-store"}});
  } catch (e) {
    return e instanceof SyntaxError ? error(502,"incomplete") : error(504,"timeout");
  }
}