"use client";

import * as React from "react";
import { Search, Plus, RefreshCcw } from "lucide-react";
import { Input } from "@/logaxp/components/ui/input";
import { Button } from "@/logaxp/components/ui/button";

export type TenantStatusFilter = "ALL" | "ACTIVE" | "SUSPENDED" | "DELETED";

export function TenantFiltersBar({
  tenants,
  search,
  onSearchChange,
  status,
  onStatusChange,
  pageSize,
  onPageSizeChange,
  onRefresh,
  onCreate,
  loading,
}: {
  tenants: {status:string}[];
  search: string;
  onSearchChange: (value: string) => void;
  status: TenantStatusFilter;
  onStatusChange: (value: TenantStatusFilter) => void;
  pageSize: number;
  onPageSizeChange: (value: number) => void;
  onRefresh: () => void;
  onCreate: () => void;
  loading?: boolean;
}) {
  return <div className="sa-directory-tools">
    <div className="sa-options" role="group" aria-label="Organization status">
      {(["ALL","ACTIVE","SUSPENDED","DELETED"] as const).map(key=>
        <button key={key} aria-pressed={status===key} onClick={()=>onStatusChange(key)}>
          {key[0]+key.slice(1).toLowerCase()} <b>{key==="ALL"?tenants.length:tenants.filter(t=>t.status===key).length}</b>
        </button>)}
    </div>
    <div className="sa-line">
      <div className="sa-search"><Input aria-label="Search tenants" value={search} onChange={e=>onSearchChange(e.target.value)} placeholder="Search tenants" leftIcon={<Search size={15}/>}/></div>
      <select aria-label="Rows per page" value={pageSize} onChange={e=>onPageSizeChange(Number(e.target.value))}>
        {[10,20,50,100].map(n=><option key={n} value={n}>{n} / page</option>)}
      </select>
      <Button variant="outline" aria-label="Refresh tenants" onClick={onRefresh} loading={loading}><RefreshCcw size={15}/></Button>
      <Button onClick={onCreate}><Plus size={16}/>New tenant</Button>
    </div>
  </div>;
}
