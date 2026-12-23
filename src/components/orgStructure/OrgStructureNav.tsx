"use client";

import { SectionNav } from "@/logaxp/components/ui/SectionNav";
import { Building2, Network, Briefcase, MapPin, Wallet } from "lucide-react";

export function OrgStructureNav() {
  return <SectionNav label="Organization" items={[
    {href:"/portal/org-structure/org-units", label:"Units", icon:Building2},
    {href:"/portal/org-structure/org-units/tree", label:"Hierarchy", icon:Network},
    {href:"/portal/org-structure/positions", label:"Positions", icon:Briefcase},
    {href:"/portal/org-structure/locations", label:"Locations", icon:MapPin},
    {href:"/portal/org-structure/cost-centers", label:"Cost centers", icon:Wallet},
  ]}/>;
}
