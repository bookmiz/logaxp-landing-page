"use client";
import Link from "next/link";
import { ArrowUpRight, Clock3, CalendarDays, ClipboardList, Users, ChartNoAxesCombined, FileText } from "lucide-react";
import { useAuthStore } from "@/logaxp/stores/useAuthStore";
import { isWorkspaceSiteAdmin } from "@/logaxp/lib/auth/portalAuthz";
export default function ReportsPage() {
  const membership = useAuthStore((s) => s.membership);
  const tenant = useAuthStore(s => s.tenant);
  const siteAccess = useAuthStore(isWorkspaceSiteAdmin);
  const reports = [
    {
      title: "Time entries",
      description: "Filter recorded work and export the results.",
      href: "/portal/time-attendance/entries",
      permission: "time.read",
    },
    {
      title: "Attendance",
      description: "Review attendance and breaks for the selected dates.",
      href: "/portal/time-attendance/clocks",
      permission: "time.clock.read",
    },
    {
      title: "Timesheets",
      description: "Review submitted and approved hours by pay period.",
      href: "/portal/time/payroll/timesheets",
      permission: "time.read",
    },
    {
      title: "Employee directory",
      description: "Review employee records, status and assignments.",
      href: "/portal/employees",
      permission: "employee.read",
    },
    {
      title: "Manager reports",
      description: "Review your team’s attendance, leave and timesheets.",
      href: "/portal/manager",
      permission: "manager.summary.read",
    },
  ].filter((report) => siteAccess || membership?.permissions.includes(report.permission));
  const icons: Record<string, typeof FileText> = { "Time entries": Clock3, "Attendance": CalendarDays, "Timesheets": ClipboardList, "Employee directory": Users, "Manager reports": ChartNoAxesCombined };
  return <section className="workspace-reports">
    <div className="report-intro">
      <p>{tenant?.name}</p>
      <h1>Workspace <em>reports</em></h1>
      <span>Review your team’s records and export the details you need.</span>
    </div>
    <div className="portal-report-list">
      {reports.map(report => {
        const Icon = icons[report.title] || FileText;
        return <Link key={report.href} href={report.href} className="portal-report-row">
          <span className="portal-report-icon"><Icon size={23}/></span>
          <ArrowUpRight size={19} className="portal-report-arrow"/>
          <h2>{report.title}</h2>
          <p>{report.description}</p>
        </Link>;
      })}
    </div>
    {!reports.length && <p className="mt-5 text-sm text-slate-600">Your workspace role has no reports assigned. Ask your HR administrator for access.</p>}
  </section>;
}
