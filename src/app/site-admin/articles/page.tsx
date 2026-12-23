"use client";
import {useState, useRef, useEffect} from "react";
import Link from "next/link";
import {EditorContent, useEditor} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {Markdown} from "@tiptap/markdown";
import ImageExtension from "@tiptap/extension-image";
import {ArrowRight,ArrowLeft,Bold,Italic,Heading2,List,ListOrdered,Quote,ImagePlus,Undo2,Redo2,Sparkles,Save,Check,Upload,Eye} from "lucide-react";
import {showcaseAdminService} from "@/logaxp/lib/showcase/showcase.service";
import {uploadImageWithProgress} from "@/logaxp/lib/uploads/cloudinary.client";
import {ArticleBody} from "../../blog/ArticleBody";
import styles from "../../blog/article-body.module.css";
import {Cover} from "@/logaxp/sections/Blog";
import {blank,useStudio} from "./studio";

const covers = [4,5,6,7].map(n=>"/images/"+n+".png");
const formats = [
  {icon:Undo2,name:"Undo",action:"undo"}, {icon:Redo2,name:"Redo",action:"redo"},
  {icon:Heading2,name:"Heading",action:"heading"}, {icon:Bold,name:"Bold",action:"bold"},
  {icon:Italic,name:"Italic",action:"italic"}, {icon:List,name:"Bullet list",action:"bulletList"},
  {icon:ListOrdered,name:"Numbered list",action:"orderedList"}, {icon:Quote,name:"Quote",action:"blockquote"},
] as const;

