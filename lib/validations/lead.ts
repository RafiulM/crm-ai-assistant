import { z } from "zod";

const stageEnum = z.enum(["Prospect", "Qualified", "Negotiation", "Closed", "Lost"]);

export const createLeadSchema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  email: z.string().email("Invalid email address"),
  company: z.string().min(1, "Company is required").max(255),
  stage: stageEnum,
  notes: z.string().optional(),
});

export const updateLeadSchema = z.object({
  name: z.string().min(1, "Name is required").max(255).optional(),
  email: z.string().email("Invalid email address").optional(),
  company: z.string().min(1, "Company is required").max(255).optional(),
  stage: stageEnum.optional(),
  notes: z.string().optional(),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;
