"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import s from "./swing.module.css";

const apps = [
  {
    "name": "NairaMove",
    "href": "https://nairamove.com/",
    "color": "#0b8a4b",
    "img": "/images/hero-swing/nairamove.webp"
  },
  {
    "name": "GatherPlux",
    "href": "https://www.gatherplux.com/",
    "color": "#6b42c8",
    "img": "/images/hero-swing/gatherplux.webp"
  },
  {
    "name": "Flospay",
    "href": "https://flospay.com/",
    "color": "#0a7a45",
    "img": "/images/hero-swing/flospay.webp"
  },
  {
    "name": "BookMiz",
    "href": "https://www.bookmiz.com/",
    "color": "#d0497a",
    "img": "/images/hero-swing/bookmiz.webp"
  },
  {
    "name": "Hearken",
    "href": "https://hearkenlive.com/",
    "color": "#12807a",
    "img": "/images/hero-swing/hearken.webp"
  },
  {
    "name": "LogaDash",
    "href": "https://www.logadash.com/",
    "color": "#f0641e",
    "img": "/images/hero-swing/logadash.webp"
  }
];
const INTRO  = 3.0;   // full logo stack before the lower cards shoot out
const SWING  = 1.15;   // time an app takes to swing out
const HOLD   = 2.3;   // time an app stays readable
const LEAVE  = 0.7;   // time an app takes to fly off
const RETURN = 1.1;   // lower cards coming back before the loop restarts
const SLOT=SWING+HOLD+LEAVE*.45, FIRST=INTRO+.55;
const LAST=FIRST+SLOT*(apps.length-1)+SWING+HOLD+LEAVE, TOTAL=LAST+RETURN;
const clamp=(x:number)=>Math.min(1,Math.max(0,x)), mix=(a:number,b:number,p:number)=>a+(b-a)*p;
const inn=(p:number)=>p*p*p, out=(p:number)=>1-(1-p)**3, both=(p:number)=>p<.5?4*p*p*p:1-(2-2*p)**3/2;
const spring=(p:number)=>p>=1?1:1-Math.exp(-5.2*p)*Math.cos(7.2*p);   // the swing: overshoots, then settles


