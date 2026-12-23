"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Check, RotateCcw, Ticket, Wallet, CalendarDays, Bike, ScanLine, MapPin, Clock3, Palmtree, CalendarCheck2, CircleCheck, Sparkles } from "lucide-react";
import projects from "../utils/content/projects";
import s from "./home.module.css";
import p from "./showcase.module.css";

const examples = [
  {name:"GatherPlux",icon:Ticket,category:"Events & ticketing",title:"From ticket sale",end:"to front row.",copy:"Sell tickets, issue passes and check guests in at the door. Scan the sample ticket to check in your first guest.",image:"gatherplux-music.jpg",alt:"Performer on stage under concert lights",action:"Scan ticket",result:"Guest checked in",detail:"Maya Ellis · Entry 042"},
  {name:"NairaMove",icon:Wallet,category:"Merchant payments",title:"From checkout",end:"to receipt.",copy:"Collect payments by name, QR code or payment link. Preview how a merchant confirms a customer’s payment.",image:"nairamove-merchant.webp",alt:"Merchant using a phone in her shop",action:"Simulate payment",result:"Payment received",detail:"₦24,500 · Receipt 038"},
  {name:"BookMiz",icon:CalendarDays,category:"Appointment booking",title:"From open slot",end:"to booked.",copy:"Let clients choose a service and reserve a time without calling the front desk. Pick a slot to try it.",image:"bookmiz-facial.png",alt:"A facial treatment at a spa",action:"Book sample slot",result:"Appointment booked",detail:"Hydrating facial"},
  {name:"LogaDash",icon:Bike,category:"Food delivery",title:"From the kitchen",end:"to your door.",copy:"Connect the restaurant, rider and customer in one order. Dispatch a sample order to see the arrival estimate.",image:"logadash-delivery.png",alt:"Rider delivering an order to a customer",action:"Dispatch order",result:"Rider on the way",detail:"Order #1048 · 12 min away"}
];

function Celebrate(){
  return <div className={p.burst} aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i} style={{transform:"rotate("+i*22.5+"deg)"}}/>)}</div>;
}

function Trial({example}:{example:typeof examples[number]}){
  const [done,setDone]=useState(false);
  const [time,setTime]=useState("11:30");
  const Icon=example.icon;
  return <div className={p.trial}>
    <div className={p.top}><Icon size={19}/>{example.name}<small>Demo</small></div>
    <div className={p.content} aria-live="polite">
      {done?<div className={p.success}><Celebrate/><CircleCheck size={35}/><strong>{example.result}</strong><span>{example.detail}{example.name==="BookMiz"?" · "+time:""}</span></div>:
      example.name==="GatherPlux"?<>
        <strong>Midnight Live</strong><span>General admission · May 14</span>
        <div className={p.barcode} aria-hidden="true"><i/></div>
      </>:example.name==="NairaMove"?<>
        <span>Payment request</span><strong>₦24,500.00</strong><span>Olive Market · 3 items</span>
      </>:example.name==="BookMiz"?<>
        <strong>Hydrating facial</strong><span>May 14 · 45 minutes</span>
        <div className={p.slots}>{["10:00","11:30","14:00"].map(t=><button key={t} aria-pressed={time===t} onClick={()=>setTime(t)}>{t}</button>)}</div>
      </>:<>
        <strong>Order #1048</strong><span>Ready for pickup</span>
        <div className={p.route}><Bike/><i/><MapPin/></div>
      </>}
    </div>
    <button className={p.action} onClick={()=>setDone(!done)}>{done?"Try again":example.action}{done?<RotateCcw/>:example.name==="GatherPlux"?<ScanLine/>:<ArrowRight/>}</button>
  </div>
}

export function Products(){
  const [index,setIndex]=useState(0);
  const example=examples[index];
  const project=projects.find(item=>item.title===example.name)!;
  return <section className={s.section} id="projects">
    <div className={s.wrap}>
      <div className={p.heading}><h2>Built by <em>LogaXP.</em></h2><a href="/products">View all products <ArrowRight size={18}/></a></div>
      <div className={p.tabs} role="group" aria-label="Interactive product previews">
        {examples.map(({name,icon:Icon},i)=><button key={name} aria-pressed={index===i} onClick={()=>setIndex(i)}><Icon size={18}/>{name}</button>)}
      </div>
      <div className={p.stage} key={example.name} data-product={example.name}>
        <div className={p.story}>
          <p className={s.eyebrow}>{example.category}</p>
          <h3>{example.title}<br/><em>{example.end}</em></h3>
          <p>{example.copy}</p>
          <a href={project.link||project.links}>Visit {example.name} <ArrowUpRight size={18}/></a>
        </div>
        <div className={p.photo}>
          <Image src={"/images/"+example.image} fill sizes="(max-width:880px) 95vw, 46vw" alt={example.alt}/>
          <Trial example={example}/>
        </div>
      </div>
    </div>
  </section>
}

const people=["Maya Ellis","Daniel Kim","Ava Brooks","Sam Cole"];
function Avatar({index}:{index:number}){
  const skin=["#ab6642","#ecc4a1","#854937","#edb488"][index];
  return <svg className={p.avatar} viewBox="0 0 40 40" aria-hidden="true">
    <rect width="40" height="40" fill={["#eee2ff","#d4ece7","#ffe2ca","#dbe8ff"][index]}/>
    <path d="M5 42Q7 29 20 29T35 42" fill={["#8451d7","#0b8176","#db612c","#33588b"][index]}/>
    <circle cx="20" cy="17" r={index%2?11:14} fill="#2a2325"/>
    <rect x="16" y="23" width="8" height="10" rx="4" fill={skin}/>
    <rect x="11" y="10" width="18" height="18" rx="8" fill={skin}/>
    <path d={index%2?"M10 16Q9 5 20 6Q31 5 30 15L23 11Q17 15 10 16":"M9 19Q9 4 20 6T31 20Q25 18 21 11Q16 17 9 19"} fill="#2a2325"/>
    <circle cx="16.5" cy="19" r="1"/><circle cx="23.5" cy="19" r="1"/>
    <path d="M18 23Q20 25 22 23" fill="none" stroke="#462927" strokeLinecap="round"/>
  </svg>
}

export function People(){
  return <section className={s.hr} id="people">
    <div className={s.wrap}>
      <div>
        <p className={s.eyebrow}>LogaXP HR</p>
        <h2>One request.<br/><em>Team in sync.</em></h2>
        <p className={s.intro}>Approve Maya’s time off and watch the team calendar update. Everyone can see who’s available before planning the week.</p>
        <div className={s.actions}><a className={s.primary} href="/hr">Explore HR <ArrowUpRight/></a><a className={s.secondary} href="/demo">Book a demo</a></div>
      </div>
      <LeaveDemo/>
    </div>
  </section>
}

export function LeaveDemo(){
  const [approved,setApproved]=useState(false);
  return <div className={p.desk}>
        <div className={p.planner}>
          <div className={p.top}><CalendarDays size={20}/>Team calendar<small>Demo</small></div>
          <div className={p.week}><b>June</b>{["Mon 8","Tue 9","Wed 10","Thu 11","Fri 12"].map(day=><span key={day}>{day}</span>)}</div>
          {people.map((person,i)=><div key={person} className={p.line}>
            <div><Avatar index={i}/>{person.split(" ")[0]}</div>
            <span data-approved={i===0&&approved}>{i===0?<>{approved?<Palmtree/>:<Clock3/>}{approved?"Time off":"Pending"}</>:["","Design review","Remote","Client visit"][i]}</span>
          </div>)}
        </div>
        <div className={p.request}>
          <div className={p.identity}><Avatar index={0}/><div><b>Maya Ellis</b><span>Annual leave · Jun 10–12</span></div></div>
          <div className={p.decision} aria-live="polite">
            {approved?<><Celebrate/><CalendarCheck2 size={19}/>Calendar updated</>:<><Sparkles size={16}/>3 days requested</>}
            <button onClick={()=>setApproved(!approved)}>{approved?<RotateCcw/>:<Check/>}{approved?"Reset":"Approve"}</button>
          </div>
        </div>
      </div>
}
