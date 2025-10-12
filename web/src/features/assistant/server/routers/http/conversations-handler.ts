import {
  type AuthHeaderValidVerificationResult,
  logger,
} from "@langfuse/shared/src/server";
import type {
  GetConversationInput,
  ListConversationInput,
  CreateConversationInput,
  CreateMessageInput,
} from "@/src/features/assistant/server/routers/types";
import { ConversationService } from "@/src/features/assistant/server/services/ConversationService";
import { authorizeRequestOrThrow } from "@/src/features/playground/server/authorizeRequest";
import { InternalServerError, LangfuseNotFoundError } from "@langfuse/shared";
import { MessageService } from "@/src/features/assistant/server/services/MessageService";

export const conversationsHandler = {
  listConversations: async ({
    query,
    auth,
  }: {
    query: ListConversationInput;
    auth: AuthHeaderValidVerificationResult & {
      scope: { projectId: string; accessLevel: "project" };
    };
  }) => {
    const { userId } = await authorizeRequestOrThrow(auth.scope.projectId);

    const result = await ConversationService.listConversations({
      userId,
      include: query.include,
    });

    return result;
  },

  getConversation: async ({
    query,
    auth,
  }: {
    query: GetConversationInput;
    auth: AuthHeaderValidVerificationResult & {
      scope: { projectId: string; accessLevel: "project" };
    };
  }) => {
    const { userId } = await authorizeRequestOrThrow(auth.scope.projectId);

    const result = await ConversationService.getConversation({
      userId,
      conversationId: query.conversationId,
      include: query.include,
    });

    if (!result) {
      throw new LangfuseNotFoundError("Conversation not found");
    }

    return result;
  },

  createConversation: async ({ body }: { body: CreateConversationInput }) => {
    const { userId } = await authorizeRequestOrThrow(body.projectId);

    const conversation = await ConversationService.create({
      userId,
      startedAt: new Date(),
    });

    return conversation;
  },

  createMessage: async ({ body }: { body: CreateMessageInput }) => {
    const { userId } = await authorizeRequestOrThrow(body.projectId);

    try {
      return MessageService.createAndFetchAiMessage({
        userId,
        projectId: body.projectId,
        conversationId: body.conversationId,
        content: body.content,
      });
    } catch (error) {
      logger.error("Assistant create message error", error);

      throw new InternalServerError(
        "Failed to process message. Please try again.",
      );
    }
  },
};
