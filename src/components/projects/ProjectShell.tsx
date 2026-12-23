"use client";

import * as React from "react";
import { SectionNav } from "@/logaxp/components/ui/SectionNav";


import {
  BadgeCheck,
  CalendarClock,
  ClipboardList,
  DollarSign,
  FolderKanban,
  GitBranch,
  KanbanSquare,
  ListTodo,
  LayoutGrid,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";

import { cn } from "@/logaxp/lib/cn";
import { normalizeProjectId, withProjectId } from "@/logaxp/lib/project-management/projectContext";

export type ProjectShellProps = {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  pill?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
  projectId?: string | null;
};

const workNav = [
  { label:"Work", href:"/portal/work", icon:LayoutGrid, preserveProject:true },
  { label: "Projects", href: "/portal/projects", icon: FolderKanban },
  { label: "Work items", href: "/portal/work-items", icon: ListTodo, needsProject: true },
  { label: "Backlog", href: "/portal/backlog", icon: ClipboardList, needsProject: true },
  { label: "Boards", href: "/portal/boards", icon: KanbanSquare, needsProject: true },
  { label: "Sprints", href: "/portal/sprints", icon: CalendarClock, needsProject: true },
  { label: "Testing", href: "/portal/testing", icon: ShieldCheck, needsProject: true },
  { label: "Workflows", href: "/portal/workflows", icon: GitBranch, preserveProject: true },
  { label: "Members", href: "/portal/projects/[projectId]/members", icon: Users, needsProject: true, projectPath: true },
  { label: "Finance", href: "/portal/projects/[projectId]/finance", icon: DollarSign, needsProject: true, projectPath: true },
  { label: "Settings", href: "/portal/projects/[projectId]/settings", icon: Settings, needsProject: true, projectPath: true },
];

function navHref(href: string, projectId: string, needsProject?: boolean, preserveProject?: boolean, projectPath?: boolean) {
  if (!projectId || (!needsProject && !preserveProject)) return href.includes("[projectId]") ? "/portal/projects" : href;
  if (projectPath) return href.replace("[projectId]", encodeURIComponent(projectId));
  return withProjectId(href, projectId);
}

export function ProjectShell({
  title,
  subtitle,
  pill = "Work management",
  actions,
  children,
  className = "",
  headerClassName = "",
  contentClassName = "",
  projectId,
}: ProjectShellProps) {

  const navProjectId = normalizeProjectId(projectId);

  return (
    <div className={cn("min-h-0 text-slate-950 dark:text-slate-50", className)}>
      <div className="w-full">
        <header className={cn("portal-module-heading", headerClassName)}>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                {typeof pill==="string" && <BadgeCheck className="h-4 w-4 text-[#86BF00]" />}
                {pill}
              </div>

              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
                {title}
              </h1>

              {subtitle ? (
                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {subtitle}
                </p>
              ) : null}
            </div>

            {actions ? <div className="flex flex-wrap items-center gap-2 lg:pt-2">{actions}</div> : null}
          </div>


        </header>
        <SectionNav label="Work" items={workNav.filter(item=>!item.projectPath || navProjectId).map(item=>({
          ...item, href:navHref(item.href,navProjectId,item.needsProject,item.preserveProject,item.projectPath)
        }))}/>

        <section className={cn("rounded-xl border border-slate-200 bg-white p-4 md:p-6 dark:border-slate-800 dark:bg-slate-950", contentClassName)}>
          {children}
        </section>
      </div>
    </div>
  );
}
