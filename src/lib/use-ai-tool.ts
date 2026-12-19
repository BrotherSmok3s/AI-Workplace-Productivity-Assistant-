import { useMutation } from "@tanstack/react-query";
import { useRef, useState } from "react";

import type { AiResult } from "./ai-schemas";
import type { ToolId } from "./tools";
import { recordUsage } from "./usage-store";

/**
 * Runs one AI tool: keeps the editable result, the error to show, and the last
 * request so "Regenerate" can repeat it.
 */
export function useAiTool<Input, Output>(options: {
  tool: ToolId;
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
