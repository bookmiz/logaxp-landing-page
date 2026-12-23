"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import s from "./home.module.css";

const face = "M -194 -17 L -34 -106 Q 0 -125 34 -106 L 194 -17 Q 224 0 194 17 L 34 106 Q 0 125 -34 106 L -194 17 Q -224 0 -194 -17 Z";
const rim = "M -209 0 Q -209 9 -194 17 L -34 106 Q 0 125 34 106 L 194 17 Q 209 9 209 0 V 23 Q 209 32 194 40 L 34 129 Q 0 148 -34 129 L -194 40 Q -209 32 -209 23 Z";

function Layer({height, green=false, logo=false}:{height:number;green?:boolean;logo?:boolean}) {
  return <g transform={`translate(0 ${height})`}>
    <g className={logo?s.lid:green?s.core:s.base}>
      <path d={rim} fill={green?"url(#limeEdge)":"url(#edge)"} stroke={green?"#7ac700":"#c3ccc5"} strokeWidth=".8"/>
      <path d={face} fill={green?"url(#lime)":"url(#glass)"} stroke="white" strokeWidth="2"/>
      <path d={face} transform="scale(.978)" fill="none" stroke={green?"#ecffac":"#fff"} opacity=".75"/>
      <path d="M-207 17 Q-207 26 -192 34 L-33 123 Q0 142 33 123 L192 34 Q207 26 207 17" fill="none" stroke="#fff" opacity=".72" strokeWidth="2"/>
      {!logo && <g clipPath="url(#plateFace)"><path d={face} transform="translate(0 -24) scale(.76)" fill={green?"#548b00":"#85bd2a"} opacity=".45" filter="url(#soft)"/></g>}
      {logo && <g transform="scale(1 .56)">
        <circle cy="5" r="81" fill="#74af00"/>
        <circle r="81" fill="url(#badge)" stroke="#e6ffb1" strokeWidth="2"/>
        <path d="M-43 -9 L0 34 L43 -9" stroke="white" strokeWidth="21" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        <rect x="-14" y="-14" width="28" height="28" rx="6" fill="white" transform="translate(0 -20) rotate(45)"/>
      </g>}
    </g>
  </g>
}

export default function Orbit(){
  const [paused,setPaused]=useState(true);
  useEffect(()=>{
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const update=()=>setPaused(media.matches);
    update();
    media.addEventListener("change",update);
    return ()=>media.removeEventListener("change",update);
  },[]);
  return <div className={s.art} data-paused={paused}
    onPointerMove={e=>{
      if(paused || e.pointerType!=="mouse") return;
      const box=e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty("--tilt", ((e.clientX-box.left)/box.width-.5)*9+"deg");
      e.currentTarget.style.setProperty("--lift", ((e.clientY-box.top)/box.height-.5)*22+"px");
    }}
    onPointerLeave={e=>{e.currentTarget.style.removeProperty("--tilt");e.currentTarget.style.removeProperty("--lift")}}>
    <svg viewBox="-320 -292 640 600" aria-hidden="true">
      <defs><clipPath id="plateFace"><path d={face}/></clipPath>
        <filter id="soft" x="-60%" y="-80%" width="220%" height="260%"><feGaussianBlur stdDeviation="17"/></filter>
        <linearGradient id="glass" x2=".4" y2="1">
          <stop stopColor="#eef3ed"/><stop offset=".39" stopColor="#fff"/><stop offset=".74" stopColor="#f4f8f2"/><stop offset="1" stopColor="#d4dfd0"/>
        </linearGradient>
        <linearGradient id="edge">
          {["#aab5af","#fff","#e2e8e4","#bdc8c3","#fafcfa","#b6c4ba","#819186","#d9e3d8","#fff","#a3aca6"].map((color,i)=><stop key={i} offset={[0,.025,.09,.43,.49,.54,.6,.9,.975,1][i]} stopColor={color}/>)}
        </linearGradient>
        <linearGradient id="lime" x2=".3" y2="1">
          <stop stopColor="#8fde00"/><stop offset=".54" stopColor="#b7ff16"/><stop offset="1" stopColor="#e3ff61"/>
        </linearGradient>
        <linearGradient id="limeEdge">
          {["#75bb00","#edff7a","#a6ec00","#8acf00","#deff52","#7bc500","#549e00","#aff600","#e3ff45","#87d600"].map((color,i)=><stop key={i} offset={[0,.025,.09,.43,.49,.54,.6,.9,.975,1][i]} stopColor={color}/>)}
        </linearGradient>
        <linearGradient id="badge" x2="1" y2=".7"><stop stopColor="#baf721"/><stop offset="1" stopColor="#81cd00"/></linearGradient>
        <radialGradient id="pearl" cx=".32" cy=".23" r=".8">
          <stop stopColor="white"/><stop offset=".42" stopColor="#f6f9f6"/><stop offset=".86" stopColor="#a2afa6"/><stop offset="1" stopColor="#e5ece1"/>
        </radialGradient>
        <radialGradient id="seed" cx=".35" cy=".25" r=".82">
          <stop stopColor="#f4ffc8"/><stop offset=".27" stopColor="#c6ff30"/><stop offset=".8" stopColor="#7fc500"/><stop offset="1" stopColor="#b2ed20"/>
        </radialGradient>
      </defs>
      <g transform="rotate(-28)" stroke="#bdc9bc" strokeWidth=".9" fill="none">
        <ellipse rx="325" ry="119"/><ellipse rx="308" ry="145" strokeDasharray="2 7"/>
      </g>
      <g className={s.sculpture}>
        <Layer height={77}/>
        <Layer height={-14} green/>
        <Layer height={-106} logo/>
      </g>
      <g className={s.beads}>
        <circle cx="229" cy="-158" r="25" fill="url(#seed)"/>
        <circle cx="-238" cy="111" r="30" fill="url(#pearl)"/>
        <circle cx="-201" cy="-144" r="10" fill="url(#seed)"/>
        <circle cx="206" cy="132" r="13" fill="url(#pearl)"/>
        <circle cx="-270" cy="29" r="5" fill="#98da09"/>
      </g>
    </svg>
    <button aria-label={paused?"Play animation":"Pause animation"} onClick={()=>setPaused(!paused)}>{paused?<Play size={14}/>:<Pause size={14}/>}</button>
  </div>
}
