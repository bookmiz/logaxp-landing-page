import {ArrowDown, ArrowUpRight} from "lucide-react";
import {apps} from "../lib/heroApps";
import {heroYear, type Feature} from "../lib/heroSchedule";
import Countdown from "./Countdown";
import DefaultHero from "./DefaultHero";
import EventStage from "./EventStage";
import Orbit from "./Orbit";
import s from "./home.module.css";
import c from "./season.module.css";

export default function HeroView({feature:f}:{feature?:Feature}){
  if(!f)return <DefaultHero/>;
  const product=apps.find(app=>app.name===f.product);
  const title=<h1>{f.title} <em>{f.accent}<span>.</span></em></h1>;
  const href=product?.href ?? "/contact", label=product?"Explore "+product.name:"Start a project";

  if(f.theme==="Product")return <section className={s.centerHero+" "+c.product}>
    <div className={s.wrap}>
      <div className={s.copy}>
        {title}
        <p className={s.intro}>{f.message}</p>
        <div className={s.actions}>
          <a className={s.primary} href={href}>{label} <ArrowUpRight/></a>
          <a className={s.secondary} href="#projects">See our products <ArrowDown/></a>
        </div>
      </div>
    </div>
    <Orbit first={product?.name}/>
  </section>;

  return <section className={c.season} data-theme={f.theme.toLowerCase().replace(" ","-")}>
    <EventStage theme={f.theme} product={f.product} year={heroYear(f.end,Date.now())} end={f.end}>
      <div className={c.copy}>
        {title}
        {f.theme==="Countdown" && <Countdown end={f.end}/>}
        <div className={c.message}>
          <p>{f.message}</p>
          <div className={c.actions}>
            <a className={c.solid} href={href}>{label} <ArrowUpRight/></a>
            <a className={c.quiet} href="#projects">See our products <ArrowDown/></a>
          </div>
        </div>
      </div>
    </EventStage>
  </section>;
}
