import { prisma, Sender } from "@langfuse/shared/src/db";
import {
  CreateAndFetchAiMessageInput,
  CreateAndFetchMessageOutput,
  type CreateMessageInput,
  type MessageDomain,
} from "./types";
import { ConversationService } from "@/src/features/assistant/server/services/ConversationService";
import { TRPCError } from "@trpc/server";
import LLMService from "@/src/features/assistant/server/services/LLMService/LLMService";

export class MessageService {
  public static async create(
    input: CreateMessageInput,
  ): Promise<MessageDomain> {
    return prisma.messages.create({
      data: {
        conversationId: input.conversationId,
        userId: input.userId,
        sender: input.sender,
        content: input.content,
        timestamp: input.timestamp,
      },
    });
  }

  public static async createAndFetchAiMessage(
    input: CreateAndFetchAiMessageInput,
  ): Promise<CreateAndFetchMessageOutput> {
    const conversation = await ConversationService.getConversation({
      conversationId: input.conversationId,
      userId: input.userId,
    });
    if (!conversation) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: `No conversation found with id: ${input.conversationId}`,
      });
    }

    const message = await MessageService.create({
      conversationId: input.conversationId,
      userId: input.userId,
      content: input.content,
      sender: Sender.USER,
      timestamp: new Date(),
    });

    const llmApiKey = await LLMService.findLLMKey(input.projectId);
    if (!llmApiKey) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: `No LLM API key found for project: ${input.projectId}.`,
      });
    }

    const responseContent = await LLMService.fetchLLM({
      userId: input.userId,
      message: input,
      llmApiKey,
    });

    const aiMessage = await MessageService.create({
      conversationId: input.conversationId,
      userId: input.userId,
      content: responseContent!,
      sender: Sender.ASSISTANT,
      timestamp: new Date(),
    });

    return { message, aiMessage };
  }
}
