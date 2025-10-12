/** @jest-environment node */

import type { Session } from "next-auth";
import { pruneDatabase } from "@/src/__tests__/test-utils";
import { LLMAdapter, Sender } from "@langfuse/shared";
import { prisma } from "@langfuse/shared/src/db";
import { appRouter } from "@/src/server/api/root";
import { createInnerTRPCContext } from "@/src/server/api/trpc";
import LLMService from "@/src/features/assistant/server/services/LLMService/LLMService";
import { createOrgProjectAndApiKey } from "@langfuse/shared/src/server";
import { randomUUID } from "crypto";

describe("conversations trpc", () => {
  const projectId = randomUUID();

  beforeEach(async () => {
    jest.clearAllMocks();
    await pruneDatabase();
  });

  beforeAll(async () => {
    await createOrgProjectAndApiKey({ projectId });
  });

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

  const message = {
    id: "11",
    userId: session.user!.id,
    sender: Sender.USER,
    content: "Test message",
    timestamp: new Date(),
  };

  const conversation = {
    id: "1",
    userId: session.user!.id,
    startedAt: new Date(),
  };

  const ctx = createInnerTRPCContext({ session, headers: {} });
  const caller = appRouter.createCaller({ ...ctx, prisma });

  describe("listConversations", () => {
    it("should return list of conversations", async () => {
      await prisma.conversations.create({
        data: {
          ...conversation,
          messages: {
            create: message,
          },
        },
      });

      const result = await caller.conversations.listConversations({
        projectId,
        include: { messages: { take: 1, orderBy: { timestamp: "desc" } } },
      });

      expect(result).toEqual([
        {
          ...conversation,
          messages: [{ ...message, conversationId: "1" }],
        },
      ]);
    });
  });

  describe("getConversation", () => {
    it("should return conversation", async () => {
      await prisma.conversations.create({
        data: {
          ...conversation,
          messages: {
            create: message,
          },
        },
      });

      const result = await caller.conversations.getConversation({
        projectId,
        conversationId: conversation.id,
        include: { messages: true },
      });

      expect(result).toEqual({
        ...conversation,
        messages: [{ ...message, conversationId: "1" }],
      });
    });
  });

  describe("createConversation", () => {
    it("should create conversation", async () => {
      const conversation = await caller.conversations.createConversation({
        projectId,
      });

      const createdConversation = await prisma.conversations.findFirst({
        where: { id: conversation.id },
      });

      expect(createdConversation).toEqual(
        expect.objectContaining({
          userId: session.user!.id,
          startedAt: expect.any(Date),
        }),
      );
    });
  });

  describe("createMessage", () => {
    const aiContent = "Test ai text";
    const userContent = "Test user text";

    beforeEach(async () => {
      await caller.llmApiKey.create({
        projectId,
        secretKey: "test-secret",
        provider: "openai",
        adapter: LLMAdapter.OpenAI,
        baseURL: "https://custom.openai.com/v1",
        customModels: ["fancy-gpt-3.5-turbo"],
        withDefaultModels: false,
      });

      jest.spyOn(LLMService, "fetchLLM").mockResolvedValue(aiContent);
    });

    it("should call createMessage, call LLM and return both messages", async () => {
      const conversation = await caller.conversations.createConversation({
        projectId,
      });

      const message = await caller.conversations.createMessage({
        conversationId: conversation.id,
        projectId,
        content: userContent,
      });

      expect(message).toEqual({
        message: expect.objectContaining({ content: userContent }),
        aiMessage: expect.objectContaining({ content: aiContent }),
      });
    });

    it("should call createMessage, call LLM and return both messages", async () => {
      const conversation = await caller.conversations.createConversation({
        projectId,
      });

      const message = await caller.conversations.createMessage({
        conversationId: conversation.id,
        projectId,
        content: userContent,
      });

      expect(message).toEqual({
        message: expect.objectContaining({ content: userContent }),
        aiMessage: expect.objectContaining({ content: aiContent }),
      });
    });

    it("should throw if LLM call fails", async () => {
      jest
        .spyOn(LLMService, "fetchLLM")
        .mockRejectedValue(new Error("ai failed"));

      const conversation = await caller.conversations.createConversation({
        projectId,
      });

      await expect(
        caller.conversations.createMessage({
          conversationId: conversation.id,
          projectId,
          content: userContent,
        }),
      ).rejects.toThrow("Internal error");
    });

    it("should throw if no conversation is found", async () => {
      const randomConversationId = "randomId";

      jest
        .spyOn(LLMService, "fetchLLM")
        .mockRejectedValue(new Error("ai failed"));

      await expect(
        caller.conversations.createMessage({
          conversationId: randomConversationId,
          projectId,
          content: userContent,
        }),
      ).rejects.toThrow(
        `No conversation found with id: ${randomConversationId}`,
      );
    });
  });
});
