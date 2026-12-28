"use client";

import {Toaster,toast} from "@/logaxp/components/ui/toast";
import {useEffect,useRef,useState} from "react";
import {useQuery,useQueryClient} from "@tanstack/react-query";
import {ArrowLeft, Eye, Gift, PartyPopper, Wind, Heart, Egg, Flag, Star, Leaf, Sparkles, Timer, PanelsTopLeft, Plus, Trash2, X} from "lucide-react";
import {showcaseAdminService as api} from "@/logaxp/lib/showcase/showcase.service";
import {showcaseKeys} from "@/logaxp/hooks/useShowcase";
import {apps} from "@/logaxp/lib/heroApps";
import {activeFeature,conflict,heroSlug,templates,themes,validFeature,type Feature} from "@/logaxp/lib/heroSchedule";
import type {ShowcaseProject} from "@/logaxp/lib/showcase/showcase.types";
import HeroView from "../../HeroView";
import home from "../../home.module.css";
import c from "./studio.module.css";

const key = ["homepage-heroes"];
const name = "LogaXP homepage heroes";
const icons = [Gift,PartyPopper, Wind, Heart, Egg, Flag, Star, Leaf, Sparkles, Timer, PanelsTopLeft];

async function load() {
  const result = await api.list({q:name,pageSize:50});
  const entry=result.items.find(item=>item.slug===heroSlug);
  if(!entry) return null;
  const project=await api.getById(entry.id);
  if(!Array.isArray(project.content?.heroes) || !project.content.heroes.every(validFeature))
    throw Error("Unrecognized schedule");
  return project;
}

