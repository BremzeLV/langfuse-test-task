import { ConversationCacheService } from "@/src/features/assistant/server/services/ConversationCacheService";
import { type FetchLLMInput } from "@/src/features/assistant/server/services/LLMService/types";
import {
  type ChatMessage,
  ChatMessageRole,
  ChatMessageType,
  LLMAdapter,
  type LlmApiKeys,
} from "@langfuse/shared";
import { decrypt } from "@langfuse/shared/encryption";
import { prisma } from "@langfuse/shared/src/db";
import { fetchLLMCompletion, logger } from "@langfuse/shared/src/server";
import { TRPCError } from "@trpc/server";

export default class LLMService {
  public static async findLLMKey(
    projectId: string,
  ): Promise<LlmApiKeys | null> {
    const llmKey = await prisma.llmApiKeys.findFirst({
      where: {
        projectId,
        provider: "openai",
        adapter: LLMAdapter.OpenAI,
      },
    });

    return llmKey;
  }

  public static async hasConfiguredModels(projectId: string): Promise<boolean> {
    const llmKey = await this.findLLMKey(projectId);

    return !!llmKey;
  }

  public static async fetchLLM({
    userId,
    message,
    llmApiKey,
  }: FetchLLMInput): Promise<string | void> {
    const previousMessageSummary = await ConversationCacheService.get(
      message.conversationId,
    );
    const summary = previousMessageSummary ?? "";

    const messages: ChatMessage[] = [
      {
        role: ChatMessageRole.System,
        content: `Return ONLY valid JSON, no code fences, no explanations. Format exactly as: {"message":"<text>","summary":"<short summary>"}. Field "message" contains actual text response, field "summary" contains key points in few words, keep important details and key words for next conversation. Previous message summary: ${summary}`,
        type: ChatMessageType.System,
      },
      {
        role: ChatMessageRole.User,
        content: message.content,
        type: ChatMessageType.User,
      },
    ];

    const traceParams = {
      environment: "assistant",
      traceName: `assistant-conversation-${message.conversationId.slice(0, 8)}`,
      traceId: `assistant-${Date.now()}-${Math.random().toString(36).substring(2, 12)}`,
      projectId: message.projectId,
      authCheck: {
        validKey: true as const,
        scope: {
          projectId: message.projectId,
          accessLevel: "project",
        } as any,
      },
      userId,
      metadata: {
        conversationId: message.conversationId,
        feature: "assistant",
      },
    };

    try {
      const { completion, processTracedEvents } = await fetchLLMCompletion({
        messages,
        modelParams: {
          provider: "openai",
          adapter: LLMAdapter.OpenAI,
          model: "gpt-5-nano",
          //@ts-expect-error -- need to update types for new models
          max_completion_tokens: 1000,
        },
        apiKey: decrypt(llmApiKey.secretKey),
        baseURL: llmApiKey.baseURL || undefined,
        streaming: false,
        traceParams,
        maxRetries: 1,
        throwOnError: true,
      });

      await processTracedEvents();

      const responseContent = JSON.parse(completion);

      await ConversationCacheService.set(
        message.conversationId,
        responseContent.summary,
      );

      return responseContent.message;
    } catch (error) {
      logger.error("Assistant create message error", error);

      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: `Assistant create message error`,
        cause: error,
      });
    }
  }
}
