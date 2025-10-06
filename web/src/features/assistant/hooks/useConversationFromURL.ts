import { useRouter } from "next/router";

export default function useConversationIdFromURL() {
  const router = useRouter();

  return router.query.conversationId as string | undefined;
}
