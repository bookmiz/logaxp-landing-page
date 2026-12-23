"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { tenantService } from "@/logaxp/lib/tenants/tenantService";
import type { Tenant } from "@/logaxp/lib/tenants/tenant.types";
import { TenantMemberOpsPanel } from "@/logaxp/components/site-admin/tenants/advanced/TenantMemberOpsPanel";
import { TenantMembersTable } from "@/logaxp/components/site-admin/tenants/advanced/TenantMembersTable";
import { useAuthStore } from "@/logaxp/stores/useAuthStore";

function internalOnly(rows: Tenant[]) {
  return rows.filter(row => row.metadata?.logaxpStaffWorkspaceId === row.id);
}

export default function StaffPage() {
  const user = useAuthStore(state => state.user);
  const [revision, setRevision] = useState(0);
  const [created, setCreated] = useState<Tenant | null>(null);
  const query = useQuery({
    queryKey: ["internal-staff", user?.id],
    enabled: user?.isSiteAdmin === true,
    queryFn: async () => internalOnly(await tenantService.listTenants()),
  });
  const setup = useMutation({
    mutationFn: async () => {
      const current = internalOnly(await tenantService.listTenants());
      if (current.length) return;
      const workspace = created ?? await tenantService.createTenant({
        name: "LogaXP Staff", slug: "logaxp-staff-internal",
      });
      setCreated(workspace);
      await tenantService.updateTenant(workspace.id, {
        metadata: { ...workspace.metadata, logaxpStaffWorkspaceId: workspace.id },
      });
    },
    onSuccess: async () => { await query.refetch(); },
  });
  if (!user?.isSiteAdmin) return <p>Site administrator access required.</p>;
  if (query.isPending) return <p role="status">Loading staff workspace…</p>;
  if (query.isError) return <button onClick={() => void query.refetch()}>Couldn’t load staff. Retry</button>;
  const [workspace] = query.data;
  return (
    <div className="space-y-6">
      <div className="admin-page-heading">
        <div className="admin-kicker">Administration / Internal access</div><h1>LogaXP staff</h1>
        <p>Internal accounts only. Joining this workspace does not grant site administrator access.</p>
      </div>
      {!workspace ? (
        <section className="space-y-4 rounded-2xl border p-6">
          <h2>Set up an internal workspace</h2>
          <p>This creates a dedicated workspace for LogaXP. Customer workspaces stay separate.</p>
          <button disabled={setup.isPending} onClick={() => setup.mutate()}
            className="rounded-full bg-lime-400 px-5 py-3 font-semibold text-black disabled:opacity-60">
            {setup.isPending ? "Setting up…" : created ? "Finish setup" : "Create LogaXP staff workspace"}
          </button>
          {setup.isError && <p role="alert">Setup incomplete. {created ? "Retry to finish linking the new workspace." : "Check the workspace list before retrying."}</p>}
        </section>
      ) : query.data.length !== 1 || workspace.status !== "ACTIVE" ? (
        <p role="alert">Staff access requires one active internal workspace. Check the organization settings.</p>
      ) : (
        <div key={workspace.id} className="space-y-5">
          <TenantMemberOpsPanel tenantId={workspace.id} onMembershipChanged={() => setRevision(v => v + 1)} />
          <TenantMembersTable key={revision} tenantId={workspace.id} showInvite={false} />
        </div>
      )}
    </div>
  );
}
