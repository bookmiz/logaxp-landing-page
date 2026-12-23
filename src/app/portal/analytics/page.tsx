"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import { useAuthStore } from "@/logaxp/stores/useAuthStore";
import { api } from "@/logaxp/lib/api/apiClient";
import { unwrapApi } from "@/logaxp/lib/api/unwrap";
import type { Overview } from "../DashboardContent";

function Metric({count,total,title}:{count:number;total:number;title:string}) {
  const percent = total ? Math.round(count / total * 100) : null;
  return <article className="insight-metric">
    <h2>{title}</h2>
    <div className="insight-dial">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="52" stroke="#edf1ed"/>
        <circle cx="60" cy="60" r="52" pathLength="100" stroke="currentColor" strokeLinecap="round"
          strokeDasharray={Math.min(100,percent || 0) + " 100"} opacity={percent ? 1 : 0}/>
      </svg>
      <strong>{percent === null ? "—" : percent + "%"}</strong>
    </div>
    <p>{total ? count + " of " + total + " employee records" : "No employee records yet"}</p>
  </article>;
}

export default function AnalyticsPage() {
  const tenant = useAuthStore(s=>s.tenant);
  const membership = useAuthStore(s=>s.membership);
  const {data,isError,isFetching,refetch} = useQuery({
    queryKey:["dashboard",tenant?.id,membership?.id],
    enabled:Boolean(tenant && membership),
    queryFn:async()=>{
      const result = unwrapApi<Overview>((await api.get("/dashboard/overview")).data);
      if (!result) throw new Error("Missing overview");
      return result;
    },
    refetchInterval:60000,
  });
  return <section className="portal-insights">
    <div className="portal-module-heading flex flex-wrap items-center justify-between gap-4">
      <div><p className="portal-kicker">{tenant?.name}</p>
        <h1>{data?.scope === "personal" ? "My activity" : "Team analytics"}</h1>
        <p className="mt-2">Employee status and attendance right now.</p>
      </div>
      <button className="insight-action" disabled={isFetching} onClick={()=>void refetch()}><RefreshCw size={15}/> Refresh</button>
    </div>
    {isError && <p role="alert">Unable to refresh. {data ? "Showing the last available records." : "Please try again."}</p>}
    {!data && !isError && <p role="status">Loading analytics…</p>}
    {data && <>
      <div className="insight-grid">
        <Metric title="Active employees" total={data.employees} count={data.activeEmployees}/>
        <Metric title="Clocked in" total={data.employees} count={data.clockedIn}/>
        <article><h2>Employee status</h2>
          {data.distribution.map(row=><div className="insight-bar" key={row.status}>
            <span>{row.status.toLowerCase().replaceAll("_"," ")}</span><b>{row.count}</b>
            <progress aria-label={row.status} value={row.count} max={data.employees || 1}/>
          </div>)}
          {!data.distribution.length && <p className="mt-4">No status data yet.</p>}
          <div className="insight-note">Pending leave requests <b>{data.pendingLeave}</b></div>
        </article>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p>Updated {new Date(data.asOf).toLocaleString()}</p>
        <Link className="insight-action" href="/portal/reports">View reports <ArrowUpRight size={16}/></Link>
      </div>
    </>}
  </section>;
}
