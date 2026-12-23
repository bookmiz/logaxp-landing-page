"use client";

import React, { useEffect, useState } from "react";
import Access from "../Access";
import s from "../access.module.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuthStore } from "@/logaxp/stores/useAuthStore";
import { useAuth } from "@/logaxp/hooks/useAuth";

export default function Login() {
  const [passwordStep, setPasswordStep] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    accessToken,
    user,
    tenant,
    membership,
    requiresTenantSelection,
    tenantChoices,
    isHydrated,
    loading,
    error,
    clearError,
    login,
  } = useAuth();

  const router = useRouter();
  const clearSelection = useAuthStore(state => state.clearTenantSelection);
  const picking = requiresTenantSelection && passwordStep && Boolean(password) && tenantChoices.length > 0;

  useEffect(() => {
    if (!isHydrated) return;
    if (!accessToken) return;

    if (!tenant && user?.isSiteAdmin) {
      router.replace("/site-admin");
      return;
    }

    if (tenant && membership) {
      router.replace("/portal");
      return;
    }

    if (!requiresTenantSelection) {
      router.replace("/auth/no-workspace");
    }
  }, [accessToken, isHydrated, membership, requiresTenantSelection, router, tenant, user?.isSiteAdmin]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    clearError();
    if (loading || picking) return;
    if (!passwordStep) {
      clearSelection();
      setPasswordStep(true);
      return;
    }
    void login({ email, password }).catch(() => undefined);
  };

  const handleTenantSelect = (tenantSlug: string) => {
    clearError();
    void login({ email, password, tenantSlug }).catch(() => undefined);
  };

  return (
    <Access>
      <form onSubmit={handleSubmit}>
        <div className={s.stage} key={passwordStep ? "password" : "email"}>
          <h1>{picking ? "Choose your workspace" : passwordStep ? "Enter your password" : "Sign in to LogaXP"}</h1>
          {passwordStep ? (
            <p>{email}{" "}
              <button type="button" className="underline" disabled={loading}
                onClick={() => { clearSelection(); setPasswordStep(false); setPassword(""); setShowPassword(false); clearError(); }}>
                Change email
              </button>
            </p>
          ) : <p>Use the email address for your workspace.</p>}
          <div hidden={passwordStep}>
            <label htmlFor="email" className={s.row}>Work email</label>
            <input id="email" name="email" type="email" autoComplete="username" autoFocus
              value={email} onChange={event => setEmail(event.target.value)}
              placeholder="you@company.com" required readOnly={passwordStep} />
          </div>
          {passwordStep && !picking && <>
            <div className={s.row}>
              <label htmlFor="password">Password</label>
              <Link href="/admin/password/forgot">Forgot password?</Link>
            </div>
            <div className="relative">
              <input id="password" name="password" className={s.password} autoFocus autoComplete="current-password"
                type={showPassword ? "text" : "password"} value={password} required
                onChange={event => setPassword(event.target.value)} placeholder="Enter your password" />
              <button type="button" className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-500"
                aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={19}/> : <Eye size={19}/>}
              </button>
            </div>
          </>}
        </div>
        {picking ? (
          <WorkspacePicker choices={tenantChoices} loading={loading} onSelect={handleTenantSelect}/>
        ) : (
          <div className={s.actions}>
            <button type="submit" className={s.primary} disabled={loading}>
              {loading && <Loader2 className="animate-spin" size={17}/>}
              {passwordStep ? "Sign in" : "Continue"}
            </button>
          </div>
        )}
        {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
        <p className={s.note}>By continuing, you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>
      </form>
    </Access>
  );
}

function WorkspacePicker({
  choices,
  loading,
  onSelect,
}: {
  choices: Array<{ tenantId: string; tenantSlug: string; tenantName: string }>;
  loading: boolean;
  onSelect: (tenantSlug: string) => void;
}) {
  return (
    <div className="mt-6 rounded-3xl border border-slate-200 p-4">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#a3d900]/20 text-[#5f8700]">
          <Building2 className="h-5 w-5" />
        </div>
        <div>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            This account belongs to more than one workspace.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {choices.map((choice) => (
          <button
            key={choice.tenantId}
            type="button"
            disabled={loading}
            onClick={() => onSelect(choice.tenantSlug)}
            className="group flex w-full items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 text-left transition hover:border-slate-300 hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-60"
          >
            <span>
              <span className="block text-sm font-semibold text-slate-950">{choice.tenantName}</span>
              <span className="mt-0.5 block text-xs text-slate-500">
                {choice.tenantSlug === "__platform__" ? "Site administration" : `/${choice.tenantSlug}`}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 text-[#5f8700] transition group-hover:translate-x-0.5" />
          </button>
        ))}
      </div>
    </div>
  );
}
