import { test, expect, type Page } from "@playwright/test";
import { prisma } from "@langfuse/shared/src/db";
import { getDisplaySecretKey } from "@/src/features/llm-api-key/server/router";
import { encrypt } from "@langfuse/shared/encryption";
import { LLMAdapter } from "@langfuse/shared";
import { randomUUID } from "crypto";

const cleanUpConsoleEventListeners = (page: Page) => {
  page.removeAllListeners("pageerror");
  page.removeAllListeners("console");
};

test.describe("Assistant page", () => {
  test(`Send message to assistant`, async ({ page }) => {
    const userInput = "This is an input form USER";
    const aiResponse = "Ai response";

    mockLLMresponse(page, aiResponse);

    await signin(page);

    await page.waitForTimeout(2000);

    const projectId = await getProjectId("demo@langfuse.com");

    await createLLMAPIKey(projectId);

    await page.goto(`/project/${projectId}/assistant`, {
      waitUntil: "networkidle",
    });

    await page.waitForTimeout(2000);

    // Initial text to start conversation and get conversation loaded.
    // As we mock LLM call it refreshes the state and removes messages from react state.
    await page.fill("textarea", "starts conversation");
    await page.click('button[type="submit"]');
    await page.waitForTimeout(2000);

    await page.fill("textarea", userInput);
    await page.click('button[type="submit"]');

    await expect(page.getByText(userInput)).toBeVisible();
    await expect(page.getByText(aiResponse)).toBeVisible();

    cleanUpConsoleEventListeners(page);
  });
});

const signin = async (page: Page) => {
  await page.goto("/auth/sign-in");
  await page.fill('input[name="email"]', "demo@langfuse.com");
  await page.fill('input[type="password"]', "password");
  await page.click('button[data-testid="submit-email-password-sign-in-form"]');
  await page.waitForTimeout(2000);
  await expect(page).toHaveURL("/");
};

const getProjectId = async (email: string) => {
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      organizationMemberships: {
        include: {
          organization: {
            include: {
              projects: true,
            },
          },
        },
      },
    },
  });

  const projectId =
    user?.organizationMemberships[0].organization.projects[0].id;

  if (!projectId) {
    throw new Error("Project ID not found");
  }

  return projectId;
};

const createLLMAPIKey = async (projectId: string) => {
  await prisma.llmApiKeys.create({
    data: {
      projectId,
      secretKey: encrypt("secret-key"),
      extraHeaders: null,
      extraHeaderKeys: ["Authorization"],
      adapter: LLMAdapter.OpenAI,
      displaySecretKey: getDisplaySecretKey("secret-key"),
      provider: randomUUID(),
      baseURL: "https://openai.com/v1",
      withDefaultModels: true,
      customModels: [],
      config: {},
    },
  });
};

const mockLLMresponse = (page: Page, responseText: string) => {
  page.route("**/api/trpc/conversations.createMessage", (route) =>
    route.fulfill({
      status: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        result: {
          data: {
            json: {
              message: {
                id: "cmgh5god4000h3o535886ai4c",
                conversationId: "cmgh5gigm000b3o53l2wxrbc9",
                userId: "user-1",
                sender: "USER",
                content: "",
                timestamp: "2025-10-07T22:47:08.632Z",
              },
              aiMessage: {
                id: "cmgh5grcw000j3o536efzs5o1",
                conversationId: "cmgh5gigm000b3o53l2wxrbc9",
                userId: "user-1",
                sender: "ASSISTANT",
                content: responseText,
                timestamp: "2025-10-07T22:47:12.512Z",
              },
            },
            meta: {
              values: {
                "message.timestamp": ["Date"],
                "aiMessage.timestamp": ["Date"],
              },
            },
          },
        },
      }),
    }),
  );
};
