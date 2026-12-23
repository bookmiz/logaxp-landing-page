"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/logaxp/hooks/useAuth";
import AuthChrome, { AuthResult, PasswordField, Submit } from "../../_components/AuthChrome";
import s from "../../access.module.css";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const { resetPassword, loading, error, clearError } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);

  const confirmError = confirm && confirm !== password ? "Passwords do not match." : "";
  const passwordError = password && password.length < 8 ? "Use at least 8 characters." : "";

  const canSubmit = useMemo(() => Boolean(token && password.length >= 8 && password === confirm), [token, password, confirm]);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit || loading) return;

    try {
      await resetPassword({ token, password });
      setDone(true);
    } catch {
      // useAuth exposes the message below.
    }
  };

  if (!token) return (
    <AuthChrome title="Reset link missing" subtitle="Open the link in your email or request another one.">
      <div className={s.actions}>
        <Link href="/admin/password/forgot" className={s.primary}>Request a new link</Link>
      </div>
    </AuthChrome>
  );

  if (done) return <AuthResult title="Password updated" subtitle="Use your new password next time you sign in." />;

  return (
    <AuthChrome title="Create a new password" subtitle="Use at least 8 characters for your new password.">
      <form onSubmit={onSubmit} onChange={() => { if (error) clearError(); }}>
        <div className={s.fields}>
          <PasswordField id="password" label="New password" value={password} onChange={setPassword} error={passwordError} />
          <PasswordField id="confirm" label="Confirm password" value={confirm} onChange={setConfirm} error={confirmError} />
        </div>
        <Submit loading={loading} disabled={!canSubmit} error={error}>Reset password</Submit>
        <p className={s.note}><Link href="/admin/password/forgot">Request a new link</Link></p>
      </form>
    </AuthChrome>
  );
}