export default function ArticleEditor() {
  const {article,setArticle,backup,setBackup,setBrief,setProposal}=useStudio();
  const [review,setReview] = useState(false);
  const [saving,setSaving] = useState(false);
  const [saved,setSaved] = useState(false);
  const [progress,setProgress] = useState<number|null>(null);
  const [error,setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const target = useRef<"body"|"cover">("cover");
  const upload = useRef<AbortController|null>(null);
  useEffect(()=>()=>upload.current?.abort(),[]);
  const editor = useEditor({
    immediatelyRender:false,shouldRerenderOnTransaction:true,
    extensions:[StarterKit.configure({heading:{levels:[2,3]},link:{openOnClick:false},underline:false,strike:false}),Markdown,ImageExtension],
    content:article.body,contentType:"markdown",
    editorProps:{
      attributes:{role:"textbox","aria-label":"Article body","aria-multiline":"true"},
      handlePaste:(_,event)=>{
        if(event.clipboardData?.files.length){setError("Use Insert image to upload a picture.");return true;}
        return false;
      },
      transformPastedHTML:html=>html.replace(/<img\b[^>]*>/gi,"")
    },
    onUpdate:({editor})=>{
      const body = editor.getMarkdown();
      setArticle(prev=>({...prev,body}));
    }
  });
  const {title,summary,image,body}=article;
  const plain=editor?.getText().trim() ?? "";
  const words=plain ? plain.split(/\s+/).length : 0;
  const busy=saving || progress!==null;
  const reason=title.trim().length<3?"Add a title of at least 3 characters.":plain.length<50?"Write at least 50 characters in the article.":"";
  function choose(kind:"body"|"cover") {
    target.current=kind;
    input.current?.click();
  }
  async function sendFile(file?:File) {
    if(!file || busy || !editor) return;
    if(!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size>8*1024*1024) {
      setError("Choose a JPG, PNG or WebP image up to 8 MB.");return;
    }
    const kind=target.current;
    const controller=new AbortController();
    upload.current=controller;
    setProgress(0);setError("");
    const timeout = window.setTimeout(()=>{controller.abort();setError("Upload timed out. Retry with a smaller image.");},90000);
    try {
      const result=await uploadImageWithProgress(file,{folder:"logaxp/articles"},setProgress,controller.signal);
      if(controller.signal.aborted) return;
      const src=result.secure_url;
      if(!/^https:\/\/res\.cloudinary\.com\//i.test(src)) throw Error();
      if(kind==="cover") setArticle(prev=>({...prev,image:src}));
      else editor.chain().focus().setImage({src,alt:file.name.replace(/\.[^.]+$/,"").replace(/[^\p{L}\p{N} ]/gu," ")}).run();
    } catch {
      if(!controller.signal.aborted) setError("Upload failed. Check the Cloudinary upload preset and your connection, then try again.");
    } finally {window.clearTimeout(timeout);setProgress(null);upload.current=null;}
  }

  async function save() {
    if(reason || busy) return;
    setSaving(true);setError("");
    try {
      const categories=await showcaseAdminService.listCategories();
      const category=categories.find(c=>c.slug==="articles") ??
        await showcaseAdminService.createCategory({title:"Articles",slug:"articles"});
      await showcaseAdminService.create({title:title.trim(),shortDescription:summary.trim() || plain.slice(0,180),
        description:body,heroUrl:image,categoryIds:[category.id]});
      editor?.commands.clearContent(false);
      setArticle(blank);setBackup(null);setBrief("");setProposal(null);setSaved(true);
    } catch {setError("Could not save this draft. Your article is still here. Check Publishing before retrying.");}
    finally {setSaving(false);}
  }
  if(saved) return <section className="art-sheet art-done">
    <Check size={32}/><h1>Draft saved</h1><p>Your article is private until you publish it.</p>
    <div className="art-row"><button onClick={()=>{setSaved(false);setReview(false)}}>Write another</button>
    <Link className="art-primary" href="/site-admin/showcases">Open Publishing <ArrowRight size={16}/></Link></div>
  </section>;

  return <>
    <header className="art-row">
      <h1>{review?"Review article":"Write an article"}</h1>
      <div className="art-actions">
        {review ? <>
          <button disabled={busy} onClick={()=>setReview(false)}><ArrowLeft size={16}/>Edit</button>
          <button className="art-primary" disabled={busy||!!reason} onClick={save}><Save size={16}/>{saving?"Saving…":"Save draft"}</button>
        </> : <>
          {!busy && <Link className="art-ai" href="/site-admin/articles/ai"><Sparkles size={16}/>Draft with AI</Link>}
          <button className="art-primary" disabled={busy} onClick={()=>{setReview(true);setError("")}}><Eye size={16}/>Preview</button>
        </>}
      </div>
    </header>
    {error && <p role="alert">{error}</p>}
    {progress!==null && <div role="status">Uploading image · {progress}% <button onClick={()=>upload.current?.abort()}>Cancel</button></div>}
    {review && reason && <p role="status">{reason}</p>}
    {review && <section className="art-sheet art-preview">
      <small>Preview · Unpublished</small>
      <h2>{title||"Untitled article"}</h2>
      <Cover src={image} fallback={covers[0]}/>
      <ArticleBody body={body}/>
    </section>}
    <div hidden={review}>
      {backup && <button className="art-back" disabled={busy} onClick={()=>{
        setArticle(backup);editor?.commands.setContent(backup.body,{contentType:"markdown",emitUpdate:false});setBackup(null);
      }}><Undo2 size={16}/>Restore original draft</button>}
      <input ref={input} hidden type="file" accept="image/jpeg,image/png,image/webp"
        onChange={e=>{void sendFile(e.target.files?.[0]);e.target.value=""}}/>
      <section className="art-paper">
        <div className="art-toolbar" role="group" aria-label="Formatting">
          {formats.map(({icon:Icon,name,action})=><button key={name} title={name} aria-label={name}
            aria-pressed={action==="undo"||action==="redo"?undefined:!!editor?.isActive(action)}
            onMouseDown={e=>e.preventDefault()} onClick={()=>{
              if(!editor) return;
              const chain=editor.chain().focus();
              switch(action){
                case "undo":chain.undo().run();break;
                case "redo":chain.redo().run();break;
                case "heading":chain.toggleHeading({level:2}).run();break;
                case "bold":chain.toggleBold().run();break;
                case "italic":chain.toggleItalic().run();break;
                case "bulletList":chain.toggleBulletList().run();break;
                case "orderedList":chain.toggleOrderedList().run();break;
                case "blockquote":chain.toggleBlockquote().run();break;
              }
            }}><Icon size={17}/></button>)}
          <button title="Insert image" aria-label="Insert image" disabled={busy} onClick={()=>choose("body")}><ImagePlus size={18}/></button>
          <small>{words} {words===1?"word":"words"}</small>
        </div>
        <div className="art-page">
          <textarea className="art-title" aria-label="Article title" placeholder="Article title" rows={1} maxLength={180}
            value={title} onChange={e=>setArticle({...article,title:e.target.value})}/>
          <textarea className="art-intro" aria-label="Summary" placeholder="Add a short introduction for the blog card…" rows={2} maxLength={320}
            value={summary} onChange={e=>setArticle({...article,summary:e.target.value})}/>
          <div className={styles.prose}><EditorContent editor={editor}/></div>
        </div>
        <div className="art-covers">
          <strong>Cover</strong>
          {(covers.includes(image)?covers:[image,...covers]).map((src,i)=>
            <button key={src} aria-label={"Cover "+(i+1)} aria-pressed={src===image} disabled={busy}
              onClick={()=>setArticle({...article,image:src})} style={{backgroundImage:'url("'+src+'")'}}>
              {src===image && <Check size={17}/>}</button>)}
          <button disabled={busy} onClick={()=>choose("cover")}><Upload size={16}/>Upload cover</button>
        </div>
      </section>
      <div className="art-row"><small>Preview to save a draft. Publishing is a separate step.</small>
        <Link href="/site-admin/showcases">Publishing <ArrowRight size={15}/></Link></div>
    </div>
  </>;
}