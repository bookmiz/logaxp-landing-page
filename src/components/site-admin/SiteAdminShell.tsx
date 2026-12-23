"use client";

import React, { useState } from "react";
import SiteAdminHeader from "./SiteAdminHeader";
import SiteAdminSidebar from "./SiteAdminSidebar";
import "./admin-console.css";

type SiteAdminShellProps = {
  activeLink: string;
  setActiveLink: (value: string) => void;
  children: React.ReactNode;
};

export default function SiteAdminShell({
  activeLink,
  setActiveLink,
  children,
}: SiteAdminShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  React.useEffect(() => {
    try { setCollapsed(localStorage.getItem("admin-rail") === "compact") } catch {}
    const desktop = window.matchMedia("(min-width: 768px)")
    const close = () => { if (desktop.matches) setMobileOpen(false) }
    desktop.addEventListener("change",close)
    return () => desktop.removeEventListener("change",close)
  }, [])

  return (
    <div className="admin-console">
      {/* IMPORTANT: items-stretch ensures sidebar stretches with main content */}
      <div className="flex min-h-dvh items-stretch">
        {/* Desktop sidebar */}
        <div className="hidden md:block shrink-0 self-stretch">
          {/* ✅ Remove h-screen so it can grow with content height */}
          <SiteAdminSidebar
            activeLink={activeLink}
            setActiveLink={setActiveLink}
            collapsed={collapsed}
            onToggleCollapse={() => { setCollapsed(!collapsed); try { localStorage.setItem("admin-rail",collapsed?"full":"compact") } catch {} }}
          />
        </div>

        {/* Mobile sidebar drawer */}
        <div className="md:hidden">
          <SiteAdminSidebar
            activeLink={activeLink}
            setActiveLink={setActiveLink}
            mobileOpen={mobileOpen}
            onMobileClose={() => setMobileOpen(false)}
            onNavigate={() => setMobileOpen(false)}
          />
        </div>

        {/* Main */}
        <div className="flex-1 min-w-0 flex flex-col">
          <SiteAdminHeader onOpenSidebar={() => setMobileOpen(true)} />

          <main id="admin-content" className="admin-content">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
