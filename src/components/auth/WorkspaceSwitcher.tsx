"use client";

import { useState } from "react";
import { ArrowRightLeft, Building2, Check, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "../ui/dialog";
import { authService } from "@/logaxp/lib/auth/authService";
import { tokenStorage } from "@/logaxp/lib/auth/tokenStorage";
import { useAuthStore, type TenantChoice } from "@/logaxp/stores/useAuthStore";
import axios from "axios";

export default function WorkspaceSwitcher() {
  const user = useAuthStore(s => s.user);
  const tenant = useAuthStore(s => s.tenant);
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [choices, setChoices] = useState<TenantChoice[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [only, setOnly] = useState(false);
  if (!user?.email) return null;
  const current = tenant?.id ?? "platform";

  function changeOpen(next: boolean) {
    if (busy) return;
    setPassword("");
    setError("");
    setChoices([]);
    setOnly(false);
    setOpen(next);
  }

  async function select(choice?: TenantChoice) {
    if (busy || !user?.email || !password) return;
    setBusy(true);
    setError("");
    try {
      const result = await authService.login({email:user.email, password, tenantSlug:choice?.tenantSlug});
      if ("requiresTenantSelection" in result) {
        setChoices(result.tenants);
        return;
      }
      if (!result.accessToken || result.user.id !== user.id ||
        (choice && (result.tenant?.id ?? "platform") !== choice.tenantId)) {
        throw new Error("Unexpected session");
      }
      tokenStorage.setTokens(result.accessToken);
      if (!choice && (result.tenant?.id ?? "platform") === current) {
        useAuthStore.getState().setSession(result);
        setOnly(true);
        setPassword("");
        return;
      }
      // A full load discards all in-memory queries from the previous tenant.
      try { localStorage.setItem("logaxp:workspace-change", String(Date.now())); } catch { /* Storage may be disabled. */ }
      window.location.replace(result.tenant ? "/portal" : "/site-admin");
    } catch (e) {
      setError(axios.isAxiosError(e) && e.response?.status === 401
        ? "Check your password and try again."
        : "We couldn’t open that workspace. Check your access and try again.");
      setChoices([]);
      setPassword("");
    } finally {
      setBusy(false);
    }
  }

  return <Dialog open={open} onOpenChange={changeOpen}>
    <DialogTrigger aria-label="Switch workspace" title="Switch workspace"
      className="inline-flex shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-lime-50">
      <ArrowRightLeft size={16}/><span className="hidden lg:inline">Switch workspace</span>
    </DialogTrigger>
    <DialogContent className="max-h-[90dvh] max-w-md overflow-y-auto p-6 sm:p-8">
      <DialogTitle className="text-2xl font-semibold tracking-tight">Switch workspace</DialogTitle>
      <DialogDescription className="mt-2 break-words text-sm text-slate-500">{user.email}</DialogDescription>
      {only ? <p role="status" className="mt-5">You only have access to {tenant?.name || "Site administration"}.</p> :
        choices.length ? <div className="mt-6 grid gap-2">
          {choices.map(c => {
            const active = c.tenantId === current;
            const Icon = c.tenantId === "platform" ? ShieldCheck : Building2;
            return <button type="button" key={c.tenantId} disabled={busy || active}
              onClick={() => select(c)} className="flex items-center gap-3 rounded-2xl border p-4 text-left text-sm font-semibold enabled:hover:border-lime-500 disabled:opacity-70">
              <Icon size={19}/><span className="min-w-0 flex-1 break-words">{c.tenantName}</span>
              {active && <><Check size={16}/>Current</>}
            </button>;
          })}
        </div> :
        <form className="mt-6 grid gap-3 text-sm" onSubmit={e=>{e.preventDefault();void select();}}>
          <input hidden autoComplete="username" readOnly value={user.email}/>
          <label htmlFor="switch-password">Confirm your password to see your workspaces.</label>
          <input id="switch-password" type="password" autoComplete="current-password" required
            className="w-full rounded-xl border border-slate-300 p-3 focus:outline-lime-600"
            disabled={busy} value={password} onChange={e=>setPassword(e.target.value)}/>
          {error && <p role="alert" className="text-red-600">{error}</p>}
          <button disabled={busy} className="rounded-full bg-[#a6df28] p-3 font-semibold text-black disabled:opacity-60">{busy ? "Checking…" : "Show workspaces"}</button>
        </form>}
    </DialogContent>
  </Dialog>;
}
