import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CircleCheck, CircleHelp, Search } from "lucide-react";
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  firstIssue,
  researchInputSchema,
  researchKinds,
  type ResearchOutput,
} from "@/lib/ai-schemas";
import { generateResearch } from "@/lib/ai.functions";
import { useAiTool } from "@/lib/use-ai-tool";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "AI Research Assistant — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content:
          "Research a topic or a pasted article: a summary, key insights and recommendations, with verified information kept apart from assumptions.",
      },
      { property: "og:title", content: "AI Research Assistant" },
      {
        property: "og:description",
        content:
          "Summaries, insights and recommendations that separate verified information from assumptions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResearchPage,
});

type Basis = ResearchOutput["insights"][number]["basis"];
const basisInfo: Record<Basis, { heading: string; legend: string }> = {
  verified: {
    heading: "Verified information",
    legend: "Stated in your text, or widely documented.",
  },
  assumption: {
    heading: "Assumptions and inferences",
    legend: "The assistant's reading — treat as unconfirmed.",
  },
};

function toText(r: ResearchOutput): string {
  const group = (basis: Basis) =>
    r.insights.filter((i) => i.basis === basis).map((i) => `- ${i.text} (${i.note})`);
  return [
    r.title,
    "",
    r.summary,
    "",
    "Verified information",
    ...group("verified"),
    "",
    "Assumptions and inferences",
    ...group("assumption"),
    "",
    "Recommendations",
    ...r.recommendations.map((x) => `- ${x}`),
    "",
    "Check before relying on it",
    ...r.toVerify.map((x) => `- ${x}`),
  ].join("\n");
}

function ResearchPage() {
  const [kind, setKind] = useState<(typeof researchKinds)[number]>("topic");
  const [content, setContent] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const tool = useAiTool({
    tool: "research",
    call: useServerFn(generateResearch),
    titleOf: (output: ResearchOutput) => output.title,
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = researchInputSchema.safeParse({ kind, content });
    if (!parsed.success) return setFormError(firstIssue(parsed.error));
    setFormError(null);
    tool.run(parsed.data);
  };

  const r = tool.result;

  return (
    <PageShell
      icon={Search}
      title="AI Research Assistant"
      description="Give it a topic or paste an article. Every insight is labelled as verified or as an assumption, so you know what to double-check."
    >
      <ToolColumns>
        <Panel className="p-5">
          <form onSubmit={submit} className="space-y-5" noValidate>
            <div className="space-y-2">
              <Label id="kind-label">What are you researching?</Label>
              <ToggleGroup
                type="single"
                variant="outline"
                value={kind}
                onValueChange={(value) => {
                  const next = researchKinds.find((option) => option === value);
                  if (next) setKind(next);
                }}
                aria-labelledby="kind-label"
                className="grid w-full grid-cols-2"
              >
                <ToggleGroupItem
                  value="topic"
                  className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                >
                  A topic
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="article"
                  className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                >
                  A pasted article
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">
                {kind === "topic" ? "Topic or question" : "Article text"}
              </Label>
              <Textarea
                id="content"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder={
                  kind === "topic"
                    ? "e.g. How do four-day work weeks affect productivity in software teams?"
                    : "Paste the full text of the article here…"
                }
                rows={kind === "topic" ? 5 : 14}
                maxLength={30000}
                aria-invalid={formError !== null}
                aria-describedby="research-error"
              />
              <p className="text-xs text-muted-foreground">
                {kind === "topic"
                  ? "The assistant can't browse the web, so recent or contested points are marked as assumptions."
                  : "Only what the article itself states is marked as verified."}
              </p>
            </div>
            <FieldError id="research-error" message={formError} />
            <Button type="submit" className="w-full" disabled={tool.isPending}>
              <Search />
              {tool.isPending ? "Researching…" : "Research"}
            </Button>
          </form>
        </Panel>

        <ResultPanel
          title="Research brief"
          isPending={tool.isPending}
          error={tool.error}
          hasResult={r !== null}
          getCopyText={() => (r ? toText(r) : "")}
          onRegenerate={tool.regenerate}
          loadingLabel="Analysing and sorting facts from assumptions…"
          emptyIcon={Search}
          emptyTitle="Your brief will appear here"
          emptyText="Enter a topic or paste an article to get a summary, insights and recommendations."
        >
          {r ? (
            <div className="space-y-6">
              <div>
                <EditableText
                  label="Brief title"
                  value={r.title}
                  onChange={(title) => tool.setResult({ ...r, title })}
                  className="text-lg font-semibold"
                />
                <EditableText
                  label="Summary"
                  value={r.summary}
                  onChange={(summary) => tool.setResult({ ...r, summary })}
                />
              </div>

              {(["verified", "assumption"] as const).map((basis) => {
                const Icon = basis === "verified" ? CircleCheck : CircleHelp;
                const entries = r.insights
                  .map((insight, index) => ({ insight, index }))
                  .filter((entry) => entry.insight.basis === basis);
                return (
                  <div key={basis}>
                    <SectionTitle count={entries.length}>
                      <Icon className="size-3.5" />
                      {basisInfo[basis].heading}
                    </SectionTitle>
                    <p className="-mt-1 mb-2 text-xs text-muted-foreground">
                      {basisInfo[basis].legend}
                    </p>
                    {entries.length === 0 ? (
                      <p className="text-sm text-muted-foreground">Nothing in this group.</p>
                    ) : (
                      <ul className="space-y-2">
                        {entries.map(({ insight, index }) => (
                          <li
                            key={index}
                            className={cn(
                              "rounded-lg border px-4 py-2.5",
                              basis === "verified"
                                ? "border-l-4 border-l-foreground bg-background"
                                : "border-dashed border-foreground/40 bg-muted",
                            )}
                          >
                            <EditableText
                              label={`${basisInfo[basis].heading} ${index + 1}`}
                              value={insight.text}
                              onChange={(text) =>
                                tool.setResult({
                                  ...r,
                                  insights: replaceAt(r.insights, index, { ...insight, text }),
                                })
                              }
                            />
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              <span className="font-medium text-foreground">
                                {basis === "verified" ? "Verified" : "Assumption"}
                              </span>{" "}
                              · {insight.note}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}

              <div>
                <SectionTitle count={r.recommendations.length}>Recommendations</SectionTitle>
                <EditableList
                  label="Recommendation"
                  items={r.recommendations}
                  onChange={(recommendations) => tool.setResult({ ...r, recommendations })}
                  emptyText="No recommendations for this brief."
                />
              </div>
              <div>
                <SectionTitle count={r.toVerify.length}>Check before relying on it</SectionTitle>
                <EditableList
                  label="Point to check"
                  items={r.toVerify}
                  onChange={(toVerify) => tool.setResult({ ...r, toVerify })}
                  emptyText="Nothing specific was flagged for checking."
                />
              </div>
            </div>
          ) : null}
        </ResultPanel>
      </ToolColumns>
    </PageShell>
  );
}
