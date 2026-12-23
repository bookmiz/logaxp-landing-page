import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Process } from "../Work";
import { Sculpture, Capabilities, Planner } from "./Experience";
import s from "../home.module.css";
import c from "./services.module.css";

export const metadata = {
  title: "Software design and engineering services",
  description: "Explore LogaXP’s design, development, automation and cloud services. Plan a software project and request a proposal.",
  alternates: {canonical:"/services"},
};

export default function ServicesPage() {
  return <main className={c.page}>
    <section className={s.hero}>
      <div className={s.wrap}>
        <div className={s.copy}>
          <p className={s.eyebrow}>Design &amp; engineering services</p>
          <h1>You imagine it<span>.</span><br/>We <em>engineer it</em><span>.</span></h1>
          <p className={s.intro}>We design, build and run software for your business, from the first prototype to the next release.</p>
          <div className={s.actions}>
            <a className={s.primary} href="#planner">Plan a project <ArrowUpRight/></a>
            <a className={s.secondary} href="#capabilities">Our services <ArrowDown/></a>
          </div>
        </div>
        <Sculpture/>
      </div>
    </section>
    <Capabilities/>
    <Process/>
    <Planner/>
  </main>
}
