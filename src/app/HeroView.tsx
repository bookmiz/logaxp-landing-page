import {ArrowDown, ArrowUpRight} from "lucide-react";
import {apps} from "../lib/heroApps";
import type {Feature} from "../lib/heroSchedule";
import DefaultHero from "./DefaultHero";
import Orbit from "./Orbit";
import s from "./home.module.css";
import c from "./season.module.css";

import EventStage from "./EventStage";

export default function HeroView({feature:f}:{feature?:Feature}){
  if(!f)return <DefaultHero/>;
  const product=apps.find(app=>app.name===f.product);
  return <section className={s.centerHero+" "+c.season}>
    <div className={s.wrap}>
      <div className={s.copy}>
        <h1>{f.title} <em>{f.accent}<span>.</span></em></h1>
        <p className={s.intro}>{f.message}</p>
        <div className={s.actions}>
          <a className={s.primary} href={product?.href ?? "/contact"}>{product?"Explore "+product.name:"Start a project"} <ArrowUpRight/></a>
          <a className={s.secondary} href="#projects">See our products <ArrowDown/></a>
        </div>
      </div>
    </div>
    {f.theme==="Product" ? <Orbit first={product?.name}/> : <EventStage theme={f.theme} product={f.product}/> }
  </section>;
}