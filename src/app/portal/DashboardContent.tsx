"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, RefreshCw, Users, UserCheck, Clock3, CalendarDays, FolderKanban } from "lucide-react";
import { api } from "@/logaxp/lib/api/apiClient";
import { unwrapApi } from "@/logaxp/lib/api/unwrap";
import { useAuthStore } from "@/logaxp/stores/useAuthStore";
import { projectManagementService } from "@/logaxp/lib/project-management/projectManagementService";
import { normalizeList } from "@/logaxp/components/projects/project.ui";
import type { Project } from "@/logaxp/lib/project-management/projectManagement.types";
import { hasAnyCapability, isWorkspaceSiteAdmin } from "@/logaxp/lib/auth/portalAuthz";
import s from "./overview.module.css";

export type Overview = {
  scope: "workspace" | "personal";
  asOf: string;
  employees: number;
  activeEmployees: number;
  clockedIn: number;
  pendingLeave: number;
  distribution: { status: string; count: number }[];
  recentLeave: {
    id: string;
    status: string;
    startDate: string;
    endDate: string;
    employee: { firstName: string; lastName: string };
  }[];
};
const label = (value: string) => value.toLowerCase().replaceAll("_", " ");
const day = (value: string) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
export default function MainContent() {
  const tenant = useAuthStore((s) => s.tenant);
  const membership = useAuthStore((s) => s.membership);
  const siteAccess = useAuthStore(isWorkspaceSiteAdmin);
  const query = useQuery({
    queryKey: ["dashboard", tenant?.id, membership?.id],
    enabled: Boolean(tenant && membership),
    queryFn: async () => {
      const result = unwrapApi<Overview>(
        (await api.get("/dashboard/overview")).data,
      );
      if (!result) throw new Error("No dashboard response");
      return result;
    },
    refetchInterval: 60000,
  });
  const canReadProjects = siteAccess || Boolean(membership?.permissions.includes("project.read"));
  const projects = useQuery({
    queryKey: ["projects", "overview", tenant?.id, membership?.id],
    enabled: Boolean(tenant && canReadProjects),
    queryFn: async () => normalizeList<Project>(
      await projectManagementService.projects.list({ page: 1, pageSize: 5 })
    ).items,
    refetchInterval: 60000,
  });
  const data = query.data;
  const personal = data?.scope === "personal";
  const can = (...keys: string[]) => siteAccess || hasAnyCapability(membership, keys);
  const leave = personal ? "/portal/leave/me" : "/portal/leave";
  const busy = query.isFetching || projects.isFetching;
  const shortcuts = [
    { text: "Employees", url: "/portal/employees", allowed: !personal && (siteAccess || membership?.permissions.includes("employee.read")) },
    { text: "Time", url: "/portal/time-attendance", allowed: can("portal.time") },
    { text: personal ? "My leave" : "Leave", url: leave, allowed: can("portal.leave") },
    { text: "Projects", url: "/portal/projects", allowed: canReadProjects },
    { text: "Add employee", url: "/portal/employees/new", allowed: membership?.permissions.includes("employee.write") },
    { text: "Staff access", url: "/portal/members", allowed: membership?.permissions.includes("tenant.members.read") },
  ].filter(item => item.allowed);
  return (
    <div className={s.dashboard}>
      <div className={s.heading}>
        <div>
          <p className={s.kicker}>{personal ? "My overview" : "Workspace overview"}</p>
          <h1>{tenant?.name}</h1>
        </div>
        <button aria-label="Refresh dashboard" disabled={busy} onClick={() => {
          void query.refetch();
          if (canReadProjects) void projects.refetch();
        }}>
          <RefreshCw size={16} className={busy ? "animate-spin" : ""}/>
          {data ? "Updated " + new Date(data.asOf).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"}) : "Refresh"}
        </button>
      </div>
      {query.isError && <p role="alert">Overview unavailable. {data ? "Showing the last successful update." : "Try refreshing."}</p>}
      {query.isPending && <p role="status">Loading your overview…</p>}
      {data && <>
        <div className={s.metrics}>
          {[
            {name: personal ? "My records" : "Employees", amount:data.employees, Icon:Users},
            {name: personal ? "Active records" : "Active employees", amount:data.activeEmployees, Icon:UserCheck},
            {name:"Clocked in", amount:data.clockedIn, Icon:Clock3},
            {name:"Pending leave", amount:data.pendingLeave, Icon:CalendarDays},
          ].map(({name,amount,Icon}) => (
            <section key={name}>
              <h2><Icon size={18}/>{name}</h2>
              <strong>{amount.toLocaleString()}</strong>
            </section>
          ))}
        </div>
        {!!shortcuts.length && <nav className={s.links} aria-label="Workspace shortcuts">
          {shortcuts.map(item => <Link key={item.url} href={item.url}>{item.text}<ArrowUpRight size={15}/></Link>)}
        </nav>}
        <div className={s.grid}>
          <section className={s.panel}>
            <h2>{personal ? "My status" : "Employee status"}</h2>
            {!data.distribution.length && <p>No employee records yet.</p>}
            {data.distribution.map(row => <div key={row.status} className={s.bar}>
              <div><span>{label(row.status)}</span><b>{row.count.toLocaleString()}</b></div>
              <progress aria-label={label(row.status)} max={data.employees || 1} value={row.count}/>
            </div>)}
          </section>
          <section className={s.panel}>
            <h2>{personal ? "My leave requests" : "Recent leave requests"}</h2>
            {!data.recentLeave.length && <p>No leave requests yet.</p>}
            {data.recentLeave.map(row => <div className={s.row} key={row.id}>
              <div><b>{row.employee.firstName} {row.employee.lastName}</b>
                <p>{day(row.startDate)} – {day(row.endDate)}</p>
              </div>
              <span data-status={row.status}>{label(row.status)}</span>
            </div>)}
          </section>
        </div>
      </>}
      {canReadProjects && <section className={s.panel}>
        <h2>Projects <Link href="/portal/projects">View all <ArrowUpRight size={14}/></Link></h2>
        {projects.isPending && <p role="status">Loading projects…</p>}
        {projects.isError && <p role="alert">Couldn’t refresh projects. {projects.data && "Showing the last successful update."}</p>}
        {!projects.isError && projects.data?.length === 0 && <p>No projects yet.</p>}
        {projects.data?.map(project => <Link className={s.row} key={project.id} href={"/portal/projects/" + encodeURIComponent(project.id)}>
          <FolderKanban size={19}/><div><b>{project.name || project.key || "Untitled project"}</b>
            {project.targetDate && <p>Target {day(project.targetDate)}</p>}
          </div>
          {project.status && <span data-status={project.status}>{label(project.status)}</span>}
          <ArrowUpRight size={16}/>
        </Link>)}
      </section>}
    </div>
  );
}
