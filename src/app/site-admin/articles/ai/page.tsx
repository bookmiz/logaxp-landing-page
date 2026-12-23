"use client";
import {useState,useRef,useEffect} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {ArrowLeft,ArrowRight,Sparkles,LoaderCircle} from "lucide-react";
import {isAxiosError} from "axios";
import {api} from "@/logaxp/lib/api/apiClient";
import {readDraft} from "@/logaxp/lib/articles/draft";
import {ArticleBody} from "../../../blog/ArticleBody";
import {useStudio} from "../studio";

const messages: Record<string,string> = {
  key:"The provider rejected the API key. Check OPENAI_API_KEY in the server environment.",
  session:"Could not verify this session. Sign in again or retry.",
  refusal:"The provider declined this brief. Revise the topic and try again.",
  incomplete:"The response was incomplete. Shorten the brief and retry.",
  timeout:"Drafting timed out. Try a shorter brief.",
  limit:"The provider has reached a usage limit. Check the project quota or retry later.",
};
const editorPath = "/site-admin/articles";

export default function AiPage() {
  const {article,setArticle,brief,setBrief,proposal,setProposal,setBackup} = useStudio();
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const request = useRef<AbortController|null>(null);
  useEffect(()=>()=>request.current?.abort(),[]);
  const router = useRouter();
  const hasContent = !!(article.title || article.summary || article.body);

  async function generate() {
    if (request.current || brief.trim().length<20) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError("");
    const options = {signal:controller.signal,timeout:65000};
    const payload = {brief:brief.trim()};
    try {
      const {data} = await api.post("/article-draft",payload,{...options,baseURL:"/api"})
        .catch(e=>{
          if (e.response?.data?.code==="use_backend") return api.post("/admin/articles/draft",payload,options);
          throw e;
        });
      const draft = readDraft(data) ?? readDraft(data?.draft) ?? readDraft(data?.data);
      if (!draft) return setError(messages.incomplete);
      if (!controller.signal.aborted) setProposal({...draft,body:draft.body.replaceAll("<","&lt;").replaceAll("![","[")});
    } catch(e) {
      if (controller.signal.aborted) return;
      const response = isAxiosError(e) ? e.response : undefined;
      const status = response?.status;
      setError(messages[response?.data?.code] ?? (
        status===401 ? messages.session : status===403 ? "Site administrator access is required." :
        status===429 ? messages.limit : status===404 || status===503 ? "Drafting is unavailable. Configure OPENAI_API_KEY on the web server or enable the drafting API." :
        status===400 ? "Check the brief and try again." :
        isAxiosError(e) && e.code==="ECONNABORTED" ? messages.timeout : "The drafting service could not finish. Your brief is still here. Try again."));
    } finally { request.current=null; setBusy(false); }
  }

  return <div className="ai-room">
    <Link className="art-back" href={editorPath}><ArrowLeft size={16}/> Back to editor</Link>
    <section className="art-sheet">
      <div className="art-spark"><Sparkles size={24}/></div>
      <h1>Draft with AI</h1>
      <p>Describe the story, who it’s for and the facts to include.</p>
      <label htmlFor="brief">Article brief</label>
      <textarea id="brief" disabled={busy} value={brief} maxLength={4000} rows={8}
        onChange={e=>setBrief(e.target.value)}
        placeholder="Explain how a small team can plan annual leave without leaving a shift uncovered. Include an example and a short checklist."/>
      <div className="art-row"><small>{brief.trim().length<20 ? (20-brief.trim().length)+" more characters needed" : brief.length+" / 4,000"}</small>
        <button className="art-primary" disabled={busy||brief.trim().length<20} onClick={generate}>
          {busy?<LoaderCircle className="animate-spin" size={17}/>:<Sparkles size={17}/>}
          {busy?"Drafting…":proposal?"Generate again":"Generate draft"}
        </button>
      </div>
      <small>OpenAI receives this brief. Leave out private customer and staff information.</small>
      {error && <p role="alert">{error}</p>}
      <div role="status">{busy?"Preparing an article for review…":proposal?"Draft ready to review.":""}</div>
    </section>
    {proposal && <section className="art-sheet">
      <div className="art-row"><strong>Review draft</strong>
        <button className="art-primary" disabled={busy} onClick={()=>{
          if(hasContent) setBackup(article);
          setArticle({...article,...proposal});
          setProposal(null);
          router.push(editorPath);
        }}>{hasContent?"Replace editor text":"Use in editor"} <ArrowRight size={16}/></button>
      </div>
      <small>Verify the facts before saving. {hasContent && "You can restore your previous text in the editor."}</small>
      <h2>{proposal.title}</h2><p>{proposal.summary}</p>
      <ArticleBody body={proposal.body}/>
    </section>}
  </div>;
}