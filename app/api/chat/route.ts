import { NextRequest, NextResponse } from "next/server";
import { openai, SYSTEM_PROMPT } from "@/lib/openai";
import { db } from "@/db";
import { lead } from "@/db/schema/leads";
import { requireAuth } from "@/lib/session";
import { eq, or, ilike, and, desc } from "drizzle-orm";

const tools = [
  {
    type: "function" as const,
    function: {
      name: "create_lead",
      description: "Create a new lead in the CRM system",
      parameters: {
        type: "object",
        properties: {
          name: {
            type: "string",
            description: "Full name of the lead",
          },
          email: {
            type: "string",
            description: "Email address of the lead",
          },
          company: {
            type: "string",
            description: "Company name",
          },
          stage: {
            type: "string",
            enum: ["Prospect", "Qualified", "Negotiation", "Closed", "Lost"],
            description: "Current stage in the sales pipeline",
          },
          notes: {
            type: "string",
            description: "Additional notes about the lead",
          },
        },
        required: ["name", "email", "company", "stage"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "update_lead",
      description: "Update an existing lead by searching for their name or email",
      parameters: {
        type: "object",
        properties: {
          search: {
            type: "string",
            description: "Name or email to search for the lead",
          },
          name: { type: "string", description: "Updated name" },
          email: { type: "string", description: "Updated email" },
          company: { type: "string", description: "Updated company" },
          stage: {
            type: "string",
            enum: ["Prospect", "Qualified", "Negotiation", "Closed", "Lost"],
            description: "Updated stage",
          },
          notes: { type: "string", description: "Updated or additional notes" },
        },
        required: ["search"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "list_leads",
      description: "List all leads or search for specific leads",
      parameters: {
        type: "object",
        properties: {
          search: {
            type: "string",
            description: "Optional search term to filter leads by name, email, or company",
          },
          stage: {
            type: "string",
            enum: ["Prospect", "Qualified", "Negotiation", "Closed", "Lost"],
            description: "Optional filter by stage",
          },
        },
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "delete_lead",
      description: "Delete a lead by searching for their name or email",
      parameters: {
        type: "object",
        properties: {
          search: {
            type: "string",
            description: "Name or email to search for the lead to delete",
          },
        },
        required: ["search"],
      },
    },
  },
];

async function executeFunction(
  name: string,
  args: Record<string, unknown>,
  userId: string
): Promise<string> {
  try {
    switch (name) {
      case "create_lead": {
        const leadData = args as {
          name: string;
          email: string;
          company: string;
          stage: string;
          notes?: string;
        };
        const newLead = await db
          .insert(lead)
          .values({
            ...leadData,
            userId,
          })
          .returning();
        return JSON.stringify({
          success: true,
          message: `Lead created successfully: ${newLead[0].name} from ${newLead[0].company}`,
          lead: newLead[0],
        });
      }

      case "update_lead": {
        const { search, ...updates } = args;

        // Find the lead
        const existingLeads = await db
          .select()
          .from(lead)
          .where(
            and(
              eq(lead.userId, userId),
              or(ilike(lead.name, `%${search}%`), ilike(lead.email, `%${search}%`))
            )
          )
          .limit(5);

        if (existingLeads.length === 0) {
          return JSON.stringify({
            success: false,
            message: `No lead found matching "${search}"`,
          });
        }

        if (existingLeads.length > 1) {
          return JSON.stringify({
            success: false,
            message: `Multiple leads found matching "${search}". Please be more specific.`,
            matches: existingLeads.map((l) => ({
              name: l.name,
              email: l.email,
              company: l.company,
            })),
          });
        }

        const updatedLead = await db
          .update(lead)
          .set({ ...updates, updatedAt: new Date() })
          .where(eq(lead.id, existingLeads[0].id))
          .returning();

        return JSON.stringify({
          success: true,
          message: `Lead updated successfully: ${updatedLead[0].name}`,
          lead: updatedLead[0],
        });
      }

      case "list_leads": {
        const { search, stage: filterStage } = args;

        const conditions = [eq(lead.userId, userId)];

        if (filterStage && typeof filterStage === "string") {
          conditions.push(eq(lead.stage, filterStage));
        }

        if (search && typeof search === "string") {
          conditions.push(
            or(
              ilike(lead.name, `%${search}%`),
              ilike(lead.email, `%${search}%`),
              ilike(lead.company, `%${search}%`)
            )!
          );
        }

        const leads = await db
          .select()
          .from(lead)
          .where(and(...conditions))
          .orderBy(desc(lead.createdAt))
          .limit(20);

        return JSON.stringify({
          success: true,
          count: leads.length,
          leads: leads.map((l) => ({
            name: l.name,
            email: l.email,
            company: l.company,
            stage: l.stage,
            notes: l.notes,
          })),
        });
      }

      case "delete_lead": {
        const { search } = args;

        const existingLeads = await db
          .select()
          .from(lead)
          .where(
            and(
              eq(lead.userId, userId),
              or(ilike(lead.name, `%${search}%`), ilike(lead.email, `%${search}%`))
            )
          )
          .limit(5);

        if (existingLeads.length === 0) {
          return JSON.stringify({
            success: false,
            message: `No lead found matching "${search}"`,
          });
        }

        if (existingLeads.length > 1) {
          return JSON.stringify({
            success: false,
            message: `Multiple leads found matching "${search}". Please be more specific.`,
            matches: existingLeads.map((l) => ({
              name: l.name,
              email: l.email,
              company: l.company,
            })),
          });
        }

        await db.delete(lead).where(eq(lead.id, existingLeads[0].id));

        return JSON.stringify({
          success: true,
          message: `Lead deleted successfully: ${existingLeads[0].name}`,
        });
      }

      default:
        return JSON.stringify({
          success: false,
          message: `Unknown function: ${name}`,
        });
    }
  } catch (error) {
    console.error(`Error executing function ${name}:`, error);
    return JSON.stringify({
      success: false,
      message: `Error executing ${name}: ${error instanceof Error ? error.message : "Unknown error"}`,
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { messages } = await request.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages array is required" },
        { status: 400 }
      );
    }

    // Call OpenAI API with function calling
    const response = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      tools,
      tool_choice: "auto",
    });

    let assistantMessage = response.choices[0].message;
    const toolCalls = assistantMessage.tool_calls;

    // Execute any function calls
    if (toolCalls && toolCalls.length > 0) {
      const toolMessages = [];

      for (const toolCall of toolCalls) {
        if (toolCall.type !== "function") continue;

        const functionName = toolCall.function.name;
        const functionArgs = JSON.parse(toolCall.function.arguments);

        const result = await executeFunction(
          functionName,
          functionArgs,
          session.user.id
        );

        toolMessages.push({
          role: "tool" as const,
          tool_call_id: toolCall.id,
          content: result,
        });
      }

      // Get final response after function execution
      const finalResponse = await openai.chat.completions.create({
        model: "gpt-4-turbo-preview",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages,
          assistantMessage,
          ...toolMessages,
        ],
      });

      assistantMessage = finalResponse.choices[0].message;
    }

    return NextResponse.json({
      message: assistantMessage.content,
      role: "assistant",
    });
  } catch (error) {
    console.error("Error in chat API:", error);

    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json(
      { error: "Failed to process chat message" },
      { status: 500 }
    );
  }
}
