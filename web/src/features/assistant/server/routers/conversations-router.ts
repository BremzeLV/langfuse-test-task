import { z } from "zod/v4";
import {
  createTRPCRouter,
  protectedProjectProcedure,
} from "@/src/server/api/trpc";

import { Sender } from "@langfuse/shared";

import { logger } from "@langfuse/shared/src/server";
import { TRPCError } from "@trpc/server";
import { MessageService, ConversationService } from "@/src/features/assistant";
import { throwIfNoProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import LLMService from "@/src/features/assistant/server/services/LLMService/LLMService";

const ListConversationInput = z.object({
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

const GetConversationInput = z.object({
  projectId: z.string(),
  conversationId: z.string(),
  include: z
    .object({
      messages: z.boolean().optional(),
    })
    .optional(),
});

const CreateMessageInput = z.object({
  conversationId: z.string(),
  projectId: z.string(),
  content: z.string(),
});

const CreateConversationInput = z.object({
  projectId: z.string(),
});

export const conversationsRouter = createTRPCRouter({
  listConversations: protectedProjectProcedure
    .input(ListConversationInput)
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
    .input(GetConversationInput)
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
    .input(CreateConversationInput)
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

      return conversation.id;
    }),

  createMessage: protectedProjectProcedure
    .input(CreateMessageInput)
    .mutation(async ({ ctx, input }) => {
      throwIfNoProjectAccess({
        session: ctx.session,
        projectId: input.projectId,
        scope: "assistant:CUD",
      });

      try {
        const conversation = await ConversationService.getConversation({
          conversationId: input.conversationId,
          userId: ctx.session.user.id,
        });
        if (!conversation) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: `No conversation found with id: ${input.conversationId}`,
          });
        }

        const message = await MessageService.create({
          conversationId: input.conversationId,
          userId: ctx.session.user.id,
          content: input.content,
          sender: Sender.USER,
          timestamp: new Date(),
        });

        const llmApiKey = await LLMService.findLLMKey(input.projectId);
        if (!llmApiKey) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: `No LLM API key found for project: ${input.projectId}.`,
          });
        }

        const responseContent = await LLMService.fetchLLM({
          userId: ctx.session.user.id,
          message: input,
          llmApiKey,
        });

        const aiMessage = await MessageService.create({
          conversationId: input.conversationId,
          userId: ctx.session.user.id,
          content: responseContent!,
          sender: Sender.ASSISTANT,
          timestamp: new Date(),
        });

        return { message, aiMessage };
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
