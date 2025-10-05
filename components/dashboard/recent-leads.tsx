"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lead } from "@/db/schema/leads";

interface RecentLeadsProps {
  leads: Lead[];
}

const stageColors: Record<string, string> = {
  "Prospect": "bg-blue-100 text-blue-800",
  "Qualified": "bg-green-100 text-green-800",
  "Proposal": "bg-yellow-100 text-yellow-800",
  "Negotiation": "bg-orange-100 text-orange-800",
  "Closed Won": "bg-emerald-100 text-emerald-800",
  "Closed Lost": "bg-red-100 text-red-800",
};

export default function RecentLeads({ leads }: RecentLeadsProps) {
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(date));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Leads</CardTitle>
      </CardHeader>
      <CardContent>
        {leads.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No leads yet. Start by adding your first lead!
          </p>
        ) : (
          <div className="space-y-4">
            {leads.map((lead) => (
              <div
                key={lead.id}
                className="flex items-center justify-between p-3 rounded-lg border"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium">{lead.name}</h4>
                    <Badge className={stageColors[lead.stage] || "bg-gray-100 text-gray-800"}>
                      {lead.stage}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{lead.company}</p>
                  <p className="text-xs text-muted-foreground">{lead.email}</p>
                  {lead.notes && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                      {lead.notes}
                    </p>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  {formatDate(lead.createdAt)}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}