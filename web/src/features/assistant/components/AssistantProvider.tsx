import useAssistant from "@/src/features/assistant/hooks/useAssistant";
import { createContext, useContext, type ReactNode } from "react";

const AssistantContext = createContext<ReturnType<typeof useAssistant> | null>(
  null,
);

export function AssistantProvider({ children }: { children: ReactNode }) {
  const assistant = useAssistant();

  return (
    <AssistantContext.Provider value={assistant}>
      {children}
    </AssistantContext.Provider>
  );
}

export function useAssistantContext() {
  const context = useContext(AssistantContext);
  if (!context) {
    throw new Error(
      "useAssistantContext must be used within an AssistantProvider",
    );
  }
  return context;
}
