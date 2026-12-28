"use client";

import {useEffect, useRef, useState, type ReactNode} from "react";
import {Pause, Play} from "lucide-react";
import {apps} from "../lib/heroApps";
import {countdownTarget} from "../lib/heroSchedule";
import type {SeasonTheme} from "./scenes/stage";
import c from "./season.module.css";

const darkScenes = new Set<SeasonTheme>(["Christmas","New Year","July Fourth","Loga Day","Countdown"]);

type Player = {toggle:()=>void; dispose:()=>void};

export default function EventStage({theme, product, year, end, children}:{theme:SeasonTheme; product:string; year:number; end:string; children:ReactNode}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const control = useRef<Player | null>(null);
  const [playing, setPlaying] = useState(false);
  const [state, setState] = useState<"loading"|"ready"|"failed">("loading");

  useEffect(()=>{
    const el = canvas.current;
    if (!el) return;
    let cancelled = false;
    // Without WebGL the message stays readable on the theme's own background.
    const fallback = () => {
      control.current?.dispose();
      control.current = null;
      if (!cancelled) setState("failed");
    };
    el.addEventListener("webglcontextlost",fallback);
    import("./scenes/stage")
      .then(({mount})=>mount(el,theme,year,countdownTarget(end,Date.now()),setPlaying,()=>cancelled))
      .then(player=>{
        if (!player) return;
        if (cancelled) return player.dispose();
        control.current = player;
        setState("ready");
      }).catch(fallback);
    return ()=>{
      cancelled=true;
      el.removeEventListener("webglcontextlost",fallback);
      control.current?.dispose();
      control.current=null;
    };
  },[theme,year,end]);

  // Let the header adapt while this scene sits behind it.
  useEffect(()=>{
    const el = canvas.current, root = document.documentElement;
    if (!el) return;
    const tone = darkScenes.has(theme) ? "dark" : "light";
    const sight = new IntersectionObserver(([entry])=>{
      if (entry.isIntersecting) root.dataset.heroTone = tone;
      else delete root.dataset.heroTone;
    },{rootMargin:"-52px 0px -90% 0px"});
    sight.observe(el);
    return ()=>{sight.disconnect();delete root.dataset.heroTone};
  },[theme]);

  return <>
    <canvas className={c.scene} ref={canvas} data-state={state} aria-hidden="true"/>
    {children}
    <nav className={c.strip} aria-label="Our apps">
      {apps.map(app=><a key={app.name} href={app.href} aria-current={product===app.name?"true":undefined}>{app.name}</a>)}
      {state==="ready" && <button type="button" onClick={()=>control.current?.toggle()}
        aria-label={playing?"Pause animation":"Play animation"}>{playing?<Pause size={16}/>:<Play size={16}/>}</button>}
    </nav>
  </>;
}
