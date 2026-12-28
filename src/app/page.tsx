import Blog from "../sections/Blog";
import { Process, Work } from "./Work";

import { ArrowUpRight, Plus, Layers, CodeXml, ShieldCheck, Cloud, ShoppingBag, Users, Smartphone } from "lucide-react";

import { Products, People } from "./Showcase";
import HomeHero from "./HomeHero";
import s from "./home.module.css";

export const dynamic = "force-dynamic";

const services = [
  [Layers, "Product design", "Map the customer journey, test interactive prototypes and give your team a reusable design system."],
  [CodeXml, "Web development", "Build customer portals, business dashboards and APIs that connect to the tools your team already uses."],
  [Smartphone, "Mobile apps", "Take an iOS or Android app from its first working prototype through store submission and updates."],
  [ShoppingBag, "E-commerce", "Connect product catalogs, checkout, inventory and delivery so customers can follow every order."],
  [Cloud, "Cloud & DevOps", "Automate releases, monitor application health and plan backups and recovery with your engineering team."],
  [ShieldCheck, "Cybersecurity", "Review account access, protect sensitive records and build security checks into the release process."],
  [Users, "HR & people operations", "Bring employee records, leave requests and performance reviews together in a shared HR workspace."],
] as const;

export default async function Home({searchParams}:{searchParams:Promise<{hero?:string}>}) {
  const preview = process.env.NODE_ENV === "development" ? (await searchParams).hero : undefined;
  return <main>
      <HomeHero preview={preview}/>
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
