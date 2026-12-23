"use client";
import React, { useState } from "react";
import { usePathname } from "next/navigation";
import Header from "./Header";
import Navbar from "./Navbar";
import "./portal-console.css";
type PortalShellProps = {children?: React.ReactNode; theme: "light" | "dark"; toggleTheme: () => void; activeLink: string; setActiveLink: (link: string) => void;};
export default function PortalShell({children,activeLink,setActiveLink}:PortalShellProps) {
 const path = usePathname();
 const area = path.split("/")[2] || "overview";
 const [sidebarOpen,setSidebarOpen]=useState(false);
 const [sidebarCollapsed,setSidebarCollapsed]=useState(false);
 React.useEffect(()=>{
   try {setSidebarCollapsed(localStorage.getItem("logaxp:collapsed")==="yes");} catch { /* Private browsing */ }
 },[]);
 React.useEffect(()=>{setSidebarOpen(false)},[path]);
 React.useEffect(()=>{
   const desktop = matchMedia("(min-width: 768px)");
   const closeDrawer = () => { if (desktop.matches) setSidebarOpen(false); };
   desktop.addEventListener("change",closeDrawer);
   return () => desktop.removeEventListener("change",closeDrawer);
 },[]);
 function toggleSidebar(){
   setSidebarCollapsed(!sidebarCollapsed);
   try {localStorage.setItem("logaxp:collapsed",sidebarCollapsed?"no":"yes");} catch { /* Session only */ }
 }
 return <div className="portal-console">
 <a className="portal-skip-link" href="#workspace-content">Skip to content</a>
 <div id="workspace-sidebar" className="hidden h-full shrink-0 md:block"><Navbar setActiveLink={setActiveLink} collapsed={sidebarCollapsed} onToggleCollapse={toggleSidebar}/></div>
 <div className="flex min-w-0 flex-1 flex-col"><Header collapsed={sidebarCollapsed} onToggleSidebar={toggleSidebar} title={activeLink || "Dashboard"} sidebarOpen={sidebarOpen} onOpenSidebar={()=>setSidebarOpen(true)}/><main data-area={area} id="workspace-content" className="portal-content">{children}</main></div>
 <Navbar mobileOpen={sidebarOpen} onMobileClose={()=>setSidebarOpen(false)} setActiveLink={setActiveLink} collapsed={false}/>
 </div>;
}
