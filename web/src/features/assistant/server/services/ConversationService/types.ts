import { z } from "zod/v4";
import { MessageDomainSchema } from "../MessageService";

export const ConversationsDomainSchema = z.object({
  id: z.string(),
  userId: z.string(),
  startedAt: z.date(),
  messages: z.array(MessageDomainSchema).optional(),
});

export type ConversationsDomain = z.infer<typeof ConversationsDomainSchema>;
