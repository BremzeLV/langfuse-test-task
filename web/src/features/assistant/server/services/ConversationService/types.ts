import { Prisma } from "@langfuse/shared";
import { z } from "zod/v4";
import { MessageDomainSchema } from "../MessageService";

export const ConversationsDomainSchema = z.object({
  id: z.string(),
  userId: z.string(),
  startedAt: z.date(),
  messages: z.array(MessageDomainSchema).optional(),
});

export const CreateConversationInputSchema = z.object({
  userId: z.string(),
  startedAt: z.date(),
});

export const GetConversationInputSchema = z.object({
  conversationId: z.string(),
  userId: z.string(),
  include: z.custom<Prisma.ConversationsInclude>().optional(),
});

export const ListConversationsInputSchema = z.object({
  userId: z.string(),
  include: z.custom<Prisma.ConversationsInclude>().optional(),
});

export type ConversationsDomain = z.infer<typeof ConversationsDomainSchema>;
export type CreateConversationInput = z.infer<
  typeof CreateConversationInputSchema
>;
export type GetConversationInput = z.infer<typeof GetConversationInputSchema>;
export type ListConversationsInput = z.infer<
  typeof ListConversationsInputSchema
>;
