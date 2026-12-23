import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import s from "./access.module.css";

export default function Access({ children, signup = false, footer }: { children: ReactNode; signup?: boolean; footer?: ReactNode }) {
  return (
    <main className={s.page}>
      <Link href="/" aria-label="LogaXP home">
        <Image src="/logo-light.png" alt="LogaXP" width={132} height={38} priority className={s.logo} />
      </Link>
      <section className={s.panel}>{children}</section>
      <footer>
        {footer ?? (signup ? <>Already have a workspace? <Link href="/admin/login">Sign in</Link></>
          : <>New to LogaXP? <Link href="/admin/signup">Create a workspace</Link></>)}
      </footer>
    </main>
  );
}
