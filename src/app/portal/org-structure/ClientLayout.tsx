// src/app/portal/org-structure/ClientLayout.tsx
"use client";

import * as React from "react";
import { OrganizationShell } from "@/logaxp/components/orgStructure/orgUnits/OrganizationShell";
import { OrgStructureNav } from "@/logaxp/components/orgStructure/OrgStructureNav";

export function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <OrganizationShell
      title="Organization Structure"
      subtitle="Manage teams, reporting lines, locations and cost centers."
      pill="Organization"
    >
      {/* Sticky Navigation */}
      <div className="portal-module-tabs sticky top-0 z-20">
        <div className="py-1">
          <OrgStructureNav />
        </div>
      </div>

      {/* Page content (sub-pages) */}
      <div className="mt-3 animate-fade-in-up">{children}</div>
    </OrganizationShell>
  );
}