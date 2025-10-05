import React, { useEffect, useRef } from "react";

import { LoaderCircle, MenuIcon } from "lucide-react";

import { ChatInput } from "@/src/features/assistant/components/ChatInput";
import { ChatMessage } from "@/src/features/assistant/components/ChatMessage";
import { Sender, type Conversations } from "@langfuse/shared";
import type { Message } from "@/src/features/assistant/types";

type AssistantChatContentProps = {
  conversation?: Conversations;
  messages: Message[];
  isMessagePending: boolean;
  handleSendMessage: (content: string) => void;
  handleSidebarOpen: (isOpen: boolean) => void;
};

export default function AssistantChatContent({
  conversation,
  messages,
  isMessagePending,
  handleSendMessage,
  handleSidebarOpen,
}: AssistantChatContentProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const conversationId = conversation?.id;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <>
      <div className="mb-2 flex items-center justify-between md:hidden">
        <button onClick={() => handleSidebarOpen(true)}>
          <MenuIcon className="h-6 w-6" />
        </button>
        <span className="font-medium">Chat</span>
        <div className="w-6" />
      </div>

      <div
        className={`flex h-full flex-1 flex-col overflow-hidden bg-background transition-transform duration-300 ease-out ${
          conversationId ? "translate-y-0" : "-translate-y-10"
        }`}
      >
        {conversationId && (
          <div className="flex-1 overflow-y-auto py-3">
            <div className="mx-auto max-w-3xl">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  sender={message.sender}
                  content={message.content}
                  timestamp={message.timestamp}
                />
              ))}

              {isMessagePending && (
                <ChatMessage key="loading" sender={Sender.ASSISTANT} content="">
                  <LoaderCircle className="mr-1.5 h-5 w-5 animate-spin" />
                </ChatMessage>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>
        )}

        {!conversationId && (
          <div className="flex flex-1 flex-col items-center justify-center">
            <div className="mx-auto max-w-3xl py-4 text-center">
              Give me all your data!
            </div>

            <div className="mt-4 w-full max-w-3xl">
              <ChatInput
                onSendMessage={handleSendMessage}
                isActiveChat={false}
                disabled={isMessagePending}
              />
            </div>
          </div>
        )}

        {conversationId && (
          <ChatInput
            onSendMessage={handleSendMessage}
            isActiveChat={true}
            disabled={isMessagePending}
          />
        )}
      </div>
    </>
  );
}
