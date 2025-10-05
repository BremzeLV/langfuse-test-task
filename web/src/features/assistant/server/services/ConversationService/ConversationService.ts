import { type Prisma } from "@langfuse/shared";
import { type ConversationsDomain } from "./types";
import { prisma } from "@langfuse/shared/src/db";

export class ConversationService {
  public static async listConversations(
    userId: string,
    include?: Prisma.ConversationsInclude,
  ): Promise<ConversationsDomain[]> {
    const conversations = await prisma.conversations.findMany({
      where: { userId },
      orderBy: { startedAt: "desc" },
      include,
    });

    return conversations;
  }

  public static async getConversation(
    conversationId: string,
    userId: string,
    include?: Prisma.ConversationsInclude,
  ): Promise<ConversationsDomain | null> {
    const conversation = await prisma.conversations.findFirst({
      where: {
        id: conversationId,
        userId: userId,
      },
      include,
    });

    if (!conversation) {
      return null;
    }

    return conversation;
  }

  public static async create(props: {
    userId: string;
    startedAt: Date;
  }): Promise<ConversationsDomain> {
    const conversation = await prisma.conversations.create({
      data: {
        userId: props.userId,
        startedAt: props.startedAt,
      },
    });

    return conversation;
  }
}
