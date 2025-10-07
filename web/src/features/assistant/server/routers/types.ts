import z from "zod/v4";

import { ConversationsDomainSchema } from "@/src/features/assistant/server/services/ConversationService";
import { MessageDomainSchema } from "@/src/features/assistant/server/services/MessageService";

export const ListConversationInputSchema = z.object({
  projectId: z.string(),
  include: z
    .object({
      messages: z
        .object({
          take: z.number().default(1),
          orderBy: z.object({
            timestamp: z.enum(["asc", "desc"]).default("desc"),
          }),
        })
        .optional(),
    })
    .optional(),
});

export const ListConversationResponseSchema = z.array(
  ConversationsDomainSchema,
);

export const GetConversationInputSchema = z.object({
  projectId: z.string(),
  conversationId: z.string(),
  include: z
    .object({
      messages: z.boolean().optional(),
    })
    .optional(),
});

export const GetConversationResponseSchema =
  ConversationsDomainSchema.nullish();

export const CreateConversationInputSchema = z.object({
  projectId: z.string(),
});

export const CreateConversationResponseSchema = ConversationsDomainSchema;

export const CreateMessageInputSchema = z.object({
  conversationId: z.string(),
  projectId: z.string(),
  content: z.string(),
});

export const CreateMessageResponseSchema = z.object({
  message: MessageDomainSchema,
  aiMessage: MessageDomainSchema,
});

export const HasConfiguredModelsInputSchema = z.object({
  projectId: z.string(),
});

export const HasConfiguredModelsOutputSchema = z.boolean();

export type ListConversationInput = z.infer<typeof ListConversationInputSchema>;
export type ListConversationResponse = z.infer<
  typeof ListConversationResponseSchema
>;
export type GetConversationInput = z.infer<typeof GetConversationInputSchema>;
export type GetConversationResponse = z.infer<
  typeof GetConversationResponseSchema
>;
export type CreateConversationInput = z.infer<
  typeof CreateConversationInputSchema
>;
export type CreateConversationResponse = z.infer<
  typeof CreateConversationResponseSchema
>;
export type CreateMessageInput = z.infer<typeof CreateMessageInputSchema>;
export type CreateMessageResponse = z.infer<typeof CreateMessageResponseSchema>;
