"use client";

import { Pause, Play } from "lucide-react";
import { useState, type ReactNode } from "react";
import s from "./home.module.css";

export default function ProductStrip({ children, repeat }: { children: ReactNode; repeat: ReactNode }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className={s.strip}>
      <div className={s.window}>
        <div className={s.track} data-paused={paused}>
          <div className={s.wrap}>{children}</div>
          <div className={s.wrap} aria-hidden="true">{repeat}</div>
        </div>
      </div>
      <button type="button" aria-label={paused ? "Play product strip" : "Pause product strip"}
        onClick={() => setPaused(value => !value)}>
        {paused ? <Play size={14}/> : <Pause size={14}/>}
      </button>
    </div>
  );
}
