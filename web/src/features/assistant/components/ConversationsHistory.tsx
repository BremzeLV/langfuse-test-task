import { useRouter } from "next/router";
import { Timeline, TimelineItem } from "@/src/components/ui/timeline";
import { LocalIsoDate } from "@/src/components/LocalIsoDate";
import { LoaderCircle } from "lucide-react";
import { useAssistantContext } from "@/src/features/assistant/components/AssistantProvider";

export type ConversationHistoryProps = {
  projectId?: string;
  selectedConversationId?: string;
  onClick: () => void;
};

export function ConversationsHistory({
  onClick,
  selectedConversationId,
  projectId,
}: ConversationHistoryProps) {
  const router = useRouter();

  const { history, isHistoryPending } = useAssistantContext();

  const handleConversationChange = (conversationId: string) => {
    if (projectId) {
      router.push(
        `/project/${projectId}/assistant/conversation/${conversationId}`,
      );
    }

    onClick();
  };

  return (
    <Timeline>
      {isHistoryPending && (
        <LoaderCircle className="mr-1.5 h-5 w-5 animate-spin" />
      )}

      {history?.map((historicalConversation) => (
        <TimelineItem
          key={historicalConversation.id}
          isActive={historicalConversation.id === selectedConversationId}
          onClick={() => handleConversationChange(historicalConversation.id)}
        >
          <div
            className="items-start gap-1 space-y-1 rounded-none"
            style={{
              cursor: "pointer",
            }}
          >
            <div className="flex flex-wrap items-start gap-1 truncate text-xs">
              {historicalConversation.messages?.[0]?.content ??
                "No messages yet"}
            </div>

            <div className="grid w-full grid-cols-1 items-start justify-between gap-1 md:grid-cols-[1fr,auto]">
              <div className="flex flex-wrap gap-1 text-xs text-muted-foreground">
                <LocalIsoDate date={historicalConversation.startedAt} />
              </div>
            </div>
          </div>
        </TimelineItem>
      ))}
    </Timeline>
  );
}
