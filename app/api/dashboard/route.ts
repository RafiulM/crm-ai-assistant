import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { leads } from "@/db/schema/leads";
import { auth } from "@/lib/auth";
import { eq, and, gte, count, sql } from "drizzle-orm";

// GET /api/dashboard - Get dashboard metrics
export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get today's date at midnight
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. New leads today
    const [newLeadsTodayResult] = await db
      .select({ count: count() })
      .from(leads)
      .where(and(eq(leads.userId, userId), gte(leads.createdAt, today)));

    const newLeadsToday = newLeadsTodayResult.count;

    // 2. Total leads
    const [totalLeadsResult] = await db
      .select({ count: count() })
      .from(leads)
      .where(eq(leads.userId, userId));

    const totalLeads = totalLeadsResult.count;

    // 3. Conversion rate (Closed Won / Total leads)
    const [closedWonResult] = await db
      .select({ count: count() })
      .from(leads)
      .where(and(eq(leads.userId, userId), eq(leads.stage, "Closed Won")));

    const closedWonCount = closedWonResult.count;
    const conversionRate = totalLeads > 0 ? (closedWonCount / totalLeads) * 100 : 0;

    // 4. Pipeline breakdown by stage
    const pipelineBreakdown = await db
      .select({
        stage: leads.stage,
        count: count(),
      })
      .from(leads)
      .where(eq(leads.userId, userId))
      .groupBy(leads.stage);

    // Format pipeline data for charts
    const stageOrder = ["Prospect", "Qualified", "Proposal", "Negotiation", "Closed Won", "Closed Lost"];
    const pipelineData = stageOrder.map(stage => ({
      stage,
      count: pipelineBreakdown.find(item => item.stage === stage)?.count || 0,
    }));

    // 5. Recent leads (last 5)
    const recentLeads = await db
      .select()
      .from(leads)
      .where(eq(leads.userId, userId))
      .limit(5)
      .orderBy(leads.createdAt);

    const dashboardData = {
      newLeadsToday,
      totalLeads,
      conversionRate: Math.round(conversionRate * 100) / 100, // Round to 2 decimal places
      pipelineBreakdown: pipelineData,
      recentLeads,
    };

    return NextResponse.json(dashboardData);
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}