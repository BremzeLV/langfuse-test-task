import { type LlmApiKeys } from "@langfuse/shared";

export type FetchLLMInput = {
  userId: string;
  llmApiKey: LlmApiKeys;
  message: {
    conversationId: string;
    projectId: string;
    content: string;
  };
};
export type LLMResponse = {
  message: string;
  summary: string;
};
export type LLMKeyResponse = LlmApiKeys;
