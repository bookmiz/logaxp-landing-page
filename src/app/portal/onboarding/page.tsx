"use client";

import Link from "next/link";
import * as React from "react";
import { FileText, TrendingUp, Building2, Shield, ArrowRight } from "lucide-react";

import { useAuthStore } from "@/logaxp/stores/useAuthStore";
import { EmptyState } from "@/logaxp/components/ui/empty-state";
import { OnboardingShell } from "@/logaxp/components/onboarding/OnboardingShell";



export default function OnboardingHomePage() {
  const membership = useAuthStore((s) => s.membership);

  const perms = membership?.permissions ?? [];
  const isOwner = membership?.isOwner;

  const canReadTemplates =
    isOwner || perms.includes("onboarding.templates.read") || perms.includes("onboarding.templates.write");

  const canReadInstances =
    isOwner || perms.includes("onboarding.instances.read") || perms.includes("onboarding.instances.write");

  if (!membership) {
    return (
      <div className="p-6">
        <EmptyState
          title="No tenant session"
          description="Select a tenant to access onboarding."
          icon={<Building2 className="h-8 w-8" />}
        />
      </div>
    );
  }

  if (!canReadTemplates && !canReadInstances) {
    return (
      <div className="p-6">
        <EmptyState
          title="No access"
          description="You don’t have onboarding permissions in this workspace."
          icon={<Shield className="h-8 w-8" />}
        />
      </div>
    );
  }

  return (
    <OnboardingShell
      title="Onboarding"
      subtitle="Set up a new hire’s first days and track the tasks that still need attention."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        {canReadInstances && <Link className="portal-task" href="/portal/onboarding/instances">
          <TrendingUp aria-hidden/><h2>New hires</h2>
          <p>Start a checklist for an employee or continue one in progress.</p>
          <strong>Track onboarding <ArrowRight size={16}/></strong>
        </Link>}
        {canReadTemplates && <Link className="portal-task" href="/portal/onboarding/templates">
          <FileText aria-hidden/><h2>Templates</h2>
          <p>Define reusable tasks for each role, from paperwork to introductions.</p>
          <strong>Manage templates <ArrowRight size={16}/></strong>
        </Link>}
      </div>
    </OnboardingShell>
  );
}
