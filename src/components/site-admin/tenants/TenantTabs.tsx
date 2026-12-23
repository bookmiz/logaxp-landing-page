import { LayoutGrid, Globe, Settings2, Users, ShieldCheck, History, CreditCard } from "lucide-react";
import { TabsList, TabsTrigger } from "@/logaxp/components/ui/tabs";

const tabs = [
  ["overview","Overview",LayoutGrid], ["members","Members",Users],
  ["rbac","Roles & permissions",ShieldCheck], ["domains","Domains",Globe],
  ["billing","Billing",CreditCard], ["audit","Activity",History], ["settings","Settings",Settings2],
] as const;

import type { TenantDetailsTab } from "./tenant-details.types";

export function TenantTabs({tab,onChange}:{tab:TenantDetailsTab;onChange:(tab:TenantDetailsTab)=>void}) {
  const Icon = tabs.find(item=>item[0]===tab)?.[2] ?? LayoutGrid;
  return <>
    <label className="sa-mobile-tabs"><Icon size={18}/>
      <select aria-label="Tenant section" value={tab} onChange={event=>onChange(event.target.value as TenantDetailsTab)}>
        {tabs.map(([value,label])=><option key={value} value={value}>{label}</option>)}
      </select>
    </label>
    <TabsList aria-label="Tenant sections" className="sa-tabs">
    {tabs.map(([value,label,Icon])=><TabsTrigger key={value} value={value}>
      <Icon size={16} aria-hidden/>{label}
    </TabsTrigger>)}
  </TabsList></>;
}
