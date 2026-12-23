"use client";

import * as React from "react";
import { EMPLOYEE_DETAIL_TABS, TabKey } from "./employee-detail.utils";

import { SectionStrip } from "@/logaxp/components/ui/SectionNav";
import { UserRound, Network, MapPin, HeartPulse, Users, Files, Receipt, Coins, CreditCard, Split } from "lucide-react";

const icons = {profile:UserRound, assignments:Network, addresses:MapPin, emergency:HeartPulse, dependents:Users, documents:Files, "payroll-profile":Receipt, compensations:Coins, "payment-methods":CreditCard, "payment-splits":Split};

export function EmployeeDetailTabs({
  value,
  onChange,
}: {
  value: TabKey;
  onChange: (k: TabKey) => void;
}) {
  return <SectionStrip label="Employee record">
    {EMPLOYEE_DETAIL_TABS.map(t=>{
      const Icon=icons[t.key];
      return <button type="button" key={t.key} aria-pressed={value===t.key} onClick={()=>onChange(t.key)}>
        <Icon size={17} aria-hidden/>{t.label}
      </button>;
    })}
  </SectionStrip>;
}
