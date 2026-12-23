import type { ReactNode } from "react";
import s from "./home.module.css";

export default function ProductStrip({ children, repeat }: { children: ReactNode; repeat: ReactNode }) {
  return (
    <div className={s.strip}>
      <div className={s.window}>
        <div className={s.track}>
          <div className={s.wrap}>{children}</div>
          <div className={s.wrap} aria-hidden="true">{repeat}</div>
        </div>
      </div>
    </div>
  );
}
