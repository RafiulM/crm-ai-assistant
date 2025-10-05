import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { lead } from "@/db/schema/leads";
import { requireAuth } from "@/lib/session";
import { eq, sql, gte, and } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get today's date at midnight
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. New leads today
    const newLeadsToday = await db
      .select({ count: sql<number>`count(*)` })
      .from(lead)
      .where(and(eq(lead.userId, userId), gte(lead.createdAt, today)));

    // 2. Total leads and closed leads for conversion rate
    const totalLeads = await db
      .select({ count: sql<number>`count(*)` })
      .from(lead)
      .where(eq(lead.userId, userId));

    const closedLeads = await db
      .select({ count: sql<number>`count(*)` })
      .from(lead)
      .where(and(eq(lead.userId, userId), eq(lead.stage, "Closed")));

    const conversionRate =
      Number(totalLeads[0].count) > 0
        ? (Number(closedLeads[0].count) / Number(totalLeads[0].count)) * 100
        : 0;

    // 3. Pipeline breakdown by stage
    const pipelineBreakdown = await db
      .select({
        stage: lead.stage,
        count: sql<number>`count(*)`,
      })
      .from(lead)
      .where(eq(lead.userId, userId))
      .groupBy(lead.stage);

    // 4. Recent leads
    const recentLeads = await db
      .select({
        id: lead.id,
        name: lead.name,
        email: lead.email,
        company: lead.company,
        stage: lead.stage,
        createdAt: lead.createdAt,
      })
      .from(lead)
      .where(eq(lead.userId, userId))
      .orderBy(sql`${lead.createdAt} DESC`)
      .limit(10);

    return NextResponse.json({
      newLeadsToday: Number(newLeadsToday[0].count),
      totalLeads: Number(totalLeads[0].count),
      conversionRate: Math.round(conversionRate * 10) / 10,
      pipelineBreakdown: pipelineBreakdown.map((item) => ({
        stage: item.stage,
        count: Number(item.count),
      })),
      recentLeads,
    });
  } catch (error) {
    console.error("Error fetching dashboard data:", error);

    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json(
      { error: "Failed to fetch dashboard data" },
      { status: 500 }
    );
  }
}
