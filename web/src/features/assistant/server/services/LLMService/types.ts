import { LlmApiKeys } from "@langfuse/shared";
import z from "zod/v4";

export const FetchLLMSchema = z.object({
  userId: z.string(),
  llmApiKey: z.custom<LlmApiKeys>(),
  message: z.object({
    conversationId: z.string(),
    projectId: z.string(),
    content: z.string(),
  }),
});

export const LLMResponseSchema = z.object({
  message: z.string(),
  summary: z.string(),
});

export const LLMKeyResponseSchema = z.custom<LlmApiKeys>();

export type FetchLLMInput = z.infer<typeof FetchLLMSchema>;
export type LLMResponse = z.infer<typeof LLMResponseSchema>;
export type LLMKeyResponse = z.infer<typeof LLMKeyResponseSchema>;
