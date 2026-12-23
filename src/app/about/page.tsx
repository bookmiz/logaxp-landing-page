import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Process } from "../Work";
import c from "../public.module.css";
import s from "../home.module.css";

export const metadata={title:"About us",description:"Meet LogaXP, the engineering company behind platforms for events, payments and team operations.",alternates:{canonical:"/about"}};

export default function About(){
  return <main>
    <section className={c.about}>
      <div className={s.copy}>
        <p className={s.eyebrow}>About LogaXP</p>
        <h1>We build software.<br/>We also <em>run it.</em></h1>
        <p>We build applications for clients and operate our own platforms for payments, events, live presentations and team operations.</p>
        <Link className={s.more} href="/products">Explore our products <ArrowUpRight/></Link>
      </div>
      <Image priority src="/images/patvero-decisions.webp" width={900} height={600} alt="Two colleagues reviewing a project together"/>
    </section>
    <section className={c.demoOptions}>
      <div className={s.wrap}>
        <h2>What happens <em>after launch?</em></h2>
        <p>What happens when a guest scans the same ticket twice? Who sees a leave request when a manager is away? Running our own products keeps these questions in the room when we design yours.</p>
        <div><Link href="/blog/notes/the-second-ticket-scan">Read the ticket story <ArrowUpRight size={18}/></Link>
          <Link href="/services">Explore services <ArrowUpRight size={18}/></Link></div>
      </div>
    </section>
    <Process/>
  </main>
}