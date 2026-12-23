import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, BriefcaseBusiness, Plus, UsersRound, UserRound, Check } from "lucide-react";
import { Onboarding, Tour } from "./ProductDemo";
import s from "../home.module.css";
import h from "./hr.module.css";

const roles = [
  [BriefcaseBusiness, "HR teams", "Give each new hire a checklist, assign owners and keep signed documents with the employee record."],
  [UsersRound, "Managers", "Review timesheets, see who’s away and make leave decisions with the team calendar in front of you."],
  [UserRound, "Employees", "Record hours, request time off and follow a request from submission to approval."],
] as const;

const plans = [
  ["Core HR", "For teams bringing employee files together.", ["Employee records", "Documents and notes", "Approval routing"]],
  ["HR Operations", "For teams managing daily schedules and requests.", ["Onboarding tasks", "Manager reporting", "Leave and attendance", "Role-based access"]],
  ["Enterprise", "For organizations rolling out HR across locations.", ["Advanced permissions", "Audit-ready workflows", "Multi-branch rollout", "Implementation planning"]],
] as const;

export default function HRPageContent(){
  return <main className={h.page}>
    <section id="overview" className={s.hero}>
      <div className={s.wrap}>
        <div className={s.copy}>
          <p className={s.eyebrow}>LogaXP HR Suite</p>
          <h1>Happy teams<span>.</span><br/><em>Simpler HR</em><span>.</span></h1>
          <p className={s.intro}>Welcome new hires, track hours and approve time off in one workspace your whole team can use.</p>
          <div className={s.actions}>
            <Link className={s.primary} href="/admin/signup">Create a workspace <ArrowUpRight/></Link>
            <a className={s.secondary} href="#workflows">Try it out <ArrowDown/></a>
          </div>
        </div>
        <Onboarding/>
      </div>
    </section>
    <nav className={h.index} aria-label="HR sections">
      <div className={s.wrap}>
        <a href="#workflows">Product tour</a><a href="#coverage">Who it’s for</a>
        <a href="#pricing">Plans</a><Link href="/admin/login">Sign in <ArrowUpRight size={16}/></Link>
      </div>
    </nav>
    <Tour/>
    <section id="coverage" className={h.roles}>
      <div className={s.wrap}>
        <div className={h.scene}><Image src="/images/patvero-team.webp" alt="A team reviewing a project together" fill sizes="(max-width: 850px) 90vw, 42vw"/></div>
        <div id="governance">
          <p className={s.eyebrow}>Who it’s for</p>
          <h2>One team.<br/><em>Different roles.</em></h2>
          {roles.map(([Icon,title,copy],i)=><details key={title} name="roles" open={i===0}>
            <summary><Icon size={22}/>{title}<Plus size={20}/></summary><p>{copy}</p>
          </details>)}
        </div>
      </div>
    </section>
    <section id="pricing" className={s.wrap}>
      <p className={s.eyebrow}>Plans &amp; pricing</p>
      <h2>Find <em>your fit.</em></h2>
      <p className={h.sub}>We quote based on team size, features and rollout needs.</p>
      <div className={h.plans}>
        {plans.map(([name,description,features])=><article key={name}>
          <h3>{name}</h3><p>{description}</p>
          <ul>{features.map(feature=><li key={feature}><Check size={17}/>{feature}</li>)}</ul>
          <Link className={s.secondary} href="/contact">Request a quote <ArrowUpRight/></Link>
        </article>)}
      </div>
      <div className={h.start} id="demo">
        <Link href="/admin/signup">Create a workspace <ArrowUpRight size={18}/></Link>
        <Link href="/demo">Book a demo <ArrowUpRight size={18}/></Link>
      </div>
    </section>
  </main>
}
