"use client";

import {useEffect, useRef, useState} from "react";
import {Pause, Play} from "lucide-react";
import type {Feature} from "../lib/heroSchedule";
import {apps} from "../lib/heroApps";
import Orbit from "./Orbit";
import s from "./swing.module.css";
import c from "./season.module.css";

export default function EventStage({theme, product}:Pick<Feature,"theme"|"product">) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const control = useRef<{toggle:()=>void; dispose:()=>void} | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(()=>{
    const el = canvas.current;
    if (!el) return;
    let cancelled = false;
    const fallback = () => {
      control.current?.dispose();
      control.current = null;
      if (!cancelled) setFailed(true);
    };
    el.addEventListener("webglcontextlost",fallback);
    import("./eventScene").then(({mount})=>{
      if (!cancelled) control.current = mount(el,theme,setPlaying);
    }).catch(fallback);
    return ()=>{
      cancelled=true;
      el.removeEventListener("webglcontextlost",fallback);
      control.current?.dispose();
      control.current=null;
    };
  },[theme]);
  if (failed) return <Orbit first={product}/>;
  return <div className={s.showcase}>
    <div className={s.stage}>
      <canvas className={c.scene} ref={canvas} aria-hidden="true"/>
    </div>
    <nav className={s.strip} aria-label="Our apps">
      {apps.map(app=><a key={app.name} href={app.href} className={s.app+" "+c.sceneLink}
        aria-current={product===app.name?"true":undefined}>{app.name}</a>)}
      <button type="button" className={s.pause} onClick={()=>control.current?.toggle()}
        aria-label={playing?"Pause animation":"Play animation"}>{playing?<Pause size={16}/>:<Play size={16}/>}</button>
    </nav>
  </div>;
}
