"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Box, Boxes, BrainCircuit, Check, Cloud, CodeXml, Layers, MonitorSmartphone, Plus, ShieldCheck, ShoppingBag, UsersRound } from "lucide-react";
import { features, projects } from "./scope";
import s from "../home.module.css";
import c from "./services.module.css";

const coordinates = [-1,0,1];
const blocks = coordinates.flatMap(x => coordinates.flatMap(y => coordinates.map(z => ({x,y,z}))));

export function Sculpture() {
  const [split,setSplit] = useState(false);
  return <button type="button" className={c.art} data-split={split}
    onClick={()=>setSplit(!split)}
    onPointerMove={e=>{
      if(e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const box=e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty("--yaw", ((e.clientX-box.left)/box.width-.5)*27+"deg");
      e.currentTarget.style.setProperty("--pitch", ((e.clientY-box.top)/box.height-.5)*20+"deg");
    }}
    onPointerLeave={e=>{e.currentTarget.style.removeProperty("--yaw");e.currentTarget.style.removeProperty("--pitch")}}>
    <span className={c.cube} aria-hidden="true">
      {blocks.map(({x,y,z})=><span className={c.block} key={[x,y,z].join()}
        style={{"--x":x,"--y":y,"--z":z} as CSSProperties} data-lime={y===0}>
        <span>{x===0 && y===0 && z===1 && <CodeXml/>}</span>
        <span>{x===1 && y===0 && z===0 && <Layers/>}</span>
        <span>{x===0 && y===-1 && z===0 && <Box/>}</span>
      </span>)}
    </span>
    <span className={c.hint}>{split?<Box size={16}/>:<Boxes size={16}/>}{split?"Reassemble":"Take it apart"}</span>
  </button>
}

const services = [
  [CodeXml,"Custom software","Replace a spreadsheet or a tangled approval chain with one shared workspace.","LogaXP HR","See how a leave decision updates the team calendar.","/hr#workflows","hr_rep.png"],
  [MonitorSmartphone,"Web & mobile apps","Build a fast web portal or a mobile app that connects customers and staff.","LogaDash","Follow a restaurant order from kitchen to doorstep.","https://www.logadash.com/","logadash-delivery.png"],
  [Layers,"Product design","Test the journey with a clickable prototype before committing to a build.","BookMiz","See how customers find a service and choose a time.","https://www.bookmiz.com/","bookmiz-facial.png"],
  [ShoppingBag,"E-commerce","Connect product listings, payments, receipts and order tracking.","GatherPlux","Explore the journey from buying a ticket to scanning it at the door.","https://www.gatherplux.com/","gatherplux-music.jpg"],
  [BrainCircuit,"AI & automation","Turn repetitive tasks into assisted workflows with a human review step.","Hearken","Spoken references become suggestions that an operator can check before going live.","https://hearkenlive.com/","hearken-aurora.png"],
  [Cloud,"Cloud & DevOps","Set up repeatable releases, monitoring and a recovery plan for your application.","Hoist","See how a Git repository becomes a deployed service.","https://app.hoiststack.com/","journal-portal.webp"],
  [ShieldCheck,"Cybersecurity","Review permissions, protect records and test how your team handles access changes.","LogaXP HR","Explore the different responsibilities of employees, managers and HR.","/hr#coverage","journal-ribbon.webp"],
] as const;

export function Capabilities(){
  const [selected,setSelected]=useState(0);
  const [Icon,title,description,product,example,url,image]=services[selected];
  return <section id="capabilities" className={c.capabilities}>
    <div className={s.wrap}>
      <p className={s.eyebrow}>Our services</p>
      <h2>See the <em>work.</em></h2>
      <div className={c.showcase}>
        <div role="group" aria-label="Services" className={c.list}>
          {services.map(([Symbol,name],i)=><button key={name} aria-pressed={i===selected} onClick={()=>setSelected(i)}>
            <Symbol size={22}/>{name}<ArrowUpRight size={20}/>
          </button>)}
        </div>
        <article className={c.example} key={title} aria-live="polite">
          <div className={c.cover}>
            <Image src={"/images/"+image} alt="" fill sizes="(max-width:850px) 90vw, 50vw"/>
            <span><Icon size={18}/>{title}</span>
          </div>
          <div>
            <h3>{description}</h3>
            <p>{example}</p>
            <a href={url}>Explore {product} <ArrowUpRight size={18}/></a>
          </div>
        </article>
      </div>
    </div>
  </section>
}

export function Planner(){
  const [project,setProject]=useState(projects[0]);
  const [choices,setChoices]=useState<string[]>([]);
  const selected=features.filter(f=>choices.includes(f.id));
  return <section id="planner" className={c.planner}>
    <div className={s.wrap}>
      <p className={s.eyebrow}>Project planner</p>
      <h2>What shall we <em>build together?</em></h2>
      <div className={c.layout}>
        <div>
          <fieldset>
            <legend>What are you planning?</legend>
            {projects.map(item=><button key={item.id} aria-pressed={project.id===item.id} onClick={()=>setProject(item)}>
              {project.id===item.id && <Check size={16}/>}{item.name}
            </button>)}
          </fieldset>
          <fieldset>
            <legend>What should it include?</legend>
            {features.map(item=><button key={item.id} aria-pressed={choices.includes(item.id)}
              onClick={()=>setChoices(prev=>prev.includes(item.id)?prev.filter(id=>id!==item.id):[...prev,item.id])}>
              {choices.includes(item.id)?<Check size={16}/>:<Plus size={16}/>}{item.name}
            </button>)}
          </fieldset>
        </div>
        <div className={c.brief}>
          <div aria-live="polite">
            <h3>{project.name}</h3>
            <p>{project.first}</p>
            <ul>{selected.map(item=><li key={item.id}><Check size={17}/>{item.work}</li>)}</ul>
          </div>
          <Link className={s.primary} href={{pathname:"/contact",query:{project:project.id,features:choices.join(",")}}}>Request a proposal <ArrowUpRight/></Link>
          <small>Review your brief before sending it for a cost and timeline estimate.</small>
        </div>
      </div>
    </div>
  </section>
}
