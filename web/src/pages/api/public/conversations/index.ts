import { withMiddlewares } from "@/src/features/public-api/server/withMiddlewares";
import { createAuthedProjectAPIRoute } from "@/src/features/public-api/server/createAuthedProjectAPIRoute";
import {
  CreateConversationResponseSchema,
  ListConversationInputSchema,
  ListConversationResponseSchema,
  CreateConversationInputSchema,
} from "@/src/features/assistant/server/routers/types";
import { conversationsHandler } from "@/src/features/assistant/server/routers/http/conversations-handler";

export default withMiddlewares({
  GET: createAuthedProjectAPIRoute({
    name: "List conversations",
    querySchema: ListConversationInputSchema,
    responseSchema: ListConversationResponseSchema,
    fn: conversationsHandler.listConversations,
  }),

  POST: createAuthedProjectAPIRoute({
    name: "Create conversation",
    querySchema: CreateConversationInputSchema,
    responseSchema: CreateConversationResponseSchema,
    fn: conversationsHandler.createConversation,
  }),
});
