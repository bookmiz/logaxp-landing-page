"use client";

import {useEffect, useState} from "react";
import {countdownParts, countdownTarget} from "../lib/heroSchedule";
import c from "./season.module.css";

function Digit({value}:{value:string}) {
  // Keep the outgoing digit on stage while the new one lands.
  const [pair,setPair]=useState({now:value,was:""});
  if(pair.now!==value)setPair({now:value,was:pair.now});
  return <span className={c.digit}>
    {pair.was && <i key={"out"+pair.was+value}>{pair.was}</i>}
    <b key={value} data-first={!pair.was}>{value}</b>
  </span>;
}

export default function Countdown({end}:{end:string}) {
  const [left,setLeft]=useState<number|null>(null);
  useEffect(()=>{
    const target=countdownTarget(end,Date.now());
    let timer=0;
    function tick(){
      window.clearTimeout(timer);
      const ms=Math.max(0,target-Date.now());
      setLeft(Math.ceil(ms/1000));
      // Wake exactly as the next second turns, so the clock never drifts.
      if(ms>0)timer=window.setTimeout(tick,(ms%1000||1000)+4);
    }
    tick();
    document.addEventListener("visibilitychange",tick);
    return ()=>{window.clearTimeout(timer);document.removeEventListener("visibilitychange",tick)};
  },[end]);
  const parts=countdownParts(left ?? 0), final=left!==null && left<=10;
  const units=([["days",parts.days],["hours",parts.hours],["minutes",parts.minutes],["seconds",parts.seconds]] as const)
    .filter(([unit])=>unit!=="days" || parts.days>0);
  const spoken=units.slice(0,-1).map(([unit,n])=>`${n} ${n===1?unit.slice(0,-1):unit}`).join(", ");
  return <div className={c.clock} role="timer" aria-label={left===null?undefined:final?`${left} seconds left`:`${spoken} left`}
    data-ready={left!==null} data-final={final} data-units={units.length} data-long={parts.days>99}>
    {final ? <div className={c.unit} aria-hidden="true"><div><Digit value={String(left)}/></div></div> :
      units.map(([unit,n])=><div className={c.unit} key={unit} aria-hidden="true">
        <div>{String(n).padStart(2,"0").split("").map((digit,i,all)=><Digit key={all.length-i} value={digit}/>)}</div>
        <small>{unit}</small>
      </div>)}
  </div>;
}
