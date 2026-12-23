"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import * as Dialog from "@radix-ui/react-dialog";
import {
  Network, ClipboardCheck, IdCard, CalendarCheck, ListChecks, FolderKanban, KeyRound, Building2,
  BadgeDollarSign,
  BarChart3,
  CalendarDays,
  ChevronDown,
  Timer, CalendarRange, ListTodo, KanbanSquare, GitBranch, Receipt, Layers, BriefcaseBusiness, Settings2,
  CalendarClock, ChartNoAxesCombined, LayoutTemplate, ContactRound, Fingerprint, ChartPie,
  X,
  Clock3,
  FileText,
  FlaskConical,
  Globe2,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  UserCog,
  UserPlus,
  Users,
} from "lucide-react";
import { PORTAL_NAV_CONFIG, type PortalNavConfig, type PortalChildNavConfig, type PortalNavIconKey } from "@/logaxp/config/portal";
import { useAuth } from "@/logaxp/hooks/useAuth";
import { isWorkspaceSiteAdmin, getMembershipLabel, hasAnyCapability, hasAnyRole } from "@/logaxp/lib/auth/portalAuthz";
import type { AuthMembership } from "@/logaxp/lib/auth/auth.types";
import { useAuthStore } from "@/logaxp/stores/useAuthStore";

type NavbarProps = {
  setActiveLink: (link: string) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
};

type VisibleChild = PortalChildNavConfig;
type VisibleNavItem = Omit<PortalNavConfig, "children"> & {
  children: VisibleChild[];
};

type IconComponent = typeof Users;

const KNOWN_PORTAL_ROUTES = new Set([
  "/portal",
  "/portal/analytics",
  "/portal/api-keys",
  "/portal/backlog",
  "/portal/billings",
  "/portal/boards",
  "/portal/create-user",
  "/portal/domains",
  "/portal/employees",
  "/portal/employees/new",
  "/portal/employees/table",
  "/portal/leave",
  "/portal/leave/calendar",
  "/portal/leave/me",
  "/portal/leave/pending",
  "/portal/manager",
  "/portal/manager/leave-requests",
  "/portal/manager/my-team",
  "/portal/manager/time-clocks",
  "/portal/manager/timesheets",
  "/portal/members",
  "/portal/onboarding",
  "/portal/onboarding/instances",
  "/portal/onboarding/templates",
  "/portal/org-structure",
  "/portal/org-structure/cost-centers",
  "/portal/org-structure/locations",
  "/portal/org-structure/org-units",
  "/portal/org-structure/org-units/tree",
  "/portal/org-structure/positions",
  "/portal/projects",
  "/portal/rbac",
  "/portal/reports",
  "/portal/schedule",
  "/portal/schedule/assignments",
  "/portal/schedule/availability",
  "/portal/schedule/availability/me",
  "/portal/schedule/me",
  "/portal/schedule/shifts",
  "/portal/schedule/templates",
  "/portal/settings",
  "/portal/settings/security/change-password",
  "/portal/settings/team",
  "/portal/sprints",
  "/portal/templates",
  "/portal/testing",
  "/portal/testing/cases",
  "/portal/testing/docs",
  "/portal/testing/plans",
  "/portal/testing/runs",
  "/portal/testing/suites",
  "/portal/time-attendance",
  "/portal/time-attendance/clocks",
  "/portal/time-attendance/entries",
  "/portal/time-attendance/timers",
  "/portal/time/payroll",
  "/portal/time/payroll/approvals",
  "/portal/time/payroll/overtime",
  "/portal/time/payroll/pay-periods",
  "/portal/time/payroll/run",
  "/portal/time/payroll/settings",
  "/portal/time/payroll/timesheets",
  "/portal/usersList",
  "/portal/work",
  "/portal/work-items",
  "/portal/workflows",
]);

