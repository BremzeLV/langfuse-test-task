import React from "react";

import Page from "@/src/components/layouts/page";
import { useRouter } from "next/router";
import { api } from "@/src/utils/api";
import AssistantChat from "@/src/features/assistant/components/AssistantChat";
import AssistantChatSpashScreen from "@/src/features/assistant/components/AssistantChatSpashScreen";
import Header from "@/src/components/layouts/header";
import { Alert, AlertDescription, AlertTitle } from "@/src/components/ui/alert";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";

export default function Assistant() {
  const router = useRouter();

  let { conversationId, projectId } = router.query as {
    conversationId: string;
    projectId: string;
  };

  const hasAccess = useHasProjectAccess({
    projectId,
    scope: "assistant:CUD",
  });

  const hasConfiguredModels = api.assistant.hasConfiguredModels.useQuery({
    projectId,
  }).data;

  if (!hasAccess) {
    return (
      <div className="m-4">
        <Header title="Assistant" />
        <Alert>
          <AlertTitle>Access Denied</AlertTitle>
          <AlertDescription>
            You do not have permission to view Assistant.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <Page
      headerProps={{
        title: "Assistant",
        help: {
          description: "Assistant helps you with your needs. Ask anything!",
        },
      }}
    >
      {!hasConfiguredModels ? (
        <AssistantChatSpashScreen projectId={projectId} />
      ) : (
        <AssistantChat projectId={projectId} conversationId={conversationId} />
      )}
    </Page>
  );
}
