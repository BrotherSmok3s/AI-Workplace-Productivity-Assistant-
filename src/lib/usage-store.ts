import { createLocalStore } from "./local-store";
import type { ToolId } from "./tools";

export type UsageEntry = { id: string; tool: ToolId; title: string; at: number };
export type Usage = { counts: Record<ToolId, number>; recent: UsageEntry[] };

const empty: Usage = {
  counts: { email: 0, meeting: 0, planner: 0, research: 0, chat: 0 },
  recent: [],
};

export const usageStore = createLocalStore<Usage>(
  "awpa.usage.v1",
  empty,
  (v) => typeof v === "object" && v !== null && "counts" in v && "recent" in v,
);

/** Call from an event or a finished request, never during render. */
export function recordUsage(tool: ToolId, title: string) {
  usageStore.update((previous) => ({
    counts: { ...empty.counts, ...previous.counts, [tool]: (previous.counts[tool] ?? 0) + 1 },
    // Chat content is never kept, so a chat reply only raises its counter.
    recent:
      tool === "chat"
        ? previous.recent
        : [
            {
              id: crypto.randomUUID(),
              tool,
              title: title.trim().slice(0, 90) || "Untitled",
              at: Date.now(),
            },
            ...previous.recent,
          ].slice(0, 8),
  }));
}

export function clearUsage() {
  usageStore.set(empty);
}
