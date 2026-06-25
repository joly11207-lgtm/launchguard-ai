import { z } from "zod";

export const ValidateInputSchema = z.object({
  productName: z
    .string()
    .max(80, "Product name must be 80 characters or fewer")
    .optional(),
  businessIdea: z
    .string()
    .min(10, "Business idea must be at least 10 characters")
    .max(2000, "Business idea must be 2000 characters or fewer"),
  targetMarket: z
    .string()
    .min(2, "Target market is required")
    .max(300, "Target market must be 300 characters or fewer"),
  targetAudience: z
    .string()
    .min(2, "Target audience is required")
    .max(500, "Target audience must be 500 characters or fewer"),
  workflowId: z.string().min(1, "Workflow ID is required"),
  selectedAgentIds: z
    .array(z.string())
    .min(1, "At least one agent must be selected")
    .max(15, "Too many agents selected"),
});

export type ValidateInput = z.infer<typeof ValidateInputSchema>;

export const WaitlistSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  source: z.string().max(100).optional(),
});

export type WaitlistInput = z.infer<typeof WaitlistSchema>;
