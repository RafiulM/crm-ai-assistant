import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { lead } from "@/db/schema/leads";
import { createLeadSchema } from "@/lib/validations/lead";
import { requireAuth } from "@/lib/session";
import { eq, desc } from "drizzle-orm";
import { ZodError } from "zod";

// GET /api/leads - List all leads for the authenticated user
export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const leads = await db
      .select()
      .from(lead)
      .where(eq(lead.userId, session.user.id))
      .orderBy(desc(lead.createdAt));

    return NextResponse.json({ leads });
  } catch (error) {
    console.error("Error fetching leads:", error);

    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json(
      { error: "Failed to fetch leads" },
      { status: 500 }
    );
  }
}

// POST /api/leads - Create a new lead
export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = createLeadSchema.parse(body);

    const newLead = await db
      .insert(lead)
      .values({
        ...validatedData,
        userId: session.user.id,
      })
      .returning();

    return NextResponse.json({ lead: newLead[0] }, { status: 201 });
  } catch (error) {
    console.error("Error creating lead:", error);

    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create lead" },
      { status: 500 }
    );
  }
}
