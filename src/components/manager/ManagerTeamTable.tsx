"use client";

import * as React from "react";
import { TableWrapper, Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/logaxp/components/ui/table";
import type { ManagerTeamListItem } from "@/logaxp/lib/manager/manager.types";

function fullName(v?: {
  firstName?: string;
  lastName?: string;
  preferredName?: string | null;
}) {
  if (!v) return "—";
  return v.preferredName || `${v.firstName ?? ""} ${v.lastName ?? ""}`.trim() || "—";
}

export function ManagerTeamTable({
  items,
}: {
  items: ManagerTeamListItem[];
}) {
  return (
    <TableWrapper className="portal-records">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Employee</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Role and team</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Supervisor</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell data-label="Employee">
                <div className="font-semibold text-slate-900">
                  {fullName(item)}
                </div>
                <div className="text-xs text-slate-500">
                  {item.employeeNumber ? `#${item.employeeNumber}` : "—"}
                </div>
                <div className="text-xs text-slate-500">{item.workEmail ?? "—"}</div>
              </TableCell>

              <TableCell data-label="Status">
                <strong>{item.status?.replaceAll("_"," ") ?? "—"}</strong>
                <div className="text-xs text-slate-500">{item.employmentType?.replaceAll("_"," ")}</div>
              </TableCell>
              <TableCell data-label="Role and team">
                {item.primaryAssignment?.position?.title ?? item.primaryAssignment?.position?.name ?? "—"}
                <div className="text-xs text-slate-500">{item.primaryAssignment?.orgUnit?.name}</div>
              </TableCell>
              <TableCell data-label="Location">
                {item.primaryAssignment?.location?.name ?? "—"}
                {item.primaryAssignment?.costCenter?.name && <div className="text-xs text-slate-500">Cost center · {item.primaryAssignment.costCenter.name}</div>}
              </TableCell>
              <TableCell data-label="Supervisor">
                {item.primaryAssignment?.manager
                  ? fullName(item.primaryAssignment.manager)
                  : "—"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableWrapper>
  );
}