"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/logaxp/hooks/useAuth";
import type { AcceptInviteResponse } from "@/logaxp/lib/auth/auth.types";
import AuthChrome, { AuthResult, PasswordField, Submit } from "../../_components/AuthChrome";
import s from "../../access.module.css";

export default function AcceptInvitePage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const { acceptInvitation, loading, error, clearError } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [done, setDone] = useState(false);
  const [acceptResult, setAcceptResult] = useState<AcceptInviteResponse | null>(null);

  const passwordTouched = password.length > 0 || confirm.length > 0;
  const passwordTooShort = password.length > 0 && password.length < 8;
  const passwordMismatch = confirm.length > 0 && confirm !== password;

  const canSubmit = useMemo(() => {
    if (!token) return false;
    if (!firstName.trim() || !lastName.trim()) return false;
    if (passwordTouched) {
      if (password.length < 8) return false;
      if (password !== confirm) return false;
    }
    return true;
  }, [token, firstName, lastName, passwordTouched, password, confirm]);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit || loading) return;

    try {
      const result = await acceptInvitation({
        token,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        displayName: displayName.trim() || undefined,
        phone: phone.trim() || undefined,
        password: password.trim() ? password : undefined,
      });

      setAcceptResult(result);
      setDone(true);
    } catch {
      // useAuth exposes the message below.
    }
  };

  const verificationRequired = Boolean(acceptResult?.requiresEmailVerification);

  if (!token) return <AuthChrome title="Invitation link missing"
    subtitle="Open the invitation in your email or ask your workspace administrator for a new one." />;

  if (done) return <AuthResult title={verificationRequired ? "Check your email" : "Invitation accepted"}
    subtitle={verificationRequired ? "Verify your email before signing in to your workspace." : "You can now sign in to your workspace."} />;

  return (
    <AuthChrome title="Join your workspace" subtitle="Complete your LogaXP profile to accept your invitation.">
      <form onSubmit={onSubmit} onChange={() => { if (error) clearError(); }}>
        <div className={s.fields}>
          <div className={s.pair}>
            <div>
              <label htmlFor="first">First name</label>
              <input id="first" autoComplete="given-name" value={firstName} onChange={e => setFirstName(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="last">Last name</label>
              <input id="last" autoComplete="family-name" value={lastName} onChange={e => setLastName(e.target.value)} required />
            </div>
          </div>
          <div>
            <label htmlFor="display">Display name (optional)</label>
            <input id="display" autoComplete="nickname" value={displayName} onChange={e => setDisplayName(e.target.value)} />
          </div>
          <div>
            <label htmlFor="phone">Phone (optional)</label>
            <input id="phone" type="tel" autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} />
          </div>
          <p className="text-sm leading-6 text-[#59625b]">New to LogaXP? Choose a password with at least 8 characters. If you already have an account, leave both fields blank.</p>
          <PasswordField id="password" label="New password" value={password} onChange={setPassword}
            required={passwordTouched} error={passwordTooShort ? "Use at least 8 characters." : ""} />
          <PasswordField id="confirm" label="Confirm password" value={confirm} onChange={setConfirm}
            required={passwordTouched} error={passwordMismatch ? "Passwords do not match." : ""} />
        </div>
        <Submit loading={loading} disabled={!canSubmit} error={error}>Accept invitation</Submit>
      </form>
    </AuthChrome>
  );
}
