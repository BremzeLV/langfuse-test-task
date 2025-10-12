import React from "react";

import Page from "@/src/components/layouts/page";
import { api } from "@/src/utils/api";
import AssistantChat from "@/src/features/assistant/components/AssistantChat";
import AssistantChatSpashScreen from "@/src/features/assistant/components/AssistantChatSpashScreen";
import Header from "@/src/components/layouts/header";
import { Alert, AlertDescription, AlertTitle } from "@/src/components/ui/alert";
import { useHasProjectAccess } from "@/src/features/rbac/utils/checkProjectAccess";
import useProjectIdFromURL from "@/src/hooks/useProjectIdFromURL";
import { AssistantProvider } from "@/src/features/assistant/components/AssistantProvider";

export default function Assistant() {
  const projectId = useProjectIdFromURL();
  const hasAccess = useHasProjectAccess({
    projectId,
    scope: "assistant:CUD",
  });

  const hasConfiguredModels = api.assistant.hasConfiguredModels.useQuery({
    projectId: projectId!,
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
        <AssistantChatSpashScreen />
      ) : (
        <AssistantProvider>
          <AssistantChat projectId={projectId!} />
        </AssistantProvider>
      )}
    </Page>
  );
}
