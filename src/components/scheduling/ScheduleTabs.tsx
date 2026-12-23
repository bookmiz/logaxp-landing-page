"use client";

import { SectionNav } from "@/logaxp/components/ui/SectionNav";
import { CalendarDays, Clock, LayoutTemplate, Users, CalendarCheck, UserRound, CalendarRange } from "lucide-react";

export function ScheduleTabs() {
  return <SectionNav label="Schedule" items={[
    {href:"/portal/schedule", label:"Overview", icon:CalendarDays},
    {href:"/portal/schedule/shifts", label:"Shifts", icon:Clock},
    {href:"/portal/schedule/templates", label:"Templates", icon:LayoutTemplate},
    {href:"/portal/schedule/assignments", label:"Assignments", icon:Users},
    {href:"/portal/schedule/availability", label:"Availability", icon:CalendarCheck},
    {href:"/portal/schedule/me", label:"My schedule", icon:UserRound},
    {href:"/portal/schedule/availability/me", label:"My availability", icon:CalendarRange},
  ]}/>;
}
