import { type MessageDomain } from "@/src/features/assistant";

export type Message = Pick<
  MessageDomain,
  "sender" | "content" | "timestamp"
> & {
  id?: MessageDomain["id"];
  conversationId?: MessageDomain["conversationId"];
};
