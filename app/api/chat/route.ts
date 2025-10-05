import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { leads } from "@/db/schema/leads";
import { auth } from "@/lib/auth";
import { eq, and, ilike } from "drizzle-orm";

// Validation schemas
const chatMessageSchema = z.object({
  message: z.string().min(1, "Message is required"),
});

// Database operations
async function createLead(userId: string, data: { name: string; email: string; company: string; stage?: string; notes?: string }) {
  const [newLead] = await db
    .insert(leads)
    .values({
      name: data.name,
      email: data.email,
      company: data.company,
      stage: data.stage as "Prospect" | "Qualified" | "Proposal" | "Negotiation" | "Closed Won" | "Closed Lost" || "Prospect",
      notes: data.notes || null,
      userId,
    })
    .returning();

  return { success: true, lead: newLead };
}

async function updateLead(userId: string, data: { leadId?: string; name?: string; email?: string; company?: string; stage?: string; notes?: string }) {
  const { leadId: idOfLead, ...updateData } = data;

  let leadId = idOfLead

  // If no leadId provided, try to find by name
  if (!leadId && data.name) {
    const [existingLead] = await db
      .select()
      .from(leads)
      .where(and(eq(leads.userId, userId), eq(leads.name, data.name)))
      .limit(1);

    if (!existingLead) {
      return { error: `No lead found with name "${data.name}"` };
    }

    leadId = existingLead.id;
  }

  if (!leadId) {
    return { error: "Could not identify which lead to update" };
  }

  const updatedData: Record<string, unknown> = { updatedAt: new Date() };
  if (updateData.name) updatedData.name = updateData.name;
  if (updateData.email) updatedData.email = updateData.email;
  if (updateData.company) updatedData.company = updateData.company;
  if (updateData.stage) updatedData.stage = updateData.stage;
  if (updateData.notes !== undefined) updatedData.notes = updateData.notes;

  const [updatedLead] = await db
    .update(leads)
    .set(updatedData)
    .where(and(eq(leads.id, leadId), eq(leads.userId, userId)))
    .returning();

  return { success: true, lead: updatedLead };
}

async function searchLeads(userId: string, criteria: { name?: string; email?: string; company?: string }) {
  if (!criteria.name && !criteria.email && !criteria.company) {
    return { error: "Please provide search criteria like name, email, or company" };
  }

  const searchConditions = [eq(leads.userId, userId)];

  if (criteria.name) {
    searchConditions.push(ilike(leads.name, `%${criteria.name}%`));
  }
  if (criteria.email) {
    searchConditions.push(ilike(leads.email, `%${criteria.email}%`));
  }
  if (criteria.company) {
    searchConditions.push(ilike(leads.company, `%${criteria.company}%`));
  }

  const searchResults = await db
    .select()
    .from(leads)
    .where(and(...searchConditions))
    .limit(10);

  return { success: true, leads: searchResults };
}

async function listLeads(userId: string) {
  const allLeads = await db
    .select()
    .from(leads)
    .where(eq(leads.userId, userId))
    .orderBy(leads.createdAt)
    .limit(20);

  return { success: true, leads: allLeads };
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { message: userMessage } = chatMessageSchema.parse(body);

    // Use OpenAI directly with function calls
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: `You are a helpful CRM assistant for managing sales leads. You can help users create, update, search, and list leads through natural language.

Available functions:
- createLead: Add a new lead with name, email, company, optional stage and notes
- updateLead: Update an existing lead's information
- searchLeads: Find leads by name, email, or company
- listLeads: Show all recent leads

Always use the appropriate function when the user wants to perform lead management tasks. Be conversational and helpful.`,
          },
          {
            role: "user",
            content: userMessage,
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "createLead",
              description: "Create a new lead with contact information",
              parameters: {
                type: "object",
                properties: {
                  name: { type: "string", description: "Person's full name" },
                  email: { type: "string", description: "Email address" },
                  company: { type: "string", description: "Company name" },
                  stage: {
                    type: "string",
                    enum: ["Prospect", "Qualified", "Proposal", "Negotiation", "Closed Won", "Closed Lost"],
                    description: "Lead stage"
                  },
                  notes: { type: "string", description: "Additional notes about the lead" },
                },
                required: ["name", "email", "company"],
              },
            },
          },
          {
            type: "function",
            function: {
              name: "updateLead",
              description: "Update an existing lead's information",
              parameters: {
                type: "object",
                properties: {
                  leadId: { type: "string", description: "Lead ID to update" },
                  name: { type: "string", description: "Updated name" },
                  email: { type: "string", description: "Updated email" },
                  company: { type: "string", description: "Updated company" },
                  stage: {
                    type: "string",
                    enum: ["Prospect", "Qualified", "Proposal", "Negotiation", "Closed Won", "Closed Lost"],
                    description: "Updated stage"
                  },
                  notes: { type: "string", description: "Updated or new notes" },
                },
              },
            },
          },
          {
            type: "function",
            function: {
              name: "searchLeads",
              description: "Search for leads by name, email, or company",
              parameters: {
                type: "object",
                properties: {
                  name: { type: "string", description: "Name to search for" },
                  email: { type: "string", description: "Email to search for" },
                  company: { type: "string", description: "Company to search for" },
                },
              },
            },
          },
          {
            type: "function",
            function: {
              name: "listLeads",
              description: "List recent leads",
              parameters: {
                type: "object",
                properties: {},
              },
            },
          },
        ],
        tool_choice: "auto",
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`);
    }

    const completion = await response.json();
    const aiMessage = completion.choices[0]?.message;

    if (!aiMessage) {
      throw new Error("No message returned from OpenAI");
    }

    let toolResult = null;
    let toolCalls = [];

    // Process tool calls if any
    if (aiMessage.tool_calls && aiMessage.tool_calls.length > 0) {
      for (const toolCall of aiMessage.tool_calls) {
        const functionName = toolCall.function.name;
        const functionArgs = JSON.parse(toolCall.function.arguments);

        let result = null;
        switch (functionName) {
          case "createLead":
            result = await createLead(session.user.id, functionArgs);
            break;
          case "updateLead":
            result = await updateLead(session.user.id, functionArgs);
            break;
          case "searchLeads":
            result = await searchLeads(session.user.id, functionArgs);
            break;
          case "listLeads":
            result = await listLeads(session.user.id);
            break;
        }

        toolCalls.push({
          name: functionName,
          args: functionArgs,
          result,
        });

        if (!toolResult) {
          toolResult = result;
        }
      }

      // Generate a natural response based on the tool results
      const followupResponse = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4",
          messages: [
            {
              role: "system",
              content: "You are a helpful CRM assistant. Generate a natural, conversational response about what was accomplished.",
            },
            {
              role: "user",
              content: `User said: "${userMessage}". Tool results: ${JSON.stringify(toolCalls)}. Generate a helpful response acknowledging what was done.`,
            },
          ],
          temperature: 0.7,
          max_tokens: 300,
        }),
      });

      const followupCompletion = await followupResponse.json();
      const responseText = followupCompletion.choices[0]?.message?.content || "I've processed your request.";

      return NextResponse.json({
        response: responseText,
        data: toolResult,
        toolCalls,
      });
    }

    return NextResponse.json({
      response: typeof aiMessage === 'string' ? aiMessage : aiMessage.content || "I've processed your request.",
      data: null,
      toolCalls: [],
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error in chat API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}