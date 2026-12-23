"use client";

import * as React from "react";
import {
  Search,
  Shield,
  ChevronRight,
  UserCheck,
  PauseCircle, Archive, Crown,
  RefreshCcw,
  UserPlus,
  Mail,
  Users,
} from "lucide-react";
import { useTenants } from "@/logaxp/hooks/useTenants";
import type { InviteMemberInput, Membership, Role } from "@/logaxp/lib/tenants/tenant.types";
import { toast } from "@/logaxp/components/ui/toast";

import { Card, CardContent } from "@/logaxp/components/ui/card";
import { Input } from "@/logaxp/components/ui/input";
import { Button } from "@/logaxp/components/ui/button";
import { Badge } from "@/logaxp/components/ui/badge";
import { Pagination } from "@/logaxp/components/ui/pagination";
import { EmptyState } from "@/logaxp/components/ui/empty-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/logaxp/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableWrapper,
} from "@/logaxp/components/ui/table";

import { formatDateTime } from "./tenant-admin.helpers";

function statusBadgeVariant(status: Membership["status"]) {
  switch (status) {
    case "ACTIVE":
      return "success" as const;
    case "SUSPENDED":
      return "warning" as const;
    case "REMOVED":
      return "destructive" as const;
    default:
      return "muted" as const; // INVITED / others
  }
}

function sortMemberships(rows: Membership[]) {
  return [...rows].sort((a, b) => {
    if (a.isOwner !== b.isOwner) return a.isOwner ? -1 : 1;

    const aJoined = a.joinedAt ? new Date(a.joinedAt).getTime() : 0;
    const bJoined = b.joinedAt ? new Date(b.joinedAt).getTime() : 0;
    if (aJoined !== bJoined) return bJoined - aJoined;

    const aEmail = a.user?.email ?? "";
    const bEmail = b.user?.email ?? "";
    return aEmail.localeCompare(bEmail);
  });
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}


