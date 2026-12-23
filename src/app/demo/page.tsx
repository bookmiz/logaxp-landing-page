import { LeaveDemo } from "../Showcase";
import { demos } from "./topics";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import s from "../home.module.css";
import c from "../public.module.css";

export const metadata = {title:"Request a product demo",description:"Try a sample workflow and request a LogaXP product walkthrough.",alternates:{canonical:"/demo"}};

export default function Demo(){
  return <main>
    <section className={s.hr}>
      <div className={s.wrap}>
        <div className={s.copy}>
          <p className={s.eyebrow}>Product walkthrough</p>
          <h1>See it <em>work</em><span>.</span></h1>
          <p className={s.intro}>Try approving Maya’s time off. The team calendar updates as soon as you make the decision.</p>
          <div className={s.actions}>
            <Link className={s.primary} href="/contact?demo=hr">Request a demo <ArrowUpRight/></Link>
            <Link className={s.secondary} href="/hr#workflows">Explore HR</Link>
          </div>
        </div>
        <LeaveDemo/>
      </div>
    </section>
    <section className={c.demoOptions}>
      <div className={s.wrap}>
        <h2>What would you like to <em>see?</em></h2>
        <p>Choose a product and suggest a time in your message. Our team will follow up to confirm the walkthrough.</p>
        <div>{Object.entries(demos).map(([id,name])=><Link key={id} href={"/contact?demo="+id}>{name}<ArrowUpRight size={17}/></Link>)}</div>
      </div>
    </section>
  </main>
}