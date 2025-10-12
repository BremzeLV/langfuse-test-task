import {
  protectedProjectProcedure,
  createTRPCRouter,
} from "@/src/server/api/trpc";
import { throwIfNoProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import LLMService from "@/src/features/assistant/server/services/LLMService/LLMService";
import {
  HasConfiguredModelsInputSchema,
  HasConfiguredModelsOutputSchema,
} from "@/src/features/assistant/server/routers/types";

export const assistantRouter = createTRPCRouter({
  hasConfiguredModels: protectedProjectProcedure
    .input(HasConfiguredModelsInputSchema)
    .output(HasConfiguredModelsOutputSchema)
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
