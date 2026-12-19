import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CalendarClock, Sparkle } from "lucide-react";
import { useState, type FormEvent } from "react";

import {
  EditableList,
  EditableText,
  FieldError,
  PageShell,
  Panel,
  replaceAt,
  ResultPanel,
  SectionTitle,
  ToolColumns,
} from "@/components/tool-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  firstIssue,
  plannerInputSchema,
  plannerModes,
  type Level,
  type PlannerOutput,
} from "@/lib/ai-schemas";
import { generatePlan } from "@/lib/ai.functions";
import { todayLabel, useAiTool } from "@/lib/use-ai-tool";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/planner")({
  head: () => ({
    meta: [
      { title: "AI Task Planner — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content:
          "List your tasks and get them prioritised by urgency and importance, then laid out as a daily or weekly schedule in time blocks.",
      },
      { property: "og:title", content: "AI Task Planner" },
      {
        property: "og:description",
        content:
          "Prioritised daily and weekly schedules with time blocks, built from your task list.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PlannerPage,
});

const levelStyle: Record<Level, string> = {
  high: "bg-primary text-primary-foreground border-primary",
  medium: "bg-secondary text-foreground border-foreground/30",
  low: "bg-transparent text-muted-foreground border-border",
};
const kindStyle: Record<PlannerOutput["days"][number]["blocks"][number]["kind"], string> = {
  focus: "border-l-foreground bg-card",
  meeting: "border-l-foreground/60 bg-card",
  admin: "border-l-foreground/30 bg-card",
  break: "border-l-border border-dashed bg-muted text-muted-foreground",
};

function LevelBadge({ label, level }: { label: string; level: Level }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
        levelStyle[level],
      )}
    >
      {label}: {level}
    </span>
  );
}

function toText(p: PlannerOutput): string {
  return [
    p.overview,
    "",
    "Priorities",
    ...p.priorities.map(
      (x, i) =>
        `${i + 1}. ${x.task} (urgency: ${x.urgency}, importance: ${x.importance}) — ${x.reason}`,
    ),
    ...p.days.flatMap((day) => [
      "",
      day.label,
      ...day.blocks.map((b) => `${b.start}–${b.end}  ${b.title}`),
    ]),
    "",
    "Tips",
    ...p.tips.map((tip) => `- ${tip}`),
  ].join("\n");
}

