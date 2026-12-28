import { ArrowDown, ArrowUpRight } from "lucide-react";
import Orbit from "./Orbit";
import s from "./home.module.css";
export default function DefaultHero(){
  return <section className={s.centerHero}>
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
      </section>;
}
