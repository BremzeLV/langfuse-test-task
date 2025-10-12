import React from "react";

import { cn } from "@/src/utils/tailwind";
import { Sender } from "@langfuse/shared";
import { LocalIsoDate } from "@/src/components/LocalIsoDate";

interface ChatMessageProps {
  sender: Sender;
  content: string;
  timestamp?: Date;
  children?: React.ReactNode;
  className?: string;
}

export const ChatMessage = ({
  sender,
  content,
  timestamp,
  children,
  className,
}: ChatMessageProps) => {
  return (
    <div
      className={cn(
        "flex w-full py-4",
        `${className}`,
        sender === Sender.USER ? "-mr-4 justify-end" : "-ml-4 justify-start",
      )}
    >
      <div className="max-w-[80%]">
        <div
          className={cn(
            "rounded-2xl rounded-br-none px-4 py-3",
            sender === Sender.USER ? "bg-muted shadow-sm" : "",
          )}
        >
          <p className="whitespace-pre-wrap text-sm">{content}</p>

          {children}
        </div>

        {timestamp && (
          <div
            className={cn(
              "mt-2 pl-4 text-[10px] text-muted-foreground",
              sender === Sender.USER ? "text-right" : "text-left",
            )}
          >
            <LocalIsoDate date={timestamp} />
          </div>
        )}
      </div>
    </div>
  );
};
