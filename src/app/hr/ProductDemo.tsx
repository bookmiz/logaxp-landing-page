"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, CalendarDays, Check, Clock3, Search, UsersRound, Sparkles, RotateCcw } from "lucide-react";
import { LeaveDemo } from "../Showcase";
import s from "../home.module.css";
import h from "./hr.module.css";

export function Onboarding(){
  const [ready,setReady]=useState(false);
  return <div className={h.art}>
    <div className={h.portrait}>
      <Image src="/images/hr_rep.png" alt="A colleague welcoming a new hire" fill priority sizes="(max-width: 880px) 110vw, 55vw"/>
    </div>
    <div className={h.badge}><Sparkles size={20}/>New hire</div>
    <div className={h.welcome}>
      <small>Onboarding · Demo</small>
      <strong aria-live="polite">{ready ? "Welcome, Amara!" : "Amara’s first day"}</strong>
      <div className={h.progress} data-ready={ready}><i/><i/><i/></div>
      <span><Check size={16}/>Profile created</span>
      <span><Check size={16}/>{ready ? "Mentor assigned" : "Documents signed"}</span>
      <button onClick={()=>setReady(!ready)}>{ready ? <>Reset demo <RotateCcw size={16}/></> : <>Assign a mentor <ArrowUpRight size={16}/></>}</button>
    </div>
  </div>
}

const employees = [
  ["Maya Ellis","Design"],["Daniel Kim","Engineering"],["Ava Brooks","Operations"],["Sam Cole","Sales"]
];

function Directory(){
  const [query,setQuery]=useState("");
  const results=employees.filter(row=>row.join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  return <div className={h.widget}>
    <strong>People directory <small>Demo</small></strong>
    <label><Search size={18}/><input type="search" aria-label="Search demo employees" placeholder="Find a name or team" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    <div aria-live="polite">
      {results.map(([name,team])=><div key={name} className={h.person}>
        <b aria-hidden="true">{name.split(" ").map(part=>part[0]).join("")}</b>{name}<span>{team}</span>
      </div>)}
      {!results.length && <p>No matches. Try “Design” or “Maya”.</p>}
    </div>
  </div>
}

function Hours(){
  const [approved,setApproved]=useState(false);
  const hours=[8,7,8,8,6];
  const total=hours.reduce((a,b)=>a+b,0);
  return <div className={h.widget}>
    <strong>Daniel’s timesheet <small>Demo</small></strong>
    <div className={h.chart}>{hours.map((value,i)=><div key={i}>
      {value}h<i style={{height:value*13}}/>{"MTWTF"[i]}
    </div>)}</div>
    <div aria-live="polite">{total} hours · {approved?"Approved for export":"Awaiting review"}</div>
    <button onClick={()=>setApproved(!approved)}>{approved?"Reset demo":"Approve hours"}{approved?<RotateCcw size={16}/>:<Check size={16}/>}</button>
  </div>
}

const demos=[
  [UsersRound,"Employees","Find a teammate.","Search by name or department. Try “Design” to find Maya’s record.",Directory,"employees-verified"],
  [CalendarDays,"Time off","Plan around leave.","Approve Maya’s request to see how the team calendar changes.",LeaveDemo,"leave-verified"],
  [Clock3,"Attendance","Review the week.","Check Daniel’s daily hours, then approve the timesheet for export.",Hours,"dashboard-current"],
] as const;

export function Tour(){
  const [active,setActive]=useState(0);
  const [,,headline,copy,Example,image]=demos[active];
  return <section id="workflows" className={s.wrap}>
    <p className={s.eyebrow}>Interactive tour</p>
    <h2>HR <em>in action.</em></h2>
    <div className={h.tabs} role="group" aria-label="Choose an HR demo">
      {demos.map(([Icon,label],i)=><button key={label} aria-pressed={i===active} onClick={()=>setActive(i)}><Icon size={18}/>{label}</button>)}
    </div>
    <div className={h.stage} key={active}>
      <div>
        <h3>{headline}</h3><p>{copy}</p>
        <a className={s.more} target="_blank" rel="noopener noreferrer" href={"/images/hr-"+image+".png"}>
          View {active===2?"dashboard":"product"} screenshot <ArrowUpRight/>
        </a>
      </div>
      <Example/>
    </div>
  </section>
}
