/** @jest-environment node */

import type { Session } from "next-auth";
import { pruneDatabase } from "@/src/__tests__/test-utils";
import { LLMAdapter } from "@langfuse/shared";
import { prisma } from "@langfuse/shared/src/db";
import { appRouter } from "@/src/server/api/root";
import { createInnerTRPCContext } from "@/src/server/api/trpc";

describe("assistant trpc", () => {
  const projectId = "7a88fb47-b4e2-43b8-a06c-a5ce950dc53a";

  beforeEach(async () => await pruneDatabase());

  const session: Session = {
    expires: "1",
    user: {
      id: "user-1",
      name: "Demo User",
      canCreateOrganizations: true,
      organizations: [
        {
          id: "seed-org-id",
          role: "OWNER",
          plan: "cloud:hobby",
          cloudConfig: undefined,
          name: "Test Organization",
          aiFeaturesEnabled: true,
          metadata: {},
          projects: [
            {
              id: projectId,
              role: "ADMIN",
              name: "Test Project",
              deletedAt: null,
              retentionDays: null,
              metadata: {},
            },
          ],
        },
      ],
      featureFlags: {
        templateFlag: true,
        excludeClickhouseRead: false,
      },
      admin: true,
    },
    environment: {} as any,
  };

  const ctx = createInnerTRPCContext({ session, headers: {} });
  const caller = appRouter.createCaller({ ...ctx, prisma });

  describe("hasConfiguredModels", () => {
    it("should return false when no llm models configured", async () => {
      const hasConfiguredModels = await caller.assistant.hasConfiguredModels({
        projectId,
      });

      expect(hasConfiguredModels).toBe(false);
    });

    it("should return true when llm model is configured", async () => {
      const secret = "test-secret";
      const provider = "openai";
      const adapter = LLMAdapter.OpenAI;
      const customModels = ["fancy-gpt-3.5-turbo"];
      const baseURL = "https://custom.openai.com/v1";
      const withDefaultModels = false;

      await caller.llmApiKey.create({
        projectId,
        secretKey: secret,
        provider,
        adapter,
        baseURL,
        customModels,
        withDefaultModels,
      });

      const hasConfiguredModels = await caller.assistant.hasConfiguredModels({
        projectId,
      });

      expect(hasConfiguredModels).toBe(true);
    });

    it("should throw if no access to project", async () => {
      const sessionWithoutAccess = structuredClone(session);
      sessionWithoutAccess.user!.admin = false;
      sessionWithoutAccess.user!.organizations[0].projects[0].id =
        "randomProjectId";

      const ctx = createInnerTRPCContext({
        session: sessionWithoutAccess,
        headers: {},
      });
      const caller = appRouter.createCaller({ ...ctx, prisma });

      await expect(
        caller.assistant.hasConfiguredModels({ projectId }),
      ).rejects.toThrow("User is not a member of this project");
    });
  });
});
