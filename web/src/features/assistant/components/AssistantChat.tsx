import React, { useEffect, useState } from "react";

import { useRouter } from "next/router";
import { api } from "@/src/utils/api";
import { Sender } from "@langfuse/shared";
import { createId as createCuid } from "@paralleldrive/cuid2";
import type { Message } from "@/src/features/assistant/types";
import AssistantChatSidebar from "@/src/features/assistant/components/AssistantChatSidebar";
import { Alert, AlertTitle } from "@/src/components/ui/alert";
import AssistantChatContent from "@/src/features/assistant/components/AssistantChatContent";
import { cn } from "@/src/utils/tailwind";

export type AssistantChatProps = {
  projectId: string;
  conversationId?: string;
};

export default function AssistantChat({
  projectId,
  conversationId,
}: AssistantChatProps) {
  const router = useRouter();
  const utils = api.useUtils();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const { data: conversation, isFetched: isConversationFetched } =
    api.conversations.getConversation.useQuery(
      {
        projectId,
        conversationId: conversationId!,
        include: {
          messages: true,
        },
      },
      { enabled: !!conversationId },
    );

  useEffect(() => {
    if (conversation?.messages) {
      setMessages(conversation.messages);
    }
  }, [conversation?.messages, isConversationFetched]);

  const createConversationMutation =
    api.conversations.createConversation.useMutation();
  const createMessageMutation = api.conversations.createMessage.useMutation();

  const hasHistory = Boolean(
    api.conversations.listConversations.useQuery({ projectId }).data?.length,
  );

  const handleSendMessage = async (content: string) => {
    let newConversation = false;

    setMessages((prev) => [
      ...(conversationId ? prev : []), // need to refresh with empty list for new convo
      {
        id: createCuid(),
        conversationId,
        content,
        sender: Sender.USER,
        timestamp: new Date(),
      },
    ]);

    if (!conversationId) {
      conversationId = await createConversationMutation.mutateAsync({
        projectId,
      });

      router.replace(
        `/project/${projectId}/assistant/conversation/${conversationId}`,
        undefined,
        {
          shallow: true,
        },
      );

      newConversation = true;
    }

    const { aiMessage } = await createMessageMutation.mutateAsync({
      conversationId,
      projectId,
      content,
    });

    if (newConversation) {
      await utils.conversations.listConversations.invalidate();
    }

    setMessages((prev) => [...prev, aiMessage]);
  };

  const handleNewConversation = async () => {
    router.replace(`/project/${projectId}/assistant`, undefined, {
      shallow: true,
    });

    setMessages([]);
    setIsSidebarOpen(false);

    await utils.conversations.getConversation.invalidate();
  };

  return (
    <>
      <div className="grid flex-1 grid-cols-4 gap-4 overflow-hidden px-3 md:grid-cols-4">
        <AssistantChatSidebar
          projectId={projectId}
          conversationId={conversationId}
          hasHistory={hasHistory}
          isSidebarOpen={isSidebarOpen}
          handleSidebarOpen={setIsSidebarOpen}
          handleNewConversation={handleNewConversation}
        />

        <div
          className={cn(
            "col-span-4 mt-3 flex max-h-full min-h-0 flex-col",
            hasHistory ? "md:col-span-3" : "md:col-span-4",
          )}
        >
          {conversationId && !conversation && isConversationFetched ? (
            <Alert variant="destructive">
              <AlertTitle>Conversation was not found</AlertTitle>
            </Alert>
          ) : (
            <AssistantChatContent
              conversation={conversation}
              messages={messages}
              handleSendMessage={handleSendMessage}
              handleSidebarOpen={setIsSidebarOpen}
              isMessagePending={createMessageMutation.isPending}
            />
          )}
        </div>
      </div>
    </>
  );
}
