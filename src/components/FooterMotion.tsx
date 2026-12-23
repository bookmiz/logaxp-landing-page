"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import c from "../app/public.module.css";

export default function FooterMotion(){
  const ref = useRef<HTMLVideoElement>(null);
  const [playing,setPlaying]=useState(false);
  const [unavailable,setUnavailable]=useState(false);
  const manualPause=useRef(false);

  useEffect(()=>{
    const video=ref.current!;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible=false;
    function update(){
      if(!visible || reduced.matches || manualPause.current || document.hidden){
        video.pause();
      }else{
        video.play().catch(()=>setPlaying(false));
      }
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      update();
    });
    observer.observe(video);
    reduced.addEventListener("change",update);
    document.addEventListener("visibilitychange",update);
    return ()=>{
      observer.disconnect();
      reduced.removeEventListener("change",update);
      document.removeEventListener("visibilitychange",update);
      video.pause();
    };
  },[]);

  return <div className={c.motion}>
    <video ref={ref} muted playsInline loop preload="none" disablePictureInPicture
      aria-hidden="true" tabIndex={-1} poster="/images/logaxp-flow.webp" src="/videos/logaxp-flow.mp4"
      onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setUnavailable(true)}/>
    {!unavailable && <button type="button" aria-label={playing?"Pause footer animation":"Play footer animation"}
      onClick={()=>{
        const video=ref.current!;
        manualPause.current=!video.paused;
        if(manualPause.current) video.pause();
        else video.play().catch(()=>setPlaying(false));
      }}>
      {playing?<Pause size={14}/>:<Play size={14}/>}
    </button>}
  </div>
}
