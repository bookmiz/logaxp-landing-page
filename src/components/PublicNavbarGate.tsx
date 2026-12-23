"use client";
import { isMarketingPage } from "./marketingRoute";

import FooterMotion from "./FooterMotion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ArrowUp, Menu, X, ChevronDown, Blocks, MousePointerClick, PanelsTopLeft, CalendarDays, MapPin } from "lucide-react";
import { OFFICES } from "../config/offices";
import s from "../app/home.module.css";
import h from "./MarketingHeader.module.css";
import c from "../app/public.module.css";

import { useAuthStore } from "../stores/useAuthStore";

function AccountLink({className, arrow=false}:{className?:string;arrow?:boolean}) {
  const {isHydrated,accessToken,user,tenant,membership}=useAuthStore();
  const signedIn=isHydrated && accessToken && user;
  const href=!signedIn ? "/admin/login" : tenant && membership ? "/portal" : user.isSiteAdmin ? "/site-admin" : "/auth/no-workspace";
  return <Link className={className} prefetch={false} href={href} title={signedIn ? tenant?.name || user.email : undefined}>
    {!isHydrated ? "Account" : !signedIn ? "Sign in" : href==="/site-admin" ? "Site admin" : "Workspace"}{arrow && <ArrowUpRight size={18}/>}
  </Link>;
}

const nav=[["Products","/products"],["Services","/services"],["HR Suite","/hr"],["About us","/about"],["Blog","/blog"]];
const logo=<Link href="/" aria-label="LogaXP home"><Image priority src="/logo-light.png" alt="LogaXP" width={147} height={30}/></Link>;

const shortcuts = [
  [Blocks, "All products", "/products", "Browse the LogaXP portfolio"],
  [MousePointerClick, "Interactive demos", "/#projects", "Try booking, payments and more"],
  [PanelsTopLeft, "Inside the products", "/#work", "See Hearken and Flospay in use"],
] as const;

function Header(){
  const path = usePathname();
  const [panel, setPanel] = useState<"menu" | "products" | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const products = useRef<HTMLButtonElement>(null);
  const mobile = panel === "menu";
  const expanded = panel === "products";

  useEffect(() => {
    if (!panel) return;
    const close = () => setPanel(null);
    const outside = (event: Event) => {
      if (!bar.current?.contains(event.target as Node)) close();
    };
    const breakpoint = matchMedia("(max-width: 960px)");
    breakpoint.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      breakpoint.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [panel]);

  return <header className={h.header}>
    <div className={h.bar} ref={bar}
      onClick={e => {if ((e.target as Element).closest("a")) setPanel(null)}}
      onKeyDown={e => {
        if (panel && e.key === "Escape") {
          (mobile ? toggle : products).current?.focus();
          setPanel(null);
        }
      }}>
      {logo}
      <button type="button" className={h.menu} ref={toggle} aria-expanded={mobile}
        aria-controls="main-nav" aria-label={mobile ? "Close menu" : "Open menu"}
        onClick={() => setPanel(mobile ? null : "menu")}>{mobile ? <X/> : <Menu/>}</button>
      <nav aria-label="Main" id="main-nav" data-open={mobile}>
        <div className={h.products} onBlur={e => {
          if (expanded && !e.currentTarget.contains(e.relatedTarget)) setPanel(null);
        }}>
          <button type="button" ref={products} aria-expanded={expanded} aria-controls="product-links"
            onClick={() => setPanel(expanded ? null : "products")}>
            Products <ChevronDown size={15}/>
          </button>
          <div id="product-links" className={h.panel} hidden={!expanded}>
            {shortcuts.map(([Icon,label,url,detail]) => <Link href={url} key={url}>
              <Icon size={20}/><span>{label}<small>{detail}</small></span><ArrowUpRight size={16}/>
            </Link>)}
          </div>
        </div>
        {nav.map(([label,url]) => <Link key={url} href={url}
          aria-current={path === url ? "page" : undefined}>{label}<ArrowUpRight size={18}/></Link>)}
        <AccountLink className={h.login} arrow/>
      </nav>
      <Link className={h.talk} href="/contact">Let&apos;s talk <ArrowUpRight size={17}/></Link>
    </div>
  </header>
}

export default function PublicNavbarGate({children}:{children:React.ReactNode}){
  const path=usePathname();
  if(!isMarketingPage(path))return <>{children}</>;
  return <div className={s.home} id="home">
    <Header key={path}/>
    {children}
    <footer id="contact-footer">
      <div className={`${s.wrap} ${c.invitation}`}>
        {path !== "/contact" && <div><h2>Have a project <em>in mind?</em></h2><Link className={s.primary} href="/contact">Let’s talk <ArrowUpRight/></Link></div>}
        <FooterMotion/>
      </div>
      <div className={c.footerBand}>
        <div className={s.wrap}>
          <div className={c.footer}>
            <div className={c.identity}>
              {logo}
              <p>We build custom software and run our own technology platforms.</p>
              <Link href="/demo"><CalendarDays size={17}/>Book a demo<ArrowUpRight size={16}/></Link>
            </div>
            <div><b>Explore</b>{nav.map(([label,url])=><Link href={url} key={label}>{label}</Link>)}</div>
            <div><b>Get started</b>
              <Link href="/contact">Start a project</Link>
              <Link href="/#projects">Try the demos</Link>
              <Link href="/hr#pricing">HR pricing</Link>
              <Link href="mailto:support@logaxp.com">Support</Link>
              <AccountLink/>
            </div>
            <div className={c.reach}>
              <b>Contact</b>
              <a href="mailto:sales@logaxp.com">sales@logaxp.com <ArrowUpRight size={17}/></a>
              <a href="mailto:support@logaxp.com">support@logaxp.com <ArrowUpRight size={17}/></a>
              <address><MapPin size={17}/><div>{OFFICES[0].lines.map(line=><div key={line}>{line}</div>)}</div></address>
              <svg className={c.skyline} viewBox="0 0 320 72" fill="none" aria-hidden="true">
                <circle cx="231" cy="32" r="22" fill="#b4ec53"/>
                <g stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
                  <path d="M0 56h11V39h11v17h5V26l14-5v35h6V37h14v19h5V14h5V9h7v5h5v42h5V32h9v24h6V43h9v13h18"/>
                  <path d="M110 55h210M107 59h213M137 59v8m57-8v8m63-8v8m43-8v8M189 55l5-52 5 52M252 55l5-52 5 52"/>
                  {[194,257].map(x=><g key={x}>{[10,20,30,40,50].map(y=><path key={y} d={`M${x-38+y*.65} 55 L${x} ${y} L${x+38-y*.65} 55`}/>)}</g>)}
                  <path d="M9 63h92m-71 5h34m10 0h41m36 0h22m37-3h23m39 3h35"/>
                </g>
              </svg>
            </div>
          </div>
          <div className={s.legal}>© {new Date().getFullYear()} LogaXP<Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><a href="#home" aria-label="Back to top"><ArrowUp size={19}/></a></div>
        </div>
      </div>
    </footer>
  </div>
}
