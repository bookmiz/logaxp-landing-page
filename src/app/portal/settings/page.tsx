"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, KeyRound, ShieldCheck, Users } from "lucide-react";
import { useAuthStore } from "@/logaxp/stores/useAuthStore";
import { getMembershipLabel } from "@/logaxp/lib/auth/portalAuthz";
import { tenantService } from "@/logaxp/lib/tenants/tenantService";
import WorkspaceSwitcher from "@/logaxp/components/auth/WorkspaceSwitcher";

export default function SettingsPage(){
  const {tenant,membership,user,employee} = useAuthStore();
  const canReview = Boolean(membership?.isOwner || membership?.permissions.includes("tenant.settings.read"));
  const {data,isError,isPending,refetch} = useQuery({
    queryKey:["workspace-settings",tenant?.id,membership?.id],
    enabled:Boolean(tenant && canReview),
    queryFn:()=>tenantService.getSettings(tenant!.id),
    retry:false,
  });
  const name = [employee?.firstName, employee?.lastName].filter(Boolean).join(" ");
  return <section className="portal-insights">
    <div className="portal-module-heading flex flex-wrap items-center justify-between gap-4">
      <div><p className="portal-kicker">{tenant?.name}</p><h1>Workspace settings</h1></div>
      <WorkspaceSwitcher/>
    </div>
    <div className="insight-grid">
      <article><Users className="mb-5 text-emerald-700"/><h2>{name || "My account"}</h2>
        <p className="mt-2 break-all">{user?.email}</p>
        <div className="insight-note">Workspace role <b>{getMembershipLabel(membership)}</b></div>
        {membership?.permissions.includes("tenant.members.read") && <Link className="insight-action mt-4" href="/portal/settings/team">Team settings <ArrowUpRight size={16}/></Link>}
      </article>
      <article><KeyRound className="mb-5 text-violet-700"/><h2>Account security</h2>
        <p className="my-4">Your password applies to every workspace you access with this account.</p>
        <Link href="/portal/settings/security/change-password" className="insight-action">Change password <ArrowUpRight size={16}/></Link>
      </article>
      {canReview && <article><ShieldCheck className="mb-5 text-sky-700"/><h2>Sign-in policies</h2>
        {isPending ? <p role="status">Loading policies…</p> : isError ? <button className="insight-action mt-4" onClick={()=>void refetch()}>Retry loading policies</button> :
          data?.tenantId === tenant?.id && data ? <>
            <div className="insight-note">Email verification <b>{data.requireEmailVerify ? "Required" : "Optional"}</b></div>
            <div className="insight-note">Multi-factor sign-in <b>{data.enforceMfa ? "Required" : "Optional"}</b></div>
            <div className="insight-note">Password sign-in <b>{data.allowPasswordAuth ? "Allowed" : "Disabled"}</b></div>
          </> : <p className="mt-4">No workspace policies to display.</p>}
      </article>}
    </div>
  </section>;
}
