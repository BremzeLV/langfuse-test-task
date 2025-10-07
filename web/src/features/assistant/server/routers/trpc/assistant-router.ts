import { z } from "zod/v4";
import {
  protectedProjectProcedure,
  createTRPCRouter,
} from "@/src/server/api/trpc";
import { throwIfNoProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import LLMService from "@/src/features/assistant/server/services/LLMService/LLMService";

const HasConfiguredModelsInput = z.object({
  projectId: z.string(),
});

export const assistantRouter = createTRPCRouter({
  hasConfiguredModels: protectedProjectProcedure
    .input(HasConfiguredModelsInput)
    .query(async ({ ctx, input }) => {
      throwIfNoProjectAccess({
        session: ctx.session,
        projectId: input.projectId,
        scope: "llmApiKeys:read",
      });

      const result = await LLMService.hasConfiguredModels(input.projectId);

      return result;
    }),
});
