import { api } from "@/src/utils/api";
import { useRouter } from "next/router";
import { Timeline, TimelineItem } from "@/src/components/ui/timeline";
import { LocalIsoDate } from "@/src/components/LocalIsoDate";
import { LoaderCircle } from "lucide-react";

export type ConversationHistoryProps = {
  projectId: string;
  selectedConversationId?: string;
  onClick: () => void;
};

export function ConversationsHistory({
  onClick,
  selectedConversationId,
  projectId,
}: ConversationHistoryProps) {
  const router = useRouter();

  const conversations = api.conversations.listConversations.useQuery({
    projectId,
    include: {
      messages: {
        take: 1,
        orderBy: {
          timestamp: "asc",
        },
      },
    },
  });

  const handleConversationChange = (conversationId: string) => {
    router.push(
      `/project/${projectId}/assistant/conversation/${conversationId}`,
    );
    onClick();
  };

  return (
    <Timeline>
      {conversations.isPending && (
        <LoaderCircle className="mr-1.5 h-5 w-5 animate-spin" />
      )}

      {conversations.data?.map((conversation) => (
        <TimelineItem
          key={conversation.id}
          isActive={conversation.id === selectedConversationId}
          onClick={() => handleConversationChange(conversation.id)}
        >
          <div
            className="items-start gap-1 space-y-1 rounded-none"
            style={{
              cursor: "pointer",
            }}
          >
            <div className="flex flex-wrap items-start gap-1 truncate text-xs">
              {conversation.messages?.[0]?.content ?? "No messages yet"}
            </div>

            <div className="grid w-full grid-cols-1 items-start justify-between gap-1 md:grid-cols-[1fr,auto]">
              <div className="flex flex-wrap gap-1 text-xs text-muted-foreground">
                <LocalIsoDate date={conversation.startedAt} />
              </div>
            </div>
          </div>
        </TimelineItem>
      ))}
    </Timeline>
  );
}
