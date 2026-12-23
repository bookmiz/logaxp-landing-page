"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, MailPlus, RefreshCw, Search, UserPlus, Upload } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/logaxp/components/ui/dialog";
import { useAuthStore } from "@/logaxp/stores/useAuthStore";
import { api } from "@/logaxp/lib/api/apiClient";
import { unwrapApi } from "@/logaxp/lib/api/unwrap";
import { tenantService as service } from "@/logaxp/lib/tenants/tenantService";
import type { Membership, TenantInvitation } from "@/logaxp/lib/tenants/tenant.types";
import type { AuthMembership, AuthTenant } from "@/logaxp/lib/auth/auth.types";
import s from "./members.module.css";

type Invitation = TenantInvitation & {effectiveStatus?:string; expiresAt?:string; canResend?:boolean; canRevoke?:boolean};
type Row = Membership | Invitation;
type Page = {items:Row[];meta:{total:number;totalPages:number}};
type Task = "Invite member" | "Add existing user" | "Import staff" | "Suspend" | "Activate" | "Remove" | "Revoke" | "Resend";
const date = (value?:string|null) => value ? new Date(value).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"}) : "—";

export default function MembersPage() {
  const {tenant,membership}=useAuthStore();
  if (!tenant || !membership || membership.tenantId!==tenant.id) return null;
  if (!membership.permissions.includes("tenant.members.read")) return <p>Ask your workspace owner for access to the member directory.</p>;
  return <Directory key={tenant.id+membership.id} tenant={tenant} membership={membership}/>;
}