const ICONS: Record<PortalNavIconKey, IconComponent> = {
  Dashboard: LayoutDashboard,
  Employees: Users,
  Time: Clock3,
  Leave: CalendarDays,
  Settings,
  Users,
  UserCog,
  UserPlus,
  Calendar: CalendarDays,
  Clock: Clock3,
  Dollar: BadgeDollarSign,
  FileText,
  TrendingUp: BarChart3,
  Shield: ShieldCheck,
  Globe: Globe2,
  Flask: FlaskConical,
  DollarSign: BadgeDollarSign,
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function routeExists(path: string) {
  return KNOWN_PORTAL_ROUTES.has(path);
}

function isActivePath(pathname: string, path: string) {
  if (path === "/portal") return pathname === "/portal";
  return pathname === path || pathname.startsWith(`${path}/`);
}

function canSeeNavItem(item: PortalNavConfig | PortalChildNavConfig, membership: AuthMembership | null) {
  if (!membership) return false;
  if (item.path === "/portal/employees/new" && !membership.isOwner && !membership.permissions.some(p => p === "employee.create" || p === "employee.write")) return false;
  if (item.path === "/portal/members" && !membership.permissions.includes("tenant.members.read")) return false;
  if (item.ownerOnly && !membership.isOwner) return false;
  if (!hasAnyRole(membership, item.requiredAnyRoles)) return false;
  return hasAnyCapability(membership, item.requiredAnyCapabilities);
}

function buildVisibleNav(membership: AuthMembership | null): VisibleNavItem[] {
  return PORTAL_NAV_CONFIG.map((item) => {
    const children = (item.children ?? []).filter((child) => canSeeNavItem(child, membership) && routeExists(child.path));
    return { ...item, children };
  }).filter((item) => {
    const itemVisible = canSeeNavItem(item, membership) && routeExists(item.path);
    return itemVisible || item.children.length > 0;
  });
}

// Resolve once across all visible destinations. A section can share its overview URL.
function currentDestination(pathname: string, items: VisibleNavItem[]) {
  return items.flatMap(group =>
    (group.children.length ? group.children : [group]).map(page => ({ group, page }))
  ).filter(({page}) => isActivePath(pathname, page.path))
   .sort((a,b) => b.page.path.length - a.page.path.length)[0];
}

const sectionIcons: Record<string, IconComponent> = {
  Dashboard: LayoutDashboard, People: Users, "Time & Leave": CalendarClock,
  Scheduling: CalendarDays, Payroll: BadgeDollarSign, Work: BriefcaseBusiness,
  Manager: UserCog, Admin: Settings2,
};

function TopNavButton({
  item,
  active,
  collapsed,
  open,
  onClick,
}: {
  item: VisibleNavItem;
  active: boolean;
  collapsed?: boolean;
  open: boolean;
  onClick: () => void;
}) {
  const hasChildren = item.children.length > 0;
  const Icon = sectionIcons[item.name] ?? ICONS[item.iconKey ?? "FileText"];

  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        "portal-nav-parent group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9bd80f]/35",
        active ? "is-active" : "hover:bg-lime-50"
      )}
      aria-label={item.name}
      aria-current={active ? "page" : undefined}
      aria-expanded={hasChildren ? !collapsed && open : undefined}
      title={collapsed ? item.name : undefined}
    >
      <span
        className={cx(
          "portal-nav-icon grid h-5 w-5 shrink-0 place-items-center",
          active ? "text-[#25422f]" : "text-[#53715e]"
        )}
      >
        <Icon size={18} strokeWidth={1.85} aria-hidden/>
      </span>

      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 text-[13px] font-medium">{item.name}</span>
          {hasChildren && <ChevronDown size={15} className={cx("shrink-0 transition-transform", open && "rotate-180")} aria-hidden/>}
        </>
      )}
    </button>
  );
}

const childIcons: Record<string,IconComponent> = {
  "/portal":LayoutDashboard, "/portal/analytics":ChartNoAxesCombined, "/portal/reports":ChartPie,
  "/portal/time-attendance":Timer, "/portal/schedule":CalendarRange, "/portal/schedule/templates":LayoutTemplate,
  "/portal/schedule/shifts":Clock3, "/portal/schedule/me":ContactRound, "/portal/time/payroll":Receipt,
  "/portal/boards":KanbanSquare, "/portal/workflows":GitBranch, "/portal/work-items":ListTodo,
  "/portal/backlog":Layers, "/portal/settings/security/change-password":Fingerprint,
  "/portal/employees":IdCard, "/portal/members":UserCog, "/portal/org-structure":Network,
  "/portal/onboarding":ClipboardCheck, "/portal/schedule/availability":CalendarCheck,
  "/portal/time/payroll/approvals":ListChecks, "/portal/projects":FolderKanban,
  "/portal/api-keys":KeyRound, "/portal/domains":Globe2, "/portal/settings":Building2
};

function ChildNavButton({
  child,
  active,
  onClick,
}: {
  child: VisibleChild;
  active: boolean;
  onClick: () => void;
}) {
  const Icon=childIcons[child.path] ?? (child.iconKey ? ICONS[child.iconKey] : FileText);
  return (
    <button
      type="button"
      aria-current={active?"page":undefined}
      onClick={onClick}
      className={cx(
        "portal-nav-child group flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition",
        active ? "is-active" : "hover:bg-lime-50"
      )}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden/>
      <span className="min-w-0 flex-1 truncate text-[12px] font-normal">{child.name}</span>
    </button>
  );
}

function SidebarShell({ children, collapsed }: { children: React.ReactNode; collapsed?: boolean }) {
 return <div className={"portal-sidebar " + (collapsed ? "is-collapsed" : "")}>{children}</div>;
}

