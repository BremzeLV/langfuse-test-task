import type {
  CreateConversationInput,
  GetConversationInput,
  ConversationsDomain,
  ListConversationsInput,
} from "./types";
import { prisma } from "@langfuse/shared/src/db";

export class ConversationService {
  public static async listConversations(
    input: ListConversationsInput,
  ): Promise<ConversationsDomain[]> {
    const conversations = await prisma.conversations.findMany({
      where: { userId: input.userId },
      orderBy: { startedAt: "desc" },
      include: input.include,
    });

    return conversations;
  }

  public static async getConversation(
    input: GetConversationInput,
  ): Promise<ConversationsDomain | null> {
    const conversation = await prisma.conversations.findFirst({
      where: {
        id: input.conversationId,
        userId: input.userId,
      },
      include: input.include,
    });

    if (!conversation) {
      return null;
    }

    return conversation;
  }

  public static async create(
    input: CreateConversationInput,
  ): Promise<ConversationsDomain> {
    const conversation = await prisma.conversations.create({
      data: {
        userId: input.userId,
        startedAt: input.startedAt,
      },
    });

    return conversation;
  }
}
