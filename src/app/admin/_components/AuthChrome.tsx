"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import Access from "../Access";
import s from "../access.module.css";

type Props = { title: string; subtitle: ReactNode; children?: ReactNode; footer?: ReactNode };

export default function AuthChrome({ title, subtitle, children, footer }: Props) {
  return (
    <Access footer={footer ?? <Link href="/admin/login">Back to sign in</Link>}>
      <div className={s.stage}>
        <h1>{title}</h1>
        <p>{subtitle}</p>
        {children}
      </div>
    </Access>
  );
}

export function AuthResult({ title, subtitle, children }: Props) {
  return (
    <AuthChrome title={title} subtitle={subtitle} footer={false}>
      <div className={s.actions}>
        <Link className={s.primary} replace href="/admin/login">Continue to sign in</Link>
      </div>
      {children}
    </AuthChrome>
  );
}

export function Submit({ loading, disabled, error, children }: {
  loading: boolean; disabled: boolean; error: string | null; children: ReactNode;
}) {
  return <>
    {error && <p role="alert" className={s.feedback}>{error}</p>}
    <div className={s.actions}>
      <button className={s.primary} type="submit" disabled={disabled || loading} aria-busy={loading}>
        {loading && <Loader2 size={17} className="motion-safe:animate-spin" />}
        {children}
      </button>
    </div>
  </>;
}

export function PasswordField({ id, label, value, onChange, error, required = true }: {
  id: string; label: string; value: string; onChange: (value: string) => void; error: string; required?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <div className={s.passwordBox}>
        <input id={id} type={visible ? "text" : "password"} autoComplete="new-password"
          className={s.password} required={required} value={value} onChange={e => onChange(e.target.value)}
          aria-invalid={!!error} aria-describedby={error ? id + "-error" : undefined} />
        <button type="button" onClick={() => setVisible(!visible)}
          aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()}>
          {visible ? <EyeOff size={19}/> : <Eye size={19}/>}
        </button>
      </div>
      {error && <p className={s.feedback} id={id + "-error"}>{error}</p>}
    </div>
  );
}