export default function Navbar({
  setActiveLink,
  collapsed = false,
  onToggleCollapse,
  mobileOpen,
  onMobileClose,
}: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const tenantName = useAuthStore(state => state.tenant?.name);
  const user = useAuthStore((state) => state.user);
  const membership = useAuthStore((state) => state.membership);
  const { logout: signOut } = useAuth();
  const [expanded, setExpanded] = useState<string | null | undefined>(undefined);


  // Mirror the API PermissionGuard only for navigation in an active workspace.
  // Never add grants to the actual membership or expose staff provisioning.
  const siteAccess = useAuthStore(isWorkspaceSiteAdmin);
  const navigationMembership = useMemo(() => {
    if (!siteAccess || !membership) return membership;
    return {...membership, capabilities: [...membership.capabilities,
      "portal.dashboard", "portal.people", "portal.org_structure", "portal.onboarding",
      "portal.time", "portal.leave", "portal.schedule", "portal.payroll",
      "portal.work", "portal.manager", "portal.manager.team", "portal.manager.leave",
      "portal.manager.timesheets", "portal.manager.attendance"]};
  }, [membership, siteAccess]);
  const items = useMemo(() => buildVisibleNav(navigationMembership), [navigationMembership]);

  const current = currentDestination(pathname, items);
  const label = current?.page.name === "Overview" && current.group.name !== "Dashboard"
    ? current.group.name : current?.page.name ?? "Workspace";
  const openGroup = expanded === undefined ? current?.group.name : expanded;

  useEffect(() => {
    if (mobileOpen === undefined) setActiveLink(label);
  }, [label, mobileOpen, setActiveLink]);

  // Follow route changes, but never undo an explicit close on the current page.
  useEffect(() => { setExpanded(undefined); }, [pathname, mobileOpen, tenantName]);

  function visit(path: string) {
    if (path !== pathname) router.push(path);
    onMobileClose?.();
  }

  function toggleGroup(item: VisibleNavItem) {
    if (!item.children.length) return visit(item.path);
    if (collapsed) onToggleCollapse?.();
    setExpanded(!collapsed && openGroup === item.name ? null : item.name);
  }

  const logout = () => {
    void signOut().catch(() => undefined);
    onMobileClose?.();
    router.replace("/admin/login");
  };

  const displayName = user?.email?.split("@")[0] || "Admin";
  const initials =
    displayName
      .split(/[.\s_-]+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "LX";

  const memberLabel = getMembershipLabel(membership);

  const SidebarContent = (
    <SidebarShell collapsed={collapsed}>
      <div className={cx("portal-sidebar-brand", collapsed && "is-collapsed")}>
        <div className={cx("flex items-center gap-2", collapsed && "flex-col")}>
          <span role="img" aria-label="LogaXP" className="portal-brand-avatar"/>

          {!collapsed && (
            <div className="min-w-0">
              <div title={tenantName} className="truncate text-sm font-semibold leading-tight text-slate-900">{tenantName}</div>
              <div className="truncate text-[11px] font-medium leading-tight text-slate-500">HR workspace</div>
            </div>
          )}


        </div>

        <div className="mt-4 h-px w-full bg-slate-100" />
      </div>

      <nav aria-label="Workspace" className="portal-nav-scroll min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        <div className="space-y-1.5">
          {items.map((item) => {
            const groupOpen = !collapsed && openGroup === item.name && item.children.length > 0;
            const groupActive = current?.group === item && !groupOpen;

            return (
              <div key={item.name}>
                <TopNavButton
                  item={item}
                  active={groupActive}
                  collapsed={collapsed}
                  open={groupOpen}
                  onClick={() => toggleGroup(item)}
                />

                {groupOpen && (
                  <div className="portal-nav-children">
                    {item.children.map(child => (
                      <ChildNavButton
                        key={child.path}
                        child={child}
                        active={current?.page === child}
                        onClick={() => visit(child.path)}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      <div className={cx("portal-sidebar-account", collapsed && "is-collapsed")}>
        <div className={cx("flex items-center gap-2", collapsed && "flex-col")}>
          <div className="portal-user-avatar">
            {initials}
          </div>

          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold text-slate-900">{displayName}</div>
              <div className="truncate text-[11px] text-slate-500">{memberLabel}</div>
            </div>
          )}

          <button
            type="button"
            onClick={logout}
            className="grid h-8 w-8 place-items-center rounded-md text-slate-600 hover:bg-lime-100"
            aria-label="Logout"
            title="Logout"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </SidebarShell>
  );

  if (mobileOpen === undefined) {
    return <aside className="h-full">{SidebarContent}</aside>;
  }

 return <Dialog.Root open={mobileOpen} onOpenChange={open => {if(!open) onMobileClose?.();}}><Dialog.Portal><Dialog.Overlay className="portal-drawer-overlay"/><Dialog.Content className="portal-mobile-drawer" aria-describedby={undefined} onCloseAutoFocus={event=>{event.preventDefault();document.getElementById("portal-menu-trigger")?.focus();}}><Dialog.Title className="sr-only">Workspace navigation</Dialog.Title><Dialog.Close className="portal-drawer-close" aria-label="Close sidebar"><X size={19}/></Dialog.Close>{SidebarContent}</Dialog.Content></Dialog.Portal></Dialog.Root>;
}
