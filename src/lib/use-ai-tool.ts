import { useMutation } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { toast } from "sonner";

import type { AiResult } from "./ai-schemas";
import type { ToolId } from "./tools";
import { recordUsage } from "./usage-store";

const doneMessages: Record<Exclude<ToolId, "chat">, string> = {
  email: "Your email draft is ready",
  meeting: "Your meeting summary is ready",
  planner: "Your plan is ready",
  research: "Your research brief is ready",
};

/**
 * Runs one AI tool: keeps the editable result, the error to show, and the last
 * request so "Regenerate" can repeat it.
 */
export function useAiTool<Input, Output>(options: {
  tool: Exclude<ToolId, "chat">;
  call: (args: { data: Input }) => Promise<AiResult<Output>>;
  titleOf: (output: Output) => string;
}) {
  const [result, setResult] = useState<Output | null>(null);
  const [error, setError] = useState<string | null>(null);
  const lastInput = useRef<Input | null>(null);

  const mutation = useMutation({
    mutationFn: (input: Input) => options.call({ data: input }),
    onMutate: () => setError(null),
    onSuccess: (response) => {
      if (response.ok) {
        setResult(response.data);
        recordUsage(options.tool, options.titleOf(response.data));
        toast.success(doneMessages[options.tool]);
      } else {
        setError(response.error);
      }
    },
    onError: () =>
      setError("Something went wrong while contacting the AI service. Please try again."),
  });

  return {
    result,
    setResult,
    error,
    isPending: mutation.isPending,
    run: (input: Input) => {
      lastInput.current = input;
      mutation.mutate(input);
    },
    regenerate: () => {
      if (lastInput.current !== null) mutation.mutate(lastInput.current);
    },
  };
}

export function todayLabel(): string {
  return new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
