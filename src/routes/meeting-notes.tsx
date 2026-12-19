import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, FileText, ListChecks, User } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { firstIssue, meetingInputSchema, type MeetingOutput } from "@/lib/ai-schemas";
import { summarizeMeetingNotes } from "@/lib/ai.functions";
import { todayLabel, useAiTool } from "@/lib/use-ai-tool";

export const Route = createFileRoute("/meeting-notes")({
  head: () => ({
    meta: [
      { title: "Meeting Notes Summarizer — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content:
          "Paste long meeting notes and get a concise summary with decisions, action items, owners and deadlines.",
      },
      { property: "og:title", content: "Meeting Notes Summarizer" },
      {
        property: "og:description",
        content: "Turn lengthy meeting notes into decisions, action items, owners and deadlines.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MeetingNotesPage,
});

function toText(m: MeetingOutput): string {
  const list = (items: string[]) =>
    items.length ? items.map((i) => `- ${i}`).join("\n") : "- None";
  return [
    m.title,
    "",
    m.summary,
    "",
    "Key points",
    list(m.keyPoints),
    "",
    "Decisions",
    list(m.decisions),
    "",
    "Action items",
    list(m.actionItems.map((a) => `${a.task} — Owner: ${a.owner} — Deadline: ${a.deadline}`)),
  ].join("\n");
}

function MeetingNotesPage() {
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const tool = useAiTool({
    tool: "meeting",
    call: useServerFn(summarizeMeetingNotes),
    titleOf: (output: MeetingOutput) => output.title,
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = meetingInputSchema.safeParse({ notes, today: todayLabel() });
    if (!parsed.success) return setFormError(firstIssue(parsed.error));
    setFormError(null);
    tool.run(parsed.data);
  };

  const m = tool.result;

  return (
    <PageShell
      icon={FileText}
      title="Meeting Notes Summarizer"
      description="Paste raw notes or a transcript. You'll get the short version plus who decided what and who owes what by when."
    >
      <ToolColumns>
        <Panel className="p-5">
          <form onSubmit={submit} className="space-y-4" noValidate>
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <Label htmlFor="notes">Meeting notes</Label>
                <span className="font-mono text-xs text-muted-foreground">
                  {notes.length.toLocaleString()} / 30,000
                </span>
              </div>
              <Textarea
                id="notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Paste your notes or transcript here, including names and any dates mentioned…"
                rows={14}
                maxLength={30000}
                aria-invalid={formError !== null}
                aria-describedby="notes-error"
              />
            </div>
            <FieldError id="notes-error" message={formError} />
            <Button type="submit" className="w-full" disabled={tool.isPending}>
              <ListChecks />
              {tool.isPending ? "Summarising…" : "Summarise notes"}
            </Button>
          </form>
        </Panel>

        <ResultPanel
          title="Summary"
          isPending={tool.isPending}
          error={tool.error}
          hasResult={m !== null}
          getCopyText={() => (m ? toText(m) : "")}
          onRegenerate={tool.regenerate}
          loadingLabel="Reading your notes…"
          emptyIcon={FileText}
          emptyTitle="Your summary will appear here"
          emptyText="Paste notes from a meeting to pull out decisions, action items, owners and deadlines."
        >
          {m ? (
            <div className="space-y-6">
              <div>
                <EditableText
                  label="Meeting title"
                  value={m.title}
                  onChange={(title) => tool.setResult({ ...m, title })}
                  className="text-lg font-semibold"
                />
                <EditableText
                  label="Summary"
                  value={m.summary}
                  onChange={(summary) => tool.setResult({ ...m, summary })}
                />
              </div>
              <div>
                <SectionTitle count={m.keyPoints.length}>Key points</SectionTitle>
                <EditableList
                  label="Key point"
                  items={m.keyPoints}
                  onChange={(keyPoints) => tool.setResult({ ...m, keyPoints })}
                  emptyText="No key points were found."
                />
              </div>
              <div>
                <SectionTitle count={m.decisions.length}>Decisions</SectionTitle>
                <EditableList
                  label="Decision"
                  items={m.decisions}
                  onChange={(decisions) => tool.setResult({ ...m, decisions })}
                  emptyText="No decisions were recorded in these notes."
                />
              </div>
              <div>
                <SectionTitle count={m.actionItems.length}>Action items</SectionTitle>
                {m.actionItems.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No action items were recorded in these notes.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {m.actionItems.map((item, index) => {
                      const update = (patch: Partial<typeof item>) =>
                        tool.setResult({
                          ...m,
                          actionItems: replaceAt(m.actionItems, index, { ...item, ...patch }),
                        });
                      return (
                        <li key={index} className="rounded-lg border bg-background px-4 py-3">
                          <EditableText
                            label={`Action item ${index + 1}`}
                            value={item.task}
                            onChange={(task) => update({ task })}
                            className="font-medium"
                          />
                          <div className="mt-1 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 text-muted-foreground">
                              <User className="size-3.5 shrink-0" />
                              <EditableText
                                label={`Owner of action item ${index + 1}`}
                                value={item.owner}
                                onChange={(owner) => update({ owner })}
                                className="text-foreground"
                              />
                            </div>
                            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 text-muted-foreground">
                              <CalendarDays className="size-3.5 shrink-0" />
                              <EditableText
                                label={`Deadline of action item ${index + 1}`}
                                value={item.deadline}
                                onChange={(deadline) => update({ deadline })}
                                className="text-foreground"
                              />
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          ) : null}
        </ResultPanel>
      </ToolColumns>
    </PageShell>
  );
}