export function TenantMembersTable({ tenantId, internalStaff = false, showInvite = true, canManage = true }: { tenantId: string; internalStaff?: boolean; showInvite?: boolean; canManage?: boolean }) {
  const {
    listMemberships,
    suspendMembership,
    activateMembership,
    removeMembership,
    inviteMember,
    listRoles,
  } = useTenants();

  const [rows, setRows] = React.useState<Membership[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const pageSize = 10;

  // Invite flow state
  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [inviting, setInviting] = React.useState(false);
  const [rolesLoading, setRolesLoading] = React.useState(false);
  const [roles, setRoles] = React.useState<Role[]>([]);
  const [inviteEmail, setInviteEmail] = React.useState("");
  const [inviteTitle, setInviteTitle] = React.useState("");
  const [inviteRoleId, setInviteRoleId] = React.useState<string>("");

  const load = React.useCallback(async () => {
    try {
      setLoading(true);
      const data = await listMemberships(tenantId);
      setRows(sortMemberships(data));
    } catch (e) {
      console.error(e);
      toast.error("Failed to load memberships");
    } finally {
      setLoading(false);
    }
  }, [listMemberships, tenantId]);

  const loadRoles = React.useCallback(async () => {
    try {
      setRolesLoading(true);
      const data = await listRoles(tenantId);
      setRoles(data ?? []);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load tenant roles");
    } finally {
      setRolesLoading(false);
    }
  }, [listRoles, tenantId]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const [filter,setFilter] = React.useState("total");
  const [selected,setSelected] = React.useState<string>();
  const member = rows.find(m => m.id === selected);
  const [pending,setPending] = React.useState<"activate"|"suspend"|"remove"|null>(null);
  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();


    return rows.filter((m) => {
      if (filter === "owners" ? !m.isOwner : filter !== "total" && m.status.toLowerCase() !== filter) return false;
      const email = m.user?.email?.toLowerCase() ?? "";
      const status = (m.status ?? "").toLowerCase();
      const title = (m.title ?? "").toLowerCase();
      const roleKeys = (m.roles ?? []).map((r) => r.role?.key?.toLowerCase() ?? "").join(" ");
      return email.includes(q) || status.includes(q) || title.includes(q) || roleKeys.includes(q);
    });
  }, [rows, search, filter]);

  React.useEffect(() => {
    setPage(1);
  }, [search, filter]);

  const counts = React.useMemo(() => {
    return rows.reduce(
      (acc, row) => {
        acc.total += 1;
        if (row.status === "ACTIVE") acc.active += 1;
        else if (row.status === "SUSPENDED") acc.suspended += 1;
        else if (row.status === "REMOVED") acc.removed += 1;
        else acc.invited += 1;
        if (row.isOwner) acc.owners += 1;
        return acc;
      },
      { total: 0, active: 0, suspended: 0, removed: 0, invited: 0, owners: 0 }
    );
  }, [rows]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  const paged = React.useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage]);

  const patchRow = (updated: Membership) => {
    setRows((prev) => sortMemberships(prev.map((r) => (r.id === updated.id ? updated : r))));
  };

  const doAction = async (row: Membership, action: "activate" | "suspend" | "remove") => {
    try {
      if (busyId || !canManage || (row.isOwner && action !== "activate")) return;
      setBusyId(row.id);

      if (action === "activate") {
        // preserve your existing hook call order (membershipId, tenantId)
        const updated = await activateMembership(row.id, tenantId);
        patchRow(updated);
        toast.success("Membership activated");
      } else if (action === "suspend") {
        const updated = await suspendMembership(row.id, tenantId);
        patchRow(updated);
        toast.success("Membership suspended");
      } else {
        const updated = await removeMembership(row.id, tenantId);
        patchRow(updated);
        toast.success("Membership removed");
      }
    } catch (e) {
      console.error(e);
      toast.error(`Failed to ${action} membership`);
    } finally {
      setBusyId(null); setPending(null); setSelected(undefined);
    }
  };

  const openInviteDialog = async () => {
    setInviteOpen(true);
    // load roles when opening (only if not already loaded)
    if (roles.length === 0 && !rolesLoading) {
      await loadRoles();
    }
  };

  const resetInviteForm = () => {
    setInviteEmail("");
    setInviteTitle("");
    setInviteRoleId("");
  };

  const handleInvite = async () => {
    const email = inviteEmail.trim();

    if (!email) {
      toast.error("Email is required");
      return;
    }

    if (!isValidEmail(email)) {
      toast.error("Enter a valid email address");
      return;
    }

    try {
      setInviting(true);

      const payload = {
        email,
        ...(inviteTitle.trim() ? { title: inviteTitle.trim() } : {}),
        ...(inviteRoleId ? { roleIds: [inviteRoleId] } : {}),
      } as InviteMemberInput;

      await inviteMember(payload, tenantId);

      toast.success("Invitation sent successfully");

      // Refresh memberships so INVITED row appears immediately (if backend returns it)
      await load();

      resetInviteForm();
      setInviteOpen(false);
    } catch (e) {
      console.error(e);
      toast.error("Failed to invite member");
    } finally {
      setInviting(false);
    }
  };

  return (
    <div className="space-y-4">

      <div className="sa-directory">
        {!internalStaff && <div className="sa-options sa-member-filter" role="group" aria-label="Filter members">
          {([["total","All members",Users],["active","Active",UserCheck],["invited","Invited",Mail],["suspended","Suspended",PauseCircle],["removed","Removed",Archive],["owners","Owners",Crown]] as const).map(([key,label,Icon]) =>
            <button key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}>
              <Icon size={17}/><span>{label}</span><b>{loading?"…":counts[key]}</b>
            </button>)}
        </div>}
        <div className={internalStaff ? "staff-tools" : "sa-tools"}>
          <div><Input aria-label="Search members" placeholder="Search email, title or role" value={search} onChange={e=>setSearch(e.target.value)} leftIcon={<Search size={16}/>}/></div>
          {internalStaff && <select aria-label="Filter staff" value={filter} onChange={e => setFilter(e.target.value)}>
            {(["total","active","invited","suspended","removed","owners"] as const).map(key =>
              <option key={key} value={key}>{key === "total" ? "All staff" : key[0].toUpperCase() + key.slice(1)} ({counts[key]})</option>
            )}
          </select>}
          <Button variant="outline" aria-label="Refresh members" title="Refresh members" onClick={()=>void load()} loading={loading}><RefreshCcw size={16}/></Button>
          {showInvite && <Button className="sa-primary" onClick={()=>void openInviteDialog()}><UserPlus size={16}/>Invite member</Button>}
        </div>
      </div>
      <Dialog open={!!member} onOpenChange={open=>{if(!open && !busyId){setSelected(undefined);setPending(null)}}}>
        {member && <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{pending ? "Confirm access change" : "Member details"}</DialogTitle>
            <DialogDescription className="break-all">{member.user?.email ?? member.userId}</DialogDescription></DialogHeader>
          {pending ? <p>Do you want to {pending} this membership? {pending==="activate"?"This restores workspace access.":"This ends access to this workspace."}</p> :
          <dl className="grid grid-cols-[auto_1fr] gap-3 text-sm">
            {Object.entries({"Membership ID":member.id,Status:member.status,Owner:member.isOwner?"Yes":"No",Title:member.title,Roles:member.roles?.map(r=>r.role?.key??r.roleId).join(", "),Invited:formatDateTime(member.invitedAt),Joined:formatDateTime(member.joinedAt)}).map(([key,value])=><React.Fragment key={key}><dt className="text-slate-500">{key}</dt><dd className="break-all">{value||"—"}</dd></React.Fragment>)}
          </dl>}
          <DialogFooter>
            {pending ? <><Button variant="outline" disabled={!!busyId} onClick={()=>setPending(null)}>Cancel</Button><Button variant={pending==="activate"?"default":"destructive"} loading={!!busyId} onClick={()=>void doAction(member,pending)}>Confirm {pending}</Button></> :
            canManage && member.status!=="REMOVED" && <>
              {!member.isOwner && <Button variant="outline" className="text-red-700" onClick={()=>setPending("remove")}>Remove</Button>}
              {member.status!=="ACTIVE" ? <Button onClick={()=>setPending("activate")}>Activate</Button> : !member.isOwner && <Button variant="outline" onClick={()=>setPending("suspend")}>Suspend</Button>}
            </>}
          </DialogFooter>
        </DialogContent>}
      </Dialog>
      {/* Empty state */}
      {filtered.length === 0 && !loading ? (
        <Card className="border-dashed">
          <CardContent className="p-0">
            <EmptyState
              title={rows.length === 0 ? (internalStaff ? "No staff yet" : "No members in this tenant yet") : "No matching members"}
              description={
                rows.length === 0
                  ? internalStaff ? "Invite a colleague, import staff or add an existing account." : "Invite users to this tenant and assign an optional initial role during invite."
                  : "Try a different search term or clear the search to see all memberships."
              }
              icon={<Shield className="h-8 w-8" />}
              action={
                rows.length === 0 && internalStaff ? undefined : rows.length === 0 && showInvite ? (
                  <Button onClick={() => void openInviteDialog()}>
                    <UserPlus className="h-4 w-4" />
                    Invite first member
                  </Button>
                ) : (
                  <Button variant="outline" onClick={() => {setSearch("");setFilter("total")}}>
                    Clear filters
                  </Button>
                )
              }
            />
          </CardContent>
        </Card>
      ) : (
        <>

          <TableWrapper className="sa-directory">
            <Table className="sa-members">
              <TableHeader><TableRow>{["Member","Roles","Status","Joined","Details"].map(label=><TableHead key={label}>{label}</TableHead>)}</TableRow></TableHeader>
              <TableBody>
                {loading ? <TableRow><TableCell colSpan={5}>Loading members…</TableCell></TableRow> :
                paged.map(row=>{
                  const email=row.user?.email??row.userId;
                  return <TableRow key={row.id}>
                    <TableCell><div className="sa-identity"><span aria-hidden>{email.slice(0,1).toUpperCase()}</span>
                      <div><button onClick={()=>setSelected(row.id)}>{email}</button><small>{[row.isOwner?"Owner":"",row.title].filter(Boolean).join(" · ")}</small></div></div></TableCell>
                    <TableCell><div className="sa-roles">{row.roles?.length?row.roles.map(r=><span key={r.id} title={r.role?.key}>{r.role?.key?.replace(/[._]/g," ")??r.roleId}</span>):"No roles"}</div></TableCell>
                    <TableCell><Badge variant={statusBadgeVariant(row.status)} className="capitalize">{row.status.toLowerCase()}</Badge></TableCell>
                    <TableCell>{row.joinedAt ? new Date(row.joinedAt).toLocaleDateString(undefined,{dateStyle:"medium"}):"—"}</TableCell>
                    <TableCell><button className="sa-open" aria-label={"View details for "+email} onClick={()=>setSelected(row.id)}><ChevronRight size={17}/></button></TableCell>
                  </TableRow>
                })}
              </TableBody>
            </Table>
          </TableWrapper>
          {filtered.length > pageSize ? (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setPage}
              disabled={loading}
            />
          ) : null}
        </>
      )}

      {/* Invite member dialog */}
      <Dialog
        open={inviteOpen}
        onOpenChange={(open) => {
          if (!inviting) setInviteOpen(open);
        }}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Invite Member
            </DialogTitle>
            <DialogDescription>
              Send an invitation to join this tenant. You can optionally set a title and pre-select an initial role.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start gap-2">
                <Mail className="mt-0.5 h-4 w-4 text-slate-500" />
                <div className="text-slate-600 dark:text-slate-300">
                  The invitation goes to the email address below.
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Email address</label>
              <Input
                type="email"
                placeholder="user@company.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Title (optional)</label>
              <Input
                placeholder="e.g. Operations Manager"
                value={inviteTitle}
                onChange={(e) => setInviteTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Initial role (optional)</label>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800">
                <select
                  className="h-10 w-full rounded-xl bg-transparent px-3 text-sm outline-none"
                  value={inviteRoleId}
                  onChange={(e) => setInviteRoleId(e.target.value)}
                  disabled={rolesLoading}
                >
                  <option value="">No initial role</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.key}
                      {role.name ? ` — ${role.name}` : ""}
                    </option>
                  ))}
                </select>
              </div>
              {rolesLoading ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">Loading roles...</p>
              ) : null}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                if (!inviting) {
                  setInviteOpen(false);
                  resetInviteForm();
                }
              }}
              disabled={inviting}
            >
              Cancel
            </Button>

            <Button onClick={() => void handleInvite()} loading={inviting}>
              <UserPlus className="h-4 w-4" />
              Send Invite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}