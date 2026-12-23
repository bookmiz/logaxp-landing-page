"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/logaxp/stores/useAuthStore";
import { useAuth } from "@/logaxp/hooks/useAuth";
import Access from "@/logaxp/app/admin/Access";
import s from "@/logaxp/app/admin/access.module.css";

export default function NoWorkspaceState() {
  const router = useRouter();
  const { logout, loading } = useAuth();
  const user = useAuthStore(state => state.user);
  const [code, setCode] = useState("");
  return (
    <Access signup>
      <h1>Join an HR workspace</h1>
      <p>{user?.email ? user.email + " has no active workspace. " : ""}Ask your HR administrator for an invitation, then open the email link or enter the invitation code here.</p>
      <form onSubmit={event => {
        event.preventDefault();
        if (code.trim()) router.push("/admin/invitations/accept?token=" + encodeURIComponent(code.trim()));
      }}>
        <label className={s.row} htmlFor="invitation">Invitation code</label>
        <input required id="invitation" autoComplete="off" value={code} onChange={event => setCode(event.target.value)}/>
        <div className={s.actions}>
          <button className={s.primary} disabled={!code.trim()}>Continue</button>
        </div>
      </form>
      <p className={s.note}>Starting an organization? <Link href={user ? "/contact" : "/admin/signup"}>{user ? "Contact us to use your existing account" : "Create an HR workspace"}</Link></p>
      {user && <button className="mt-6 w-full text-sm font-semibold" disabled={loading}
        onClick={async () => { await logout(); router.replace("/admin/login"); }}>Sign out</button>}
    </Access>
  );
}