function animate(root:HTMLDivElement, setPlaying:(value:boolean)=>void) {
  const stage=root.querySelector<HTMLElement>("[data-stage]")!;
  const cards=Array.from(root.querySelectorAll<SVGAElement>("[data-plate]"));
  const caps=Array.from(root.querySelectorAll<HTMLAnchorElement>("[data-caption]"));
  const tabs=Array.from(root.querySelectorAll<HTMLButtonElement>("[data-app]"));
  const bars=root.querySelectorAll<HTMLElement>("button i");
  const casts=root.querySelectorAll("[data-cast]");
  const parts=new Map(Array.from(root.querySelectorAll("[id]"),el=>[el.id,el]));
  const $=(id:string)=>parts.get("swing-"+id)!;
  const calm=matchMedia("(prefers-reduced-motion: reduce)");
  let playing=!calm.matches, visible=false, hover=false, focus=false, prev=0, frame=0, t=0;
  let G:{vw:number;h:number;u:number;half:number;side:boolean;off:number;rest:number};

  function measure(){
    const vw=stage.clientWidth, h=stage.clientHeight, u=Math.min(h*1.04/600,vw/625), half=209*u;
    const side=vw/2>half*3+26, gap=Math.min(90,vw/2-half*3-20);
    G={vw,h,u,half,side,off:(vw/2+half+60)/u,rest:side?(half*2+gap)/u:14};
  }
  function put(el:Element,x:number,y:number,r=0,s=1){el.setAttribute("transform",`translate(${x} ${y}) rotate(${r}) scale(${s})`)}

  function render(){
    // 1. Lower cards shoot out, and come home at the end of the loop
    const go=clamp((t-INTRO)/.8), home=clamp((t-LAST+.15)/RETURN);
    const away=(k:number)=>home>0?1-out(clamp(home*1.15-k*.15)):inn(clamp(go*1.15-k*.15));
    const a=away(0), b=away(1), bob=(d:number,n:number)=>Math.sin(t*1.05-d)*n;
    put($("core"),-G.off*a,-14+bob(.6,7)+a*50,-24*a);
    put($("base"), G.off*b, 77+bob(1.2,4)+b*30, 20*b);
    casts.forEach((e,i)=>e.setAttribute("opacity",String(.45*(1-clamp((i?a:b)*4)))));

    // 2. Logo card stays, and kicks as each app launches
    const free=both(home>0?1-home:clamp((t-INTRO-.1)/.8));
    let kick=0;
    cards.forEach((_,i)=>{const p=t-FIRST-i*SLOT;if(p>0&&p<1.3)kick+=(i%2?-1:1)*Math.sin(p*9)*Math.exp(-p*3.6)});
    const ly=G.side?mix(-106,-62,free):mix(-106,-222,free), ls=G.side?1:mix(1,.56,free);
    put($("lid"),0,ly+bob(0,9),kick*5,ls);
    put($("shadow"),0,G.side?205:-120,0,G.side?1:.5); $("shadow").setAttribute("opacity",String(free));
    put($("beads"),0,bob(2,5),Math.sin(t*.7)*4);

    // 3. Each app plate rises under the logo, then swings out: left, right, left, right

    cards.forEach((el,i)=>{
      const p=t-FIRST-i*SLOT, dir=i%2?1:-1, wait=i?1.1:.5, on=p>-wait&&p<SWING+HOLD+LEAVE;
      el.style.visibility=on?"visible":"hidden";
      const live=p>=0&&p<SLOT;
      tabs[i].setAttribute("aria-pressed",String(live));
      bars[i].style.transform=`scaleX(${live?clamp(p/SLOT):0})`;
      const cap=caps[i], c=out(clamp((p-SWING*.62)/.5))*(1-clamp((p-SWING-HOLD)/.25));
      cap.style.visibility=c>0?"visible":"hidden";
      if(!on) return;
      const rise=out(clamp((p+wait)/(wait*.9))), q=clamp(p/SWING), s=spring(q), l=inn(clamp((p-SWING-HOLD)/LEAVE));
      const dockY=G.side?36:-176, restY=G.side?-26:-6, ds=G.side?1:.56, rs=G.side?1:.98;
      const x=mix(dir*G.rest*s,dir*G.off,l);
      const y=mix(dockY+(1-rise)*70,restY,G.side?s:both(q))+Math.sin(Math.PI*q)*(G.side?48:0)-l*60+bob(i,6)*q;
      const r=dir*-15*Math.sin(Math.PI*q)*(1-q*.4)+dir*20*l;
      put(el,x,y,r,mix(ds,rs,both(q)));
      el.setAttribute("opacity",String(rise));
      cap.style.opacity=String(c);
      cap.style.transform=`translate(${dir*G.rest*G.u}px,${(restY+(G.side?172:160))*G.u+(1-c)*10}px)`;
    });

  }

  function tick(now:number){
    t=(t+Math.min(.08,(now-prev)/1000))%TOTAL;
    prev=now;
    render();
    frame=requestAnimationFrame(tick);
  }
  function schedule(){
    cancelAnimationFrame(frame);
    if(visible && playing && !hover && !focus && !document.hidden){
      prev=performance.now();
      frame=requestAnimationFrame(tick);
    }
  }
  function play(value:boolean){
    playing=value;
    setPlaying(value);
    schedule();
  }
  const resize=new ResizeObserver(()=>{measure();render()});
  const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()});
  const motion=()=>play(!calm.matches);
  const events=new AbortController();
  const opts={signal:events.signal};
  [...cards,...caps].forEach(el=>{
    el.addEventListener("pointerenter",e=>{if((e as PointerEvent).pointerType==="mouse"){hover=true;schedule()}},opts);
    el.addEventListener("pointerleave",()=>{hover=false;schedule()},opts);
    el.addEventListener("focus",()=>{focus=true;schedule()},opts);
    el.addEventListener("blur",()=>{focus=false;schedule()},opts);
  });
  calm.addEventListener("change",motion,opts);
  document.addEventListener("visibilitychange",schedule,opts);
  measure();
  render();
  setPlaying(playing);
  resize.observe(stage);
  view.observe(root);
  return {
    toggle:()=>play(!playing),
    choose(index:number){
      t=FIRST+index*SLOT+(playing?.01:SWING+.4);
      render();
      schedule();
    },
    dispose(){
      events.abort();
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
    }
  };
}

