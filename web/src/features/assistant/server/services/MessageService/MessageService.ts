import { prisma } from "@langfuse/shared/src/db";
import { type CreateMessageInput, type MessageDomain } from "./types";

export class MessageService {
  public static async create(
    props: CreateMessageInput,
  ): Promise<MessageDomain> {
    return prisma.messages.create({
      data: {
        conversationId: props.conversationId,
        userId: props.userId,
        sender: props.sender,
        content: props.content,
        timestamp: props.timestamp,
      },
    });
  }
}