function PlannerPage() {
  const [tasks, setTasks] = useState("");
  const [mode, setMode] = useState<(typeof plannerModes)[number]>("daily");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [formError, setFormError] = useState<string | null>(null);
  const tool = useAiTool({
    tool: "planner",
    call: useServerFn(generatePlan),
    titleOf: (output: PlannerOutput) =>
      output.days.length > 1 ? "Weekly plan" : `Plan for ${output.days[0]?.label ?? "today"}`,
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = plannerInputSchema.safeParse({
      tasks,
      mode,
      startTime,
      endTime,
      today: todayLabel(),
    });
    if (!parsed.success) return setFormError(firstIssue(parsed.error));
    setFormError(null);
    tool.run(parsed.data);
  };

  const p = tool.result;

  return (
    <PageShell
      icon={CalendarClock}
      title="AI Task Planner"
      description="List everything on your plate. The planner ranks it by urgency and importance, then fits it into your working hours."
    >
      <ToolColumns>
        <Panel className="p-5">
          <form onSubmit={submit} className="space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="tasks">Tasks and commitments</Label>
              <Textarea
                id="tasks"
                value={tasks}
                onChange={(event) => setTasks(event.target.value)}
                placeholder={
                  "One per line. Add deadlines or fixed times if you have them, e.g.\nFinish Q3 budget report — due Friday\nTeam stand-up at 10:00 (30 min)\nReview Sam's pull request\nPrepare client demo for Thursday"
                }
                rows={9}
                maxLength={8000}
                aria-invalid={formError !== null}
                aria-describedby="planner-error"
              />
            </div>
            <div className="space-y-2">
              <Label id="mode-label">Plan for</Label>
              <ToggleGroup
                type="single"
                variant="outline"
                value={mode}
                onValueChange={(value) => {
                  const next = plannerModes.find((option) => option === value);
                  if (next) setMode(next);
                }}
                aria-labelledby="mode-label"
                className="grid w-full grid-cols-2"
              >
                <ToggleGroupItem
                  value="daily"
                  className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                >
                  Today
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="weekly"
                  className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                >
                  This week
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="start">Day starts</Label>
                <Input
                  id="start"
                  type="time"
                  value={startTime}
                  onChange={(event) => setStartTime(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end">Day ends</Label>
                <Input
                  id="end"
                  type="time"
                  value={endTime}
                  onChange={(event) => setEndTime(event.target.value)}
                />
              </div>
            </div>
            <FieldError id="planner-error" message={formError} />
            <Button type="submit" className="w-full" disabled={tool.isPending}>
              <Sparkle />
              {tool.isPending ? "Planning…" : "Build my schedule"}
            </Button>
          </form>
        </Panel>

        <ResultPanel
          title="Schedule"
          isPending={tool.isPending}
          error={tool.error}
          hasResult={p !== null}
          getCopyText={() => (p ? toText(p) : "")}
          onRegenerate={tool.regenerate}
          loadingLabel="Prioritising and scheduling…"
          emptyIcon={CalendarClock}
          emptyTitle="Your schedule will appear here"
          emptyText="Add your tasks and working hours to get a prioritised plan in time blocks."
        >
          {p ? (
            <div className="space-y-6">
              <EditableText
                label="Plan overview"
                value={p.overview}
                onChange={(overview) => tool.setResult({ ...p, overview })}
              />

              <div>
                <SectionTitle count={p.priorities.length}>Priorities</SectionTitle>
                <ol className="space-y-2">
                  {p.priorities.map((item, index) => (
                    <li
                      key={index}
                      className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-lg border bg-background px-4 py-3"
                    >
                      <span className="mt-1 font-mono text-xs text-muted-foreground">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <EditableText
                          label={`Priority ${index + 1}`}
                          value={item.task}
                          onChange={(task) =>
                            tool.setResult({
                              ...p,
                              priorities: replaceAt(p.priorities, index, { ...item, task }),
                            })
                          }
                          className="font-medium"
                        />
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          <LevelBadge label="Urgency" level={item.urgency} />
                          <LevelBadge label="Importance" level={item.importance} />
                        </div>
                        <p className="mt-1.5 text-xs text-muted-foreground">{item.reason}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {p.days.map((day, dayIndex) => (
                <div key={dayIndex}>
                  <SectionTitle count={day.blocks.length}>{day.label}</SectionTitle>
                  <ol className="space-y-1.5">
                    {day.blocks.map((block, blockIndex) => (
                      <li
                        key={blockIndex}
                        className={cn(
                          "grid grid-cols-[4.75rem_minmax(0,1fr)_auto] items-center gap-3 rounded-md border border-l-4 py-1.5 pr-3 pl-3",
                          kindStyle[block.kind],
                        )}
                      >
                        <span className="font-mono text-xs leading-tight">
                          {block.start}
                          <span className="block text-muted-foreground">{block.end}</span>
                        </span>
                        <EditableText
                          label={`${day.label} block ${blockIndex + 1}`}
                          value={block.title}
                          onChange={(title) =>
                            tool.setResult({
                              ...p,
                              days: replaceAt(p.days, dayIndex, {
                                ...day,
                                blocks: replaceAt(day.blocks, blockIndex, { ...block, title }),
                              }),
                            })
                          }
                        />
                        <span className="text-[11px] tracking-wide text-muted-foreground uppercase">
                          {block.kind}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}

              <div>
                <SectionTitle>Tips</SectionTitle>
                <EditableList
                  label="Tip"
                  items={p.tips}
                  onChange={(tips) => tool.setResult({ ...p, tips })}
                  emptyText="No extra tips for this plan."
                />
              </div>
            </div>
          ) : null}
        </ResultPanel>
      </ToolColumns>
    </PageShell>
  );
}