export default function Orbit(){
  const root=useRef<HTMLDivElement>(null);
  const player=useRef<ReturnType<typeof animate>|null>(null);
  const [playing,setPlaying]=useState(false);
  useEffect(()=>{
    const animation=animate(root.current!,setPlaying);
    player.current=animation;
    return ()=>{animation.dispose();player.current=null};
  },[]);
  return <div className={s.showcase} ref={root}>
    <div className={s.stage} data-stage="">
      <svg className={s.art} viewBox="-320 -300 640 600" aria-hidden="true">
        <defs>
        <path id="swing-face" d="M-194-17L-34-106Q0-125 34-106L194-17Q224 0 194 17L34 106Q0 125-34 106L-194 17Q-224 0-194-17Z"/>
        <path id="swing-rim" d="M-209 0Q-209 9-194 17L-34 106Q0 125 34 106L194 17Q209 9 209 0V23Q209 32 194 40L34 129Q0 148-34 129L-194 40Q-209 32-209 23Z"/>
        <clipPath id="swing-clip"><use href="#swing-face"/></clipPath>
        <filter id="swing-soft" x="-60%" y="-80%" width="220%" height="260%"><feGaussianBlur stdDeviation="17"/></filter>
        <linearGradient id="swing-glass" x2=".4" y2="1"><stop stopColor="#eef3ed"/><stop offset=".39" stopColor="#fff"/><stop offset=".74" stopColor="#f4f8f2"/><stop offset="1" stopColor="#d4dfd0"/></linearGradient>
        <linearGradient id="swing-edge"><stop stopColor="#aab5af"/><stop offset=".025" stopColor="#fff"/><stop offset=".09" stopColor="#e2e8e4"/><stop offset=".43" stopColor="#bdc8c3"/><stop offset=".49" stopColor="#fafcfa"/><stop offset=".54" stopColor="#b6c4ba"/><stop offset=".6" stopColor="#819186"/><stop offset=".9" stopColor="#d9e3d8"/><stop offset=".975" stopColor="#fff"/><stop offset="1" stopColor="#a3aca6"/></linearGradient>
        <linearGradient id="swing-lime" x2=".3" y2="1"><stop stopColor="#8fde00"/><stop offset=".54" stopColor="#b7ff16"/><stop offset="1" stopColor="#e3ff61"/></linearGradient>
        <linearGradient id="swing-limeEdge"><stop stopColor="#75bb00"/><stop offset=".025" stopColor="#edff7a"/><stop offset=".09" stopColor="#a6ec00"/><stop offset=".43" stopColor="#8acf00"/><stop offset=".49" stopColor="#deff52"/><stop offset=".54" stopColor="#7bc500"/><stop offset=".6" stopColor="#549e00"/><stop offset=".9" stopColor="#aff600"/><stop offset=".975" stopColor="#e3ff45"/><stop offset="1" stopColor="#87d600"/></linearGradient>
        <linearGradient id="swing-badge" x2="1" y2=".7"><stop stopColor="#baf721"/><stop offset="1" stopColor="#81cd00"/></linearGradient>
        <radialGradient id="swing-pearl" cx=".32" cy=".23" r=".8"><stop stopColor="#fff"/><stop offset=".42" stopColor="#f6f9f6"/><stop offset=".86" stopColor="#a2afa6"/><stop offset="1" stopColor="#e5ece1"/></radialGradient>
        <radialGradient id="swing-seed" cx=".35" cy=".25" r=".82"><stop stopColor="#f4ffc8"/><stop offset=".27" stopColor="#c6ff30"/><stop offset=".8" stopColor="#7fc500"/><stop offset="1" stopColor="#b2ed20"/></radialGradient>
      <radialGradient id="swing-ground"><stop stopColor="#24381a" stopOpacity=".42"/><stop offset=".5" stopColor="#24381a" stopOpacity=".16"/><stop offset="1" stopColor="#24381a" stopOpacity="0"/></radialGradient>
        <linearGradient id="swing-gloss" x1=".15" y1="0" x2=".75" y2="1"><stop stopColor="#fff" stopOpacity=".5"/><stop offset=".36" stopColor="#fff" stopOpacity=".07"/><stop offset=".37" stopColor="#fff" stopOpacity="0"/><stop offset="1" stopColor="#fff" stopOpacity=".1"/></linearGradient>
        <clipPath id="swing-screen"><use href="#swing-face" transform="scale(.925)"/></clipPath>
      </defs>
      <g transform="rotate(-28)" stroke="#bdc9bc" strokeWidth=".9" fill="none"><ellipse rx="325" ry="119"/><ellipse rx="308" ry="145" strokeDasharray="2 7"/></g>
      <g id="swing-beads"><circle cx="229" cy="-158" r="25" fill="url(#swing-seed)"/><circle cx="-238" cy="111" r="30" fill="url(#swing-pearl)"/><circle cx="-201" cy="-144" r="10" fill="url(#swing-seed)"/><circle cx="206" cy="132" r="13" fill="url(#swing-pearl)"/><circle cx="-270" cy="29" r="5" fill="#98da09"/></g>
      <ellipse id="swing-shadow" opacity="0" rx="215" ry="74" fill="url(#swing-ground)"/>
      <g id="swing-base" transform="translate(0 77)"><use href="#swing-rim" fill="url(#swing-edge)" stroke="#c3ccc5" strokeWidth=".8"/><use href="#swing-face" fill="url(#swing-glass)" stroke="#fff" strokeWidth="2"/><g clipPath="url(#swing-clip)"><use data-cast="" href="#swing-face" transform="translate(0 -24) scale(.76)" fill="#85bd2a" opacity=".45" filter="url(#swing-soft)"/></g></g>
      <g id="swing-core" transform="translate(0 -14)"><use href="#swing-rim" fill="url(#swing-limeEdge)" stroke="#7ac700" strokeWidth=".8"/><use href="#swing-face" fill="url(#swing-lime)" stroke="#fff" strokeWidth="2"/><g clipPath="url(#swing-clip)"><use data-cast="" href="#swing-face" transform="translate(0 -24) scale(.76)" fill="#548b00" opacity=".45" filter="url(#swing-soft)"/></g></g>
        {apps.map(app=><a key={app.name} data-plate="" className={s.plate} href={app.href} target="_blank" rel="noopener noreferrer" tabIndex={-1}>
          <use href="#swing-rim" fill={app.color}/><use href="#swing-rim" fill="url(#swing-edge)" opacity=".26"/>
          <use href="#swing-face" fill="url(#swing-glass)" stroke="#fff" strokeWidth="2"/>
          <g clipPath="url(#swing-screen)"><image href={app.img} width="1" height="1" transform="matrix(225 -125 225 125 -225 0)" preserveAspectRatio="none"/></g>
          <use href="#swing-face" transform="scale(.925)" fill="url(#swing-gloss)" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5"/>
        </a>)}
        <g id="swing-lid" transform="translate(0 -106)"><use href="#swing-rim" fill="url(#swing-edge)" stroke="#c3ccc5" strokeWidth=".8"/><use href="#swing-face" fill="url(#swing-glass)" stroke="#fff" strokeWidth="2"/>
        <g transform="scale(1 .56)"><circle cy="5" r="81" fill="#74af00"/><circle r="81" fill="url(#swing-badge)" stroke="#e6ffb1" strokeWidth="2"/><path d="M-43-9L0 34L43-9" stroke="#fff" strokeWidth="21" strokeLinecap="round" strokeLinejoin="round" fill="none"/><rect x="-14" y="-14" width="28" height="28" rx="6" fill="#fff" transform="translate(0 -20) rotate(45)"/></g></g>
      </svg>
      {apps.map(app=><a className={s.caption} data-caption="" key={app.name} href={app.href} target="_blank" rel="noopener noreferrer">{app.name}</a>)}
    </div>
    <nav className={s.strip} aria-label="Preview our apps">
      {apps.map((app,i)=><button key={app.name} type="button" data-app="" className={s.app} onClick={()=>player.current?.choose(i)}>
        {app.name}<i aria-hidden/>
      </button>)}
      <button className={s.pause} type="button" aria-label={playing?"Pause animation":"Play animation"} onClick={()=>player.current?.toggle()}>
        {playing?<Pause size={15}/>:<Play size={15}/>}
      </button>
    </nav>
  </div>;
}
