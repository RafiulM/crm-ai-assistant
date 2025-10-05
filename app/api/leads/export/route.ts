import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { lead } from "@/db/schema/leads";
import { requireAuth } from "@/lib/session";
import { eq, desc } from "drizzle-orm";
import ExcelJS from "exceljs";

// GET /api/leads/export - Export leads to Excel
export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch all leads for the user
    const leads = await db
      .select()
      .from(lead)
      .where(eq(lead.userId, session.user.id))
      .orderBy(desc(lead.createdAt));

    // Create a new workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Leads");

    // Define columns
    worksheet.columns = [
      { header: "Name", key: "name", width: 20 },
      { header: "Email", key: "email", width: 30 },
      { header: "Company", key: "company", width: 25 },
      { header: "Stage", key: "stage", width: 15 },
      { header: "Notes", key: "notes", width: 40 },
      { header: "Created At", key: "createdAt", width: 20 },
      { header: "Updated At", key: "updatedAt", width: 20 },
    ];

    // Style the header row
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF14B8A6" }, // Teal color
    };
    worksheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };

    // Add data rows
    leads.forEach((leadData) => {
      worksheet.addRow({
        name: leadData.name,
        email: leadData.email,
        company: leadData.company,
        stage: leadData.stage,
        notes: leadData.notes || "",
        createdAt: leadData.createdAt?.toISOString() || "",
        updatedAt: leadData.updatedAt?.toISOString() || "",
      });
    });

    // Generate buffer
    const buffer = await workbook.xlsx.writeBuffer();

    // Return the file as a download
    return new NextResponse(buffer, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="leads-${new Date().toISOString().split("T")[0]}.xlsx"`,
      },
    });
  } catch (error) {
    console.error("Error exporting leads:", error);

    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json(
      { error: "Failed to export leads" },
      { status: 500 }
    );
  }
}
