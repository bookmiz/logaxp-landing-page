import Image from "next/image";
import {ArrowUpRight} from "lucide-react";
import c from "./public.module.css";

const cases=[
  {title:"Hearken",tag:"Live presentation",url:"https://hearkenlive.com/",image:"/images/hearken-desk.png",alt:"Hearken’s private preview next to its live scripture output",headline:"Two screens. One operator.",text:"A speaker changes passages mid-sentence. The operator can look up the next reference and check it privately while the congregation keeps reading the current verse. Only the selected passage goes live."},
  {title:"Flospay",tag:"Group payments",url:"https://flospay.com/",image:"/images/flospay-dashboard.png",alt:"Flospay account and payment dashboard",headline:"Where did that contribution go?",text:"A savings circle needs a record that lasts beyond the group chat. Flospay brings contributions, transfers and payment links together so members can check activity against their shared goal."}
];

export function Work(){
  return <section className={c.work} id="work">
    <div className={c.heading}><h2>Inside the <em>products.</em></h2></div>
    <div className={c.cases}>{cases.map(item=><a key={item.title} href={item.url}>
      <div><Image src={item.image} alt={item.alt} width={1100} height={680}/></div>
      <small>{item.title} · {item.tag}</small><h3>{item.headline}<ArrowUpRight/></h3><p>{item.text}</p>
    </a>)}</div>
  </section>
}

const process=[
  ["Discover","Walk through a real task with the people doing it. Identify the bottleneck and agree on what success looks like."],
  ["Design","Test a clickable prototype with your team, including the exceptions that slow people down."],
  ["Build","Deliver working features in stages. Review them together and test integrations before release."],
  ["Support","Monitor the launch, resolve issues and use feedback from the people doing the work to plan improvements."]
];

export function Process(){
  return <section className={c.process} id="process"><h2>How we <em>work.</em></h2>
    <ol>{process.map(([title,text],i)=><li key={title}><small>0{i+1}</small><h3>{title}</h3><p>{text}</p></li>)}</ol>
  </section>
}
