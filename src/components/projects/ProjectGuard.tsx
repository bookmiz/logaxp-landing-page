"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

import { ProjectShell } from "./ProjectShell";
import { ProjectRequiredState } from "./ProjectRequiredState";

export function ProjectGuard({
  projectId,
  children,
}: {
  projectId?: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (!projectId) {
    const titles:Record<string,string> = {boards:"Boards",backlog:"Backlog",sprints:"Sprints"};
    return (
      <ProjectShell title={titles[pathname.split("/")[2]] ?? "Work items"}>
        <ProjectRequiredState
          targetPath={pathname || "/portal/projects"}
          targetLabel="Open project"
        />
      </ProjectShell>
    );
  }

  return <>{children}</>;
}
