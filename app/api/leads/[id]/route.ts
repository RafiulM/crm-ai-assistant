import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { lead } from "@/db/schema/leads";
import { updateLeadSchema } from "@/lib/validations/lead";
import { requireAuth } from "@/lib/session";
import { eq, and } from "drizzle-orm";
import { ZodError } from "zod";

// GET /api/leads/[id] - Get a single lead
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await params;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await db
      .select()
      .from(lead)
      .where(and(eq(lead.id, id), eq(lead.userId, session.user.id)))
      .limit(1);

    if (result.length === 0) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    return NextResponse.json({ lead: result[0] });
  } catch (error) {
    console.error("Error fetching lead:", error);

    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json(
      { error: "Failed to fetch lead" },
      { status: 500 }
    );
  }
}

// PUT /api/leads/[id] - Update a lead
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await params;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = updateLeadSchema.parse(body);

    // Check if lead exists and belongs to user
    const existingLead = await db
      .select()
      .from(lead)
      .where(and(eq(lead.id, id), eq(lead.userId, session.user.id)))
      .limit(1);

    if (existingLead.length === 0) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    // Update the lead
    const updatedLead = await db
      .update(lead)
      .set({
        ...validatedData,
        updatedAt: new Date(),
      })
      .where(and(eq(lead.id, id), eq(lead.userId, session.user.id)))
      .returning();

    return NextResponse.json({ lead: updatedLead[0] });
  } catch (error) {
    console.error("Error updating lead:", error);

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
      { error: "Failed to update lead" },
      { status: 500 }
    );
  }
}

// DELETE /api/leads/[id] - Delete a lead
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await params;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if lead exists and belongs to user
    const existingLead = await db
      .select()
      .from(lead)
      .where(and(eq(lead.id, id), eq(lead.userId, session.user.id)))
      .limit(1);

    if (existingLead.length === 0) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    // Delete the lead
    await db
      .delete(lead)
      .where(and(eq(lead.id, id), eq(lead.userId, session.user.id)));

    return NextResponse.json({ message: "Lead deleted successfully" });
  } catch (error) {
    console.error("Error deleting lead:", error);

    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json(
      { error: "Failed to delete lead" },
      { status: 500 }
    );
  }
}
