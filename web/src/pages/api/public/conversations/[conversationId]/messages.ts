import { withMiddlewares } from "@/src/features/public-api/server/withMiddlewares";
import { createAuthedProjectAPIRoute } from "@/src/features/public-api/server/createAuthedProjectAPIRoute";
import {
  CreateMessageResponseSchema,
  CreateMessageInputSchema,
} from "@/src/features/assistant/server/routers/types";
import { conversationsHandler } from "@/src/features/assistant/server/routers/http/conversations-handler";

export default withMiddlewares({
  POST: createAuthedProjectAPIRoute({
    name: "Create message",
    querySchema: CreateMessageInputSchema,
    responseSchema: CreateMessageResponseSchema,
    fn: conversationsHandler.createMessage,
  }),
});
