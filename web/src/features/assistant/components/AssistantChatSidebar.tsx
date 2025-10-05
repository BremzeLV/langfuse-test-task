import React from "react";

import { PlusIcon, XIcon } from "lucide-react";

import { ActionButton } from "@/src/components/ActionButton";
import { ConversationsHistory } from "@/src/features/assistant/components/ConversationsHistory";
import { cn } from "@/src/utils/tailwind";

type AssistantChatSidebarProps = {
  projectId: string;
  conversationId?: string;
  hasHistory: boolean;
  isSidebarOpen: boolean;
  handleSidebarOpen: (open: boolean) => void;
  handleNewConversation: () => void;
};

export default function AssistantChatSidebar({
  projectId,
  conversationId,
  hasHistory,
  isSidebarOpen,
  handleSidebarOpen,
  handleNewConversation,
}: AssistantChatSidebarProps) {
  return (
    <>
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 overflow-y-auto bg-background shadow-lg transition-transform duration-300 md:static md:z-auto md:w-auto md:translate-x-0",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full",
          hasHistory ? "" : "hidden",
        )}
      >
        <div className="flex flex-col gap-2 overflow-y-auto border-r pr-3 font-medium focus:outline-none focus-visible:outline-none">
          <div className="mt-3 flex items-center justify-between px-3">
            <span>History</span>

            <div className="flex items-center gap-2">
              <ActionButton
                icon={<PlusIcon className="h-4 w-4" aria-hidden="true" />}
                variant="default"
                onClick={() => handleNewConversation()}
                className="fr h-6 w-6 w-fit shrink-0 px-1 px-3 md:h-8"
              >
                New
              </ActionButton>

              <button
                className="md:hidden"
                onClick={() => handleSidebarOpen(false)}
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="flex flex-col overflow-y-auto px-3 pb-4">
            <ConversationsHistory
              projectId={projectId}
              selectedConversationId={conversationId}
              onClick={() => handleSidebarOpen(false)}
            />
          </div>
        </div>
      </div>

      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={() => handleSidebarOpen(false)}
        />
      )}
    </>
  );
}
