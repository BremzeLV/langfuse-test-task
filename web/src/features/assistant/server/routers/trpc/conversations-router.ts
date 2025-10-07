import { z } from "zod/v4";
import {
  createTRPCRouter,
  protectedProjectProcedure,
} from "@/src/server/api/trpc";

import { logger } from "@langfuse/shared/src/server";
import { TRPCError } from "@trpc/server";
import { MessageService, ConversationService } from "@/src/features/assistant";
import { throwIfNoProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import {
  ListConversationInputSchema,
  ListConversationResponseSchema,
  GetConversationInputSchema,
  CreateConversationInputSchema,
  CreateConversationResponseSchema,
  GetConversationResponseSchema,
  CreateMessageResponseSchema,
  CreateMessageInputSchema,
} from "@/src/features/assistant/server/routers/types";

export const conversationsRouter = createTRPCRouter({
  listConversations: protectedProjectProcedure
    .input(ListConversationInputSchema)
    .output(ListConversationResponseSchema)
    .query(async ({ ctx, input }) => {
      throwIfNoProjectAccess({
        session: ctx.session,
        projectId: input.projectId,
        scope: "assistant:CUD",
      });

      const result = await ConversationService.listConversations({
        userId: ctx.session.user.id,
        include: input.include,
      });

      return result;
    }),

  getConversation: protectedProjectProcedure
    .input(GetConversationInputSchema)
    .output(GetConversationResponseSchema)
    .query(async ({ ctx, input }) => {
      throwIfNoProjectAccess({
        session: ctx.session,
        projectId: input.projectId,
        scope: "assistant:CUD",
      });

      const conversation = await ConversationService.getConversation({
        conversationId: input.conversationId,
        userId: ctx.session.user.id,
        include: input.include,
      });

      if (!conversation) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Conversation not found",
        });
      }

      return conversation;
    }),

  createConversation: protectedProjectProcedure
    .input(CreateConversationInputSchema)
    .output(CreateConversationResponseSchema)
    .mutation(async ({ ctx, input }) => {
      throwIfNoProjectAccess({
        session: ctx.session,
        projectId: input.projectId,
        scope: "assistant:CUD",
      });

      const conversation = await ConversationService.create({
        userId: ctx.session.user.id,
        startedAt: new Date(),
      });

      return conversation;
    }),

  createMessage: protectedProjectProcedure
    .input(CreateMessageInputSchema)
    .output(CreateMessageResponseSchema)
    .mutation(async ({ ctx, input }) => {
      throwIfNoProjectAccess({
        session: ctx.session,
        projectId: input.projectId,
        scope: "assistant:CUD",
      });

      try {
        return MessageService.createAndFetchAiMessage({
          userId: ctx.session.user.id,
          projectId: input.projectId,
          conversationId: input.conversationId,
          content: input.content,
        });
      } catch (error) {
        logger.error("Assistant create message error", error);

        if (error instanceof TRPCError) {
          throw error;
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to process message. Please try again.",
          cause: error,
        });
      }
    }),
});
