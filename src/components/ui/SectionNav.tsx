"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export type Destination = {href:string; label:string; icon:LucideIcon};

export function SectionStrip({label,children}:{label:string;children:ReactNode}) {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el=strip.current;
    const current=el?.querySelector<HTMLElement>('[aria-current="page"],[aria-pressed="true"]');
    if(!el || !current) return;
    const offset=current.getBoundingClientRect().left-el.getBoundingClientRect().left;
    if(offset<0 || offset+current.offsetWidth>el.clientWidth){
      el.scrollLeft+=offset-(el.clientWidth-current.offsetWidth)/2;
    }
  },[children]);
  return <div role="group" aria-label={label} className="portal-strip" ref={strip}>{children}</div>;
}

export function SectionNav({label,items}:{label:string;items:Destination[]}) {
  const path=usePathname();
  const current=items.filter(({href})=>{
    const base=href.split("?")[0];
    return path===base || path.startsWith(base+"/");
  }).sort((a,b)=>b.href.split("?")[0].length-a.href.split("?")[0].length)[0];
  return <nav aria-label={label}>
    <SectionStrip label={label}>
      {items.map(item=><Link key={item.href} href={item.href} aria-current={item===current?"page":undefined}>
        <item.icon size={17} aria-hidden/>{item.label}
      </Link>)}
    </SectionStrip>
  </nav>;
}
