import React, { useState, useEffect } from "react";

import { useRouter } from "next/router";
import { cn } from "@/src/utils/tailwind";
import AssistantChatSidebar from "@/src/features/assistant/components/AssistantChatSidebar";
import AssistantChatContent from "@/src/features/assistant/components/AssistantChatContent";
import { useAssistantContext } from "@/src/features/assistant/components/AssistantProvider";

export type AssistantChatProps = {
  projectId: string;
};

export default function AssistantChat({ projectId }: AssistantChatProps) {
  const router = useRouter();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { conversation, hasHistory, resetAssistant } = useAssistantContext();

  useEffect(() => {
    if (conversation?.id) {
      router.replace(
        `/project/${projectId}/assistant/conversation/${conversation.id}`,
        undefined,
        {
          shallow: true,
        },
      );
    } else {
      router.replace(`/project/${projectId}/assistant`, undefined, {
        shallow: true,
      });

      resetAssistant();
    }
  }, [conversation?.id, projectId, resetAssistant, router]);

  return (
    <>
      <div className="grid flex-1 grid-cols-4 gap-4 overflow-hidden px-3 md:grid-cols-4">
        <AssistantChatSidebar
          isSidebarOpen={isSidebarOpen}
          handleSidebarOpen={setIsSidebarOpen}
        />

        <div
          className={cn(
            "col-span-4 mt-3 flex max-h-full min-h-0 flex-col",
            hasHistory ? "md:col-span-3" : "md:col-span-4",
          )}
        >
          <AssistantChatContent handleSidebarOpen={setIsSidebarOpen} />
        </div>
      </div>
    </>
  );
}
