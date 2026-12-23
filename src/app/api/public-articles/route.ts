import { listArticles } from "@/logaxp/lib/articles/server";

export async function GET(){
  try {
    return Response.json(await listArticles(),{headers:{"Cache-Control":"public, max-age=30"}});
  } catch {
    return Response.json([],{headers:{"Cache-Control":"no-store"}});
  }
}
