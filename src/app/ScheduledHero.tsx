"use client";

import { useEffect, useState } from "react";
import { activeFeature, type Feature } from "../lib/heroSchedule";
import { useRouter } from "next/navigation";
import HeroView from "./HeroView";

// Recheck cached HTML on hydration and when a sleeping tab becomes visible.
export default function ScheduledHero({ rows, initialTime }: { rows: Feature[]; initialTime: number }) {
  const router = useRouter();
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const updates = new BroadcastChannel("logaxp-home-heroes");
    updates.onmessage = () => router.refresh();
    return () => updates.close();
  }, [router]);
  const [time, setTime] = useState(initialTime);
  useEffect(() => {
    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      const now = Date.now();
      setTime(now);
      const upcoming = rows.flatMap(row => [Date.parse(row.start), Date.parse(row.end)])
        .filter(date => date > now);
      if (upcoming.length) {
        timer = window.setTimeout(sync, Math.min(Math.min(...upcoming) - now, 86400000));
      }
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [rows]);
  const feature = activeFeature(rows, time);
  return <HeroView key={feature?.start} feature={feature}/>;
}
