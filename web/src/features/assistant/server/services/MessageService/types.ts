import { Sender } from "@prisma/client";
import { z } from "zod/v4";

export const MessageDomainSchema = z.object({
  id: z.string(),
  conversationId: z.string(),
  userId: z.string(),
  sender: z.enum(Sender),
  content: z.string(),
  timestamp: z.date(),
});

export type MessageDomain = z.infer<typeof MessageDomainSchema>;

export type CreateMessageInput = {
  conversationId: string;
  userId: string;
  sender: Sender;
  content: string;
  timestamp: Date;
};

export type CreateAndFetchAiMessageInput = {
  userId: string;
  projectId: string;
  conversationId: string;
  content: string;
};

export type CreateAndFetchMessageOutput = {
  message: MessageDomain;
  aiMessage: MessageDomain;
};
