"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Users, Target } from "lucide-react";

interface DashboardStatsProps {
  newLeadsToday: number;
  totalLeads: number;
  conversionRate: number;
}

export function DashboardStats({
  newLeadsToday,
  totalLeads,
  conversionRate,
}: DashboardStatsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">New Leads Today</CardTitle>
          <TrendingUp className="h-4 w-4 text-teal-600 dark:text-teal-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{newLeadsToday}</div>
          <p className="text-xs text-muted-foreground">Fresh prospects</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
          <Users className="h-4 w-4 text-teal-600 dark:text-teal-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalLeads}</div>
          <p className="text-xs text-muted-foreground">All time</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
          <Target className="h-4 w-4 text-teal-600 dark:text-teal-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{conversionRate}%</div>
          <p className="text-xs text-muted-foreground">Closed deals</p>
        </CardContent>
      </Card>
    </div>
  );
}
