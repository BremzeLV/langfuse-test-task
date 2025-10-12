import React from "react";

import { PlusIcon } from "lucide-react";
import Link from "next/link";

import { SplashScreen } from "@/src/components/ui/splash-screen";
import { Button } from "@/src/components/ui/button";
import useProjectIdFromURL from "@/src/hooks/useProjectIdFromURL";

export type AssistantChatSpashScreenProps = {
  projectId: string;
};

export default function AssistantChatSpashScreen() {
  const projectId = useProjectIdFromURL();

  return (
    <SplashScreen
      title="No OpenAi LLM connection configured"
      description={
        "Please configure at least one OpenAi LLM Connection in your project settings. If multiple configurations are set, the first one will be used."
      }
      primaryAction={{
        label: "Configure LLM connection",
        component: (
          <Button
            className="fr h-6 w-6 w-fit shrink-0 px-1 px-3 md:h-8"
            asChild
          >
            <Link href={`/project/${projectId}/settings/llm-connections`}>
              <PlusIcon className="mr-2 h-4 w-4" aria-hidden="true" />
              Configure LLM Connections
            </Link>
          </Button>
        ),
      }}
    />
  );
}
