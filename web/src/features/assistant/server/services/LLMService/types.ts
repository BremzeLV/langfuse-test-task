import { type LlmApiKeys } from "@langfuse/shared";
import z from "zod/v4";

export type FetchLLM = {
  userId: string;
  llmApiKey: LlmApiKeys;
  message: {
    conversationId: string;
    projectId: string;
    content: string;
  };
};

export const LLMResponseSchema = z.object({
  message: z.string(),
  summary: z.string(),
});
