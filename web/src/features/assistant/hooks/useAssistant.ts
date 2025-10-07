import { useCallback, useEffect, useState } from "react";
import { createId as createCuid } from "@paralleldrive/cuid2";
import { Sender } from "@langfuse/shared";

import { type Message } from "@/src/features/assistant/types";
import { api } from "@/src/utils/api";
import useProjectIdFromURL from "@/src/hooks/useProjectIdFromURL";
import useConversationIdFromURL from "@/src/features/assistant/hooks/useConversationFromURL";
import { type ConversationsDomain } from "@/src/features/assistant/server/services/ConversationService";
import omit from "lodash/omit";

export default function useAssistant() {
  const utils = api.useUtils();

  const conversationId = useConversationIdFromURL();
  const projectId = useProjectIdFromURL();

  if (!projectId) throw new Error("Project ID is missing");

  const [messages, setMessages] = useState<Message[]>([]);
  const [conversation, setConversation] = useState<ConversationsDomain | null>(
    null,
  );

  const conversationQuery = api.conversations.getConversation.useQuery(
    {
      projectId,
      conversationId: conversationId!,
      include: { messages: true },
    },
    { enabled: !!conversationId },
  );

  useEffect(() => {
    if (conversationQuery.data) {
      setConversation(omit(conversationQuery.data, "messages"));
      setMessages(conversationQuery.data.messages || []);
    }
  }, [conversationQuery.data]);

  const createConversation = api.conversations.createConversation.useMutation();
  const createMessage = api.conversations.createMessage.useMutation();
  const hasConversationStarted = Boolean(conversation?.id);

  const sendMessage = useCallback(
    async (content: string) => {
      const tempMessage: Message = {
        id: createCuid(),
        conversationId: conversationId ?? "temp",
        content,
        sender: Sender.USER,
        timestamp: new Date(),
      };

      setMessages((prev) =>
        hasConversationStarted ? [...prev, tempMessage] : [tempMessage],
      );

      let activeConversationId = conversationId;
      if (!hasConversationStarted) {
        const createdConversation = await createConversation.mutateAsync({
          projectId,
        });

        if (createdConversation) {
          setConversation(createdConversation);
          setMessages([
            { ...tempMessage, conversationId: createdConversation.id },
          ]);

          activeConversationId = createdConversation.id;
        }
      }

      const { aiMessage } = await createMessage.mutateAsync({
        conversationId: activeConversationId!,
        projectId,
        content,
      });

      await utils.conversations.listConversations.invalidate();

      setMessages((prev) => [...prev, aiMessage]);
    },
    [
      conversationId,
      projectId,
      createConversation,
      createMessage,
      hasConversationStarted,
      utils,
    ],
  );

  const resetAssistant = useCallback(async () => {
    setMessages([]);
    setConversation(null);
    await utils.conversations.getConversation.invalidate();
  }, [utils]);

  const historicalConversationsQuery =
    api.conversations.listConversations.useQuery({
      projectId,
      include: {
        messages: {
          take: 1,
          orderBy: { timestamp: "asc" },
        },
      },
    });

  return {
    messages,
    conversation,

    isCreateMessagePending: createMessage.isPending,
    isHistoryPending: historicalConversationsQuery.isPending,

    history: historicalConversationsQuery.data ?? [],
    hasHistory: Boolean(historicalConversationsQuery.data?.length),

    sendMessage,
    resetAssistant,
  };
}
