import { withMiddlewares } from "@/src/features/public-api/server/withMiddlewares";
import { createAuthedProjectAPIRoute } from "@/src/features/public-api/server/createAuthedProjectAPIRoute";
import {
  ListConversationInputSchema,
  ListConversationResponseSchema,
} from "@/src/features/assistant/server/routers/types";
import { conversationsHandler } from "@/src/features/assistant/server/routers/http/conversations-handler";

export default withMiddlewares({
  GET: createAuthedProjectAPIRoute({
    name: "Get conversation",
    querySchema: ListConversationInputSchema,
    responseSchema: ListConversationResponseSchema,
    fn: conversationsHandler.listConversations,
  }),
});
