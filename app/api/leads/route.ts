import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { leads } from "@/db/schema/leads";
import { auth } from "@/lib/auth";
import { eq, and, desc } from "drizzle-orm";
import ExcelJS from "exceljs";

// Validation schemas
const createLeadSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  company: z.string().min(1, "Company is required"),
  stage: z.enum(["Prospect", "Qualified", "Proposal", "Negotiation", "Closed Won", "Closed Lost"]),
  notes: z.string().optional(),
});

const updateLeadSchema = createLeadSchema.partial();

// GET /api/leads - List all leads for the authenticated user
export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const stage = searchParams.get("stage");
    const exportFormat = searchParams.get("export");

    // Build query
    let query = db
      .select()
      .from(leads)
      .where(eq(leads.userId, session.user.id))
      .orderBy(desc(leads.createdAt));

    // Apply stage filter if provided
    if (stage) {
      query = db
        .select()
        .from(leads)
        .where(and(eq(leads.userId, session.user.id), eq(leads.stage, stage)))
        .orderBy(desc(leads.createdAt));
    }

    const userLeads = await query;

    // Handle Excel export
    if (exportFormat === "excel") {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Leads");

      // Define columns
      worksheet.columns = [
        { header: "Name", key: "name", width: 20 },
        { header: "Email", key: "email", width: 25 },
        { header: "Company", key: "company", width: 20 },
        { header: "Stage", key: "stage", width: 15 },
        { header: "Notes", key: "notes", width: 30 },
        { header: "Created At", key: "createdAt", width: 20 },
        { header: "Updated At", key: "updatedAt", width: 20 },
      ];

      // Add data
      userLeads.forEach((lead) => {
        worksheet.addRow({
          name: lead.name,
          email: lead.email,
          company: lead.company,
          stage: lead.stage,
          notes: lead.notes || "",
          createdAt: lead.createdAt.toLocaleString(),
          updatedAt: lead.updatedAt.toLocaleString(),
        });
      });

      // Style header row
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF14B8A6" }, // Teal color
      };

      // Generate buffer
      const buffer = await workbook.xlsx.writeBuffer();

      // Return as downloadable file
      return new NextResponse(buffer, {
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": 'attachment; filename="leads-export.xlsx"',
        },
      });
    }

    return NextResponse.json(userLeads);
  } catch (error) {
    console.error("Error fetching leads:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/leads - Create a new lead
export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = createLeadSchema.parse(body);

    const [newLead] = await db
      .insert(leads)
      .values({
        ...validatedData,
        userId: session.user.id,
      })
      .returning();

    return NextResponse.json(newLead, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error creating lead:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}