"use client";

import { usePathname } from "next/navigation";
import { CalendarDays, CalendarRange, Clock, Files, ListChecks, Settings, Sheet, Timer, UserRound, LayoutGrid, FileOutput, ClipboardCheck } from "lucide-react";
import { ScheduleTabs } from "../scheduling/ScheduleTabs";
import { SectionNav } from "@/logaxp/components/ui/SectionNav";
import { useAuthStore } from "@/logaxp/stores/useAuthStore";

export function TimeTabs() {
  const path=usePathname();
  const permissions=useAuthStore(s=>s.membership?.permissions);
  if(path.startsWith("/portal/schedule")) return <ScheduleTabs/>;
  if(path.startsWith("/portal/leave")) {
    const approve=permissions?.some(p=>p==="leave.approve" || p==="leave.admin");
    return <SectionNav label="Leave" items={[
      {href:"/portal/leave",label:"Requests",icon:Files},
      {href:"/portal/leave/calendar",label:"Calendar",icon:CalendarDays},
      {href:"/portal/leave/me",label:"My leave",icon:UserRound},
      ...(approve?[{href:"/portal/leave/pending",label:"Pending approval",icon:ClipboardCheck}]:[])
    ]}/>;
  }
  if(path.startsWith("/portal/time/payroll")) return <SectionNav label="Payroll" items={[
    {href:"/portal/time/payroll",label:"Overview",icon:LayoutGrid},
    {href:"/portal/time/payroll/pay-periods",label:"Pay periods",icon:CalendarRange},
    {href:"/portal/time/payroll/timesheets",label:"Timesheets",icon:Sheet},
    {href:"/portal/time/payroll/approvals",label:"Approvals",icon:ListChecks},
    {href:"/portal/time/payroll/overtime",label:"Overtime",icon:Timer},
    {href:"/portal/time/payroll/run",label:"Payroll runs",icon:FileOutput},
    {href:"/portal/time/payroll/settings",label:"Settings",icon:Settings}
  ]}/>;
  return <SectionNav label="Attendance" items={[
    {href:"/portal/time-attendance",label:"Overview",icon:LayoutGrid},
    {href:"/portal/time-attendance/entries",label:"Time entries",icon:Files},
    {href:"/portal/time-attendance/clocks",label:"Time clocks",icon:Clock},
    {href:"/portal/time-attendance/timers",label:"Timers",icon:Timer}
  ]}/>;
}
