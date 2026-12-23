"use client";

import { useState, type FormEvent } from "react";
import { useAuth } from "@/logaxp/hooks/useAuth";
import AuthChrome, { AuthResult, Submit } from "../../_components/AuthChrome";
import s from "../../access.module.css";

export default function ForgotPasswordPage() {
  const { forgotPassword, loading, error, clearError } = useAuth();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (loading) return;
    try {
      await forgotPassword({ email: email.trim() });
      setSent(true);
    } catch {
      // useAuth provides the error message.
    }
  }

  if (sent) return (
    <AuthResult title="Check your inbox"
      subtitle={<>If an account exists for <strong>{email.trim()}</strong>, you’ll receive a password reset link shortly.</>}>
      <p className={s.note}>
        <button className="underline underline-offset-4" onClick={() => setSent(false)}>Use a different email</button>
      </p>
    </AuthResult>
  );

  return (
    <AuthChrome title="Forgot your password?" subtitle="Enter your work email to get a password reset link.">
      <form onSubmit={onSubmit}>
        <label className={s.row} htmlFor="email">Work email</label>
        <input id="email" name="email" type="email" autoComplete="email" placeholder="you@company.com"
          autoFocus required pattern=".+@.+[.].+" title="Enter an email address with a domain, like you@company.com."
          value={email} readOnly={loading} onChange={e => { setEmail(e.target.value); if (error) clearError(); }} />
        <Submit loading={loading} disabled={false} error={error}>Send reset link</Submit>
      </form>
    </AuthChrome>
  );
}