function Directory({tenant,membership}:{tenant:AuthTenant;membership:AuthMembership}) {
  const has=(key:string)=>membership.permissions.includes(key);
  const invite=has("tenant.invitations.invite"), manage=has("tenant.members.write");
  const [invites,setInvites]=useState(false);
  const [search,setSearch]=useState("");
  const [q,setQ]=useState("");
  const [status,setStatus]=useState("");
  const [sort,setSort]=useState("createdAt");
  const [page,setPage]=useState(1);
  const [limit,setLimit]=useState(10);
  const [task,setTask]=useState<{action:Task;id?:string;email?:string}|null>(null);
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const cache=useQueryClient();
  const prefix=["staff-directory",tenant.id,membership.id];
  useEffect(()=>{
    const timer=setTimeout(()=>{setQ(search.trim());setPage(1)},300);
    return ()=>clearTimeout(timer);
  },[search]);
  const list=useQuery({
    queryKey:[...prefix,invites,q,status,page,limit,sort],
    queryFn:async({signal})=>{
      const res=await api.get("/tenants/"+tenant.id+(invites?"/invitations":"/memberships"),{
        signal,params:{q:q||undefined,status:status||undefined,page,pageSize:limit,sortBy:sort,sortOrder:sort==="email"?"asc":"desc"}
      });
      const result=unwrapApi<Page>(res.data);
      if(!result?.meta || !Array.isArray(result.items)) throw new Error("Invalid directory response");
      return result;
    },
    retry:false,
  });
  const pages=list.data?.meta.totalPages ?? 1;
  useEffect(()=>{if(list.data && page>pages)setPage(pages)},[list.data,page,pages]);
  const creating=Boolean(task && !task.id);
  const roles=useQuery({
    queryKey:["directory-roles",tenant.id,membership.id],
    enabled:creating && has("tenant.roles.read"),
    queryFn:async()=>await service.listRoles(tenant.id),
  });
  function open(action:Task,id?:string,email?:string){
    setNotice("");setError("");setTask({action,id,email});
  }
  function changeTab(next:boolean){
    setPage(1);setSearch("");setQ("");setStatus("");setInvites(next);setNotice("");
  }
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!task || busy)return;
    const form=new FormData(event.currentTarget);
    const email=String(form.get("email")||"").trim();
    const title=String(form.get("title")||"").trim()||undefined;
    const employeeId=String(form.get("employee")||"").trim();
    const roleIds=form.getAll("roles").map(String);
    const id=task.id;
    setBusy(true);setError("");
    try{
      let message="";
      if(!id && task.action==="Invite member" && invite){
        await service.inviteMember(tenant.id,{email,title,roleIds,payload:employeeId?{employeeId}:{}});
        message="Invitation requested for "+email+".";
        if(has("tenant.invitations.read"))changeTab(true);
      }else if(!id && task.action==="Add existing user" && manage){
        await service.createMember(tenant.id,{email,title,roleIds});
        changeTab(false);message="Member added.";
      }else if(!id && task.action==="Import staff" && manage){
        const file=form.get("file");
        if(!(file instanceof File)||!file.size)throw new Error();
        const result=await service.uploadMembers(tenant.id,{file,defaultRoleIds:roleIds,sendInvites:false});
        message="Import complete. Added "+(result.createdCount??0)+", skipped "+(result.skippedCount??0)+", failed "+(result.failedCount??0)+".";
        changeTab(false);
      }else if(id && task.action==="Revoke" && has("tenant.invitations.write")){
        await service.revokeInvitation(tenant.id,id);message="Invitation revoked.";
      }else if(id && task.action==="Resend" && invite){
        await service.resendInvitation(tenant.id,id);message="Invitation requested again.";
      }else if(id && manage && id!==membership.id){
        if(task.action==="Activate")await service.activateMembership(tenant.id,id);
        else if(task.action==="Suspend")await service.suspendMembership(tenant.id,id);
        else if(task.action==="Remove")await service.removeMembership(tenant.id,id);
        else throw new Error();
        message="Membership updated.";
      }else throw new Error();
      setTask(null);setNotice(message);
      void cache.invalidateQueries({queryKey:prefix});
    }catch{setError("We couldn’t complete this action. Check the details and your workspace permissions, then try again.")}
    finally{setBusy(false)}
  }
  return <section className={s.directory}>
    <div className={s.hero}>
      <div><p className="portal-kicker">{tenant.name}</p><h1>Team <em>members</em></h1>
      <p>Manage who can sign in to this workspace.</p></div>
      <div className={s.actions}>
        {manage && <><button onClick={()=>open("Import staff")}><Upload size={16}/>Import</button>
        <button onClick={()=>open("Add existing user")}><UserPlus size={16}/>Add existing user</button></>}
        {invite && <button className={s.primary} onClick={()=>open("Invite member")}><MailPlus size={16}/>Invite member</button>}
      </div>
    </div>
    {notice && <p role="status" className={s.notice}>{notice}</p>}
    <div className={s.surface}>
      <div className={s.tabs}>
        <button aria-pressed={!invites} onClick={()=>changeTab(false)}>Members</button>
        {has("tenant.invitations.read") && <button aria-pressed={invites} onClick={()=>changeTab(true)}>Invitations</button>}
        <button className={s.refresh} aria-label="Refresh list" disabled={list.isFetching} onClick={()=>void list.refetch()}><RefreshCw size={16}/></button>
      </div>
      <div className={s.filters}>
        <label><Search size={17}/><input type="search" aria-label="Search directory" placeholder={invites?"Search by email":"Search email or job title"} value={search} onChange={e=>setSearch(e.target.value)}/></label>
        <select aria-label="Status" value={status} onChange={e=>{setPage(1);setStatus(e.target.value)}}>
          <option value="">All statuses</option>
          {(invites?["Pending","Accepted","Expired","Revoked"]:["Active","Invited","Suspended","Removed"]).map(v=><option key={v} value={v.toUpperCase()}>{v}</option>)}
        </select>
        <select aria-label="Sort by" value={sort} onChange={e=>{setPage(1);setSort(e.target.value)}}>
          <option value="createdAt">Newest first</option><option value="email">Email A–Z</option>
        </select>
      </div>
      {list.isError ? <p className={s.empty} role="alert">Couldn’t load the directory. <button onClick={()=>void list.refetch()}>Try again</button></p> :
       list.isPending ? <p role="status" className={s.empty}>Loading directory…</p> :
       !list.data.items.length ? <div className={s.empty}>{q||status?<button onClick={()=>changeTab(invites)}>No matches. Clear filters</button>:invites?"No invitations yet.":"No members yet."}</div> :
       <table className={s.table} aria-label={invites?"Invitations":"Members"}><thead><tr>
        <th>{invites?"Recipient":"Member"}</th><th>Status</th><th>{invites?"Sent":"Roles"}</th><th>{invites?"Expires":"Joined"}</th><th>Actions</th>
       </tr></thead><tbody>
        {list.data.items.map(row=>{
          const isMember="isOwner" in row;
          const email=isMember?row.user?.email:row.email;
          const state=isMember?row.status:row.effectiveStatus||row.status;
          const editable=isMember && manage && !row.isOwner && row.id!==membership.id && state!=="REMOVED";
          return <tr key={row.id}>
            <td><div className={s.identity}><span>{email?.slice(0,1).toUpperCase()||"?"}</span>
              <div><b>{email||"Account unavailable"}</b>{isMember && <small>{row.isOwner?"Workspace owner":row.title}{row.id===membership.id?" (you)":""}</small>}</div>
            </div></td>
            <td data-label="Status"><span className={s.badge} data-state={state}>{state.toLowerCase()}</span></td>
            <td data-label={isMember?"Roles":"Sent"}>{isMember?row.roles?.map(r=>r.role?.name||r.role?.key).filter(Boolean).join(", ")||(row.isOwner?"Owner":"No role"):date(row.createdAt)}</td>
            <td data-label={isMember?"Joined":"Expires"}>{date(isMember?row.joinedAt:row.expiresAt||row.tokenExpiresAt)}</td>
            <td><div className={s.rowActions}>
              {editable && <><button onClick={()=>open(state==="ACTIVE"?"Suspend":"Activate",row.id,email)}>{state==="ACTIVE"?"Suspend":"Activate"}</button>
              <button className={s.danger} onClick={()=>open("Remove",row.id,email)}>Remove</button></>}
              {!isMember && invite && row.canResend && <button onClick={()=>open("Resend",row.id,email)}>Resend</button>}
              {!isMember && has("tenant.invitations.write") && row.canRevoke && <button className={s.danger} onClick={()=>open("Revoke",row.id,email)}>Revoke</button>}
            </div></td>
          </tr>
        })}
       </tbody></table>}
       {list.data && <footer className={s.pager}>
        <span aria-live="polite">{list.data.meta.total} {invites?"invitations":"members"}</span>
        <select aria-label="Rows per page" value={limit} onChange={e=>{setPage(1);setLimit(Number(e.target.value))}}>{[10,25,50].map(n=><option key={n} value={n}>{n} rows</option>)}</select>
        <button aria-label="Previous page" disabled={page<=1} onClick={()=>setPage(page-1)}><ArrowLeft size={16}/></button>
        <span>{page} / {pages}</span><button aria-label="Next page" disabled={page>=pages} onClick={()=>setPage(page+1)}><ArrowRight size={16}/></button>
       </footer>}
    </div>
    <Dialog open={Boolean(task)} onOpenChange={v=>{if(!v&&!busy)setTask(null)}}>
      {task && <DialogContent className="max-h-[90dvh] overflow-auto">
        <DialogTitle>{task.action}</DialogTitle>
        <DialogDescription className="mt-2 break-words">{task.email ? task.action+(invites?" the invitation for ":" workspace access for ")+task.email+" in "+tenant.name+"?" : tenant.name}</DialogDescription>
        <form className={s.form} onSubmit={submit}>
          {creating && <>
            {task.action==="Import staff"?<label>Staff file (.csv or .xlsx) · Existing accounts only<input name="file" type="file" accept=".csv,.xlsx" required/></label>:
            <><label>Work email<input name="email" type="email" required/></label>
            <label>Job title (optional)<input name="title"/></label>
            {task.action==="Invite member" && <label>Employee ID (optional)<input name="employee"/></label>}</>}
            {roles.isFetching && <p>Loading roles…</p>}
            {roles.isError && <p role="alert">Roles unavailable. <button type="button" onClick={()=>void roles.refetch()}>Retry</button></p>}
            {Array.isArray(roles.data) && roles.data.length>0 && <fieldset><legend>Roles</legend>
              {roles.data.map(r=><label key={r.id}><input type="checkbox" name="roles" value={r.id}/>{r.name||r.key}</label>)}
            </fieldset>}
          </>}
          {error && <p role="alert">{error}</p>}
          <div className={s.actions}><button type="button" disabled={busy} onClick={()=>setTask(null)}>Cancel</button>
          <button className={["Remove","Suspend","Revoke"].includes(task.action)?s.destructive:s.primary} disabled={busy || (creating && roles.isFetching)}>{busy?"Working…":task.action}</button></div>
        </form>
      </DialogContent>}
    </Dialog>
  </section>;
}
