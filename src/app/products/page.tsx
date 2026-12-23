import Link from "next/link";
import { ArrowUpRight, FileSignature, MapPinned, ReceiptText, FolderOpen, Cloud, Users } from "lucide-react";
import projects from "../../utils/content/projects";
import {Work} from "../Work";
import c from "../public.module.css";

export const metadata={title:"Products and platforms",description:"Explore software built by LogaXP for live presentations, payments, team operations and more.",alternates:{canonical:"/products"}};

const platforms=[
  ["Hoist","Deploy a Git repository to a live address and follow each release.","https://app.hoiststack.com/",Cloud],
  ["LogaXP HR","Manage people, time off and employee records.","/hr",Users],
  ["FileTub","Review footage with your team and share files from a single library.","https://filetub.com/",FolderOpen],
  ["SignBoth","Prepare an agreement and follow it through signing.","https://signboth.com/",FileSignature],
  ["Atlas Maps","Explore Nigeria, drop a pin and return to saved places.","https://maps.logaxp.com/",MapPinned],
  ["Koboza","Create quotes, invoice customers and issue verifiable receipts.","https://koboza.com/",ReceiptText]
] as const;
const descriptions:Record<string,string>={
  NairaMove:"Collect naira payments by name, QR code or link.",
  GatherPlux:"Publish events, sell tickets and check guests in.",
  BookMiz:"Find a service and reserve an appointment.",
  HireAFixer:"Find local professionals and compare repair quotes.",
  LogaDash:"Connect restaurants, riders and customers on one order.",
  Patvero:"Turn meeting decisions into tasks with clear owners.",
  OmoFlow:"Manage attendance, team approvals and project work."
};
export default function ProductsPage(){return <main>
  <div className={c.lead}><small>Our portfolio</small><h1>Products we <em>operate.</em></h1><p>Choose a platform to explore, or <Link href="/#projects">try a demo</Link> with sample data.</p></div>
  <section className={c.platforms}>{platforms.map(([title,text,href,Icon])=><a key={title} href={href}><Icon/><h3>{title}<ArrowUpRight size={20}/></h3><p>{text}</p></a>)}</section>
  <Work/>
  <div className={c.directory}><h2>More from <em>LogaXP.</em></h2>

    {projects.filter(i=>i.title in descriptions).map(i=><a href={i.link||i.links} key={i.title}><b>{i.title}</b><p>{descriptions[i.title]}</p><ArrowUpRight/></a>)}
  </div>
</main>}