function local(value:string){
  if(!value)return "";
  const date=new Date(value);
  return new Date(+date-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
}

export default function Heroes(){
  const query=useQuery({queryKey:key,queryFn:load,refetchOnReconnect:false,refetchOnWindowFocus:false,retry:1});
  if(query.isPending)return <p role="status">Loading schedule…</p>;
  if(query.isError)return <p role="alert">Could not load the schedule. <button onClick={()=>query.refetch()}>Try again</button></p>;
  return <><Toaster/><Manager key={query.dataUpdatedAt} original={query.data}/></>;
}

function Manager({original}:{original:ShowcaseProject|null}){
  const client=useQueryClient();
  const [rows,setRows]=useState<Feature[]>(()=>original?.content?.heroes as Feature[] ?? []);
  const [index,setIndex]=useState(0);
  const [dirty,setDirty]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [preview,setPreview]=useState<Feature|null>();
  const dialog=useRef<HTMLDialogElement>(null);
  const row=rows[index];
  const enabled=original?.status==="PUBLISHED";
  const [now,setNow]=useState(Date.now);
  useEffect(()=>{
    const timer=setInterval(()=>setNow(Date.now()),15000);
    return ()=>clearInterval(timer);
  },[]);
  const active=enabled && activeFeature(original?.content?.heroes,now);
  const [gallery,setGallery]=useState(false);
  const editor=useRef<HTMLElement>(null);
  const [filter,setFilter]=useState("All");
  function phase(item:Feature){
    if(!validFeature(item))return "Draft";
    if(Date.parse(item.end)<=now)return "Expired";
    return Date.parse(item.start)>now?"Upcoming":"Current";
  }
  function select(i:number){
    setIndex(i);
    requestAnimationFrame(()=>editor.current?.scrollIntoView({block:"nearest"}));
  }
  const problem=rows.some(f=>!validFeature(f)) ? "Complete every field and set the end after the start." :
    conflict(rows) ? "Dates overlap. Adjust the schedule so only one hero runs at a time." : "";

  function show(feature?:Feature,fromGallery=false){
    setGallery(fromGallery);
    setPreview(feature ?? null);
    dialog.current?.showModal();
  }
  function change(next:Feature[]){
    setRows(next);setDirty(true);setError("");
  }
  function add(theme:Feature["theme"]){
    setFilter("All");
    const draft=rows.findIndex(f=>f.theme===theme && !validFeature(f));
    if(draft>=0){
      select(draft);
      toast.info("Continue editing your existing draft.");
      return;
    }
    change([...rows,{theme,...templates[theme],start:"",end:""}]);
    select(rows.length);
  }
  function patch(values:Partial<Feature>){
    change(rows.map((r,i)=>i===index?{...r,...values}:r));
  }

  async function save(pause=false){
    if(busy)return;
    setBusy(true);setError("");
    const fail=(message:string)=>{setError(message);toast.error(message)};
    try {
      const latest=await load();
      if(latest?.id!==original?.id || latest?.updatedAt!==original?.updatedAt){
        fail("Another editor changed the schedule. Reload before saving.");return;
      }
      if(pause && original){
        await api.unpublish(original.id);
      }else{
        const content={heroes:rows};
        const saved=original ? await api.update(original.id,{content}) :
          await api.create({title:name,slug:heroSlug,content,shortDescription:"Seasonal and product features for the LogaXP homepage."});
        if(saved.status!=="PUBLISHED")await api.publish(saved.id);
      }
      const current=await load();
      const confirmed=current?.content?.heroes;
      if(!current || current.status!==(pause?"DRAFT":"PUBLISHED") ||
        !Array.isArray(confirmed) || confirmed.length!==rows.length ||
        rows.some((item,i)=>Object.keys(item).some(k=>item[k as keyof Feature]!==confirmed[i][k])))throw Error();
      const showing=!pause && activeFeature(confirmed,Date.now());
      toast.success(pause?"Schedule paused":enabled?"Schedule updated":"Schedule published",{
        description:showing?showing.theme+" is active until "+new Date(showing.end).toLocaleString()+".":"The default hero is active.",
        duration:8000,
      });
      client.setQueryData(key,current);
      void client.invalidateQueries({queryKey:showcaseKeys.admin()});
      if(typeof BroadcastChannel!=="undefined"){
        const updates=new BroadcastChannel(heroSlug);
        updates.postMessage("refresh");
        updates.close();
      }
    }catch{
      fail("Could not verify the update. Reload the schedule before trying again.");
    }finally{setBusy(false);}
  }

  return <div className={c.studio}>
    <header><div><h1>Homepage heroes</h1><p>Show a seasonal greeting or feature a LogaXP product.</p></div>
      <button onClick={()=>show()}><Eye/>Preview default</button></header>
    <div className={c.status} role="status">
      <div><strong>{active ? active.title+" "+active.accent : "Custom software. Built for you."}</strong>
        <p>{active?"Active until "+new Date(active.end).toLocaleString():original&&!enabled?"Schedule paused. Default hero active.":"Default hero active"}</p>
        <a href="/" target="_blank" rel="noopener noreferrer" className={c.visit}>View live homepage</a></div>
      {enabled && <button disabled={busy||dirty} onClick={()=>save(true)}>Pause schedule</button>}
    </div>
    <div className={c.columns}>
      <div>
        <h2>Theme gallery</h2><p>Choose a theme to preview it.</p>
        {themes.map((theme,i)=>{
          const Icon=icons[i];
          return <button key={theme} className={c.add} disabled={busy} onClick={()=>show({theme,...templates[theme],start:"",end:""},true)}>
            <span><Icon/></span>{theme==="Product"?"Product spotlight":theme==="Independence"?"Nigeria Independence Day":theme==="July Fourth"?"US Independence Day":theme==="Valentine"?"Valentine’s Day":theme}<Eye/>
          </button>;
        })}
        <h2>Schedule ({rows.length})</h2>
        {!rows.length && <p>The default stays in place outside scheduled dates.</p>}
        {rows.length>0 && <div className={c.filters}>{["All","Current","Upcoming","Expired","Draft"].map(label=>
          <button key={label} aria-pressed={filter===label} onClick={()=>setFilter(label)}>{label}</button>)}</div>}
        {rows.length>0 && filter!=="All" && !rows.some(item=>phase(item)===filter) && <p>No campaigns in this view.</p>}
        {rows.map((item,i)=>(filter==="All"||phase(item)===filter) && <button className={c.item} key={i} aria-pressed={index===i} onClick={()=>select(i)}>
          <strong>{item.title||item.theme}</strong><small>{phase(item)} {item.start && new Date(item.start).toLocaleString()}</small>
        </button>)}
      </div>
      {!row?<section className={c.empty}><Gift/><h2>Choose a starting point</h2>
        <p>Every holiday has its own full-screen animated scene. Customize the message, dates and featured app.</p>
        <button className={c.primary} onClick={()=>show({theme:"New Year",...templates["New Year"],start:"",end:""},true)}>Preview New Year</button>
      </section>:<section ref={editor}>
        <header><h2>{row.theme}</h2><button onClick={()=>show(row)}><Eye/>Preview</button></header>
        <fieldset disabled={busy}>
          <div className={c.pair}>
            <label>Headline<input value={row.title} maxLength={32} onChange={e=>patch({title:e.target.value})}/></label>
            <label>Italic ending<input value={row.accent} maxLength={32} onChange={e=>patch({accent:e.target.value})}/></label>
          </div>
          <label>Message<textarea rows={3} value={row.message} maxLength={165} onChange={e=>patch({message:e.target.value})}/></label>
          <label>Featured app<select value={row.product} onChange={e=>patch({product:e.target.value})}>
            <option value="">Start a project</option>
            {apps.map(app=><option key={app.name}>{app.name}</option>)}
          </select></label>
          <div className={c.pair}>{(["start","end"] as const).map(k=>
            <label key={k}>{k==="start"?"Starts":row.theme==="Countdown"?"Counts down to":"Ends"}<input type="datetime-local" value={local(row[k])}
              onChange={e=>patch({[k]:e.target.value?new Date(e.target.value).toISOString():""})}/></label>)}</div>
          <p>Times in {Intl.DateTimeFormat().resolvedOptions().timeZone}. {row.theme==="Countdown"?"At zero the next scheduled hero takes over, so start it at that exact time.":"The original hero returns automatically."}</p>
          <button className={c.remove} onClick={()=>{change(rows.filter((_,i)=>i!==index));setIndex(Math.max(0,index-1));}}><Trash2/>Remove from schedule</button>
        </fieldset>
      </section>}
    </div>
    {(error||problem) && <p role="alert">{error||problem}</p>}
    <footer><p>Publishing makes the full schedule public, including upcoming messages.</p>
      {dirty && <button disabled={busy} onClick={()=>{setRows(original?.content?.heroes as Feature[] ?? []);setIndex(0);setFilter("All");setDirty(false);setError("")}}><ArrowLeft/>Discard changes</button>}
      <button className={c.primary} disabled={busy||!!problem||(!dirty&&enabled)||(!rows.length&&!original)} onClick={()=>save()}>
        {busy?"Saving…":!enabled&&!dirty&&original?"Resume schedule":"Publish schedule"}</button>
    </footer>
    <dialog className={c.preview} ref={dialog} aria-label="Homepage preview" onClose={()=>setPreview(undefined)}>
      <div className={c.previewBar}>
        <button onClick={()=>dialog.current?.close()}><X/>Close preview</button>
        {gallery && preview && <button className={c.primary} disabled={busy} onClick={()=>{dialog.current?.close();add(preview.theme)}}><Plus/>Schedule this theme</button>}
      </div>
      {preview!==undefined && <div className={home.home} onClick={e=>{if((e.target as Element).closest("a"))e.preventDefault()}}><HeroView feature={preview ?? undefined}/></div>}
    </dialog>
  </div>;
}