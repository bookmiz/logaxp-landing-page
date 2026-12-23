import Blog from "../sections/Blog";
import { Process, Work } from "./Work";

import { ArrowDown, ArrowUpRight, Plus, Layers, CodeXml, ShieldCheck, Cloud, ShoppingBag, Users, Smartphone } from "lucide-react";

import { Products, People } from "./Showcase";
import Orbit from "./Orbit";
import s from "./home.module.css";

const services = [
  [Layers, "Product design", "Map the customer journey, test interactive prototypes and give your team a reusable design system."],
  [CodeXml, "Web development", "Build customer portals, business dashboards and APIs that connect to the tools your team already uses."],
  [Smartphone, "Mobile apps", "Take an iOS or Android app from its first working prototype through store submission and updates."],
  [ShoppingBag, "E-commerce", "Connect product catalogs, checkout, inventory and delivery so customers can follow every order."],
  [Cloud, "Cloud & DevOps", "Automate releases, monitor application health and plan backups and recovery with your engineering team."],
  [ShieldCheck, "Cybersecurity", "Review account access, protect sensitive records and build security checks into the release process."],
  [Users, "HR & people operations", "Bring employee records, leave requests and performance reviews together in a shared HR workspace."],
] as const;

export default function Home() {
  return <main>
      <section className={s.centerHero}>
        <div className={s.wrap}>
          <div className={s.copy}>
            <h1>Custom software. <em>Built for you<span>.</span></em></h1>
            <p className={s.intro}>We design and build web and mobile apps for growing businesses, and run products of our own in payments, events and bookings.</p>
            <div className={s.actions}>
              <a className={s.primary} href="/contact">Start a project <ArrowUpRight/></a>
              <a className={s.secondary} href="#projects">See our products <ArrowDown/></a>
            </div>
          </div>
        </div>
        <Orbit/>
      </section>
      <Products/>
      <Work/>
      <section className={s.services} id="services">
        <div className={s.wrap}>
          <div><p className={s.eyebrow}>Our services</p><h2>What we do.</h2>
          <a className={s.more} href="/services">Explore services <ArrowUpRight/></a></div>
          <div>{services.map(([Icon,title,text],i)=><details key={title} open={i===0}>
            <summary><Icon/>{title}<Plus/></summary><p>{text}</p>
          </details>)}</div>
        </div>
      </section>
      <People/>
      <Process/>
      <Blog/>
    </main>
}
