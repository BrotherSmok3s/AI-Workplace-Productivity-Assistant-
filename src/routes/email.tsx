import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Mail, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

import { FieldError, PageShell, Panel, ResultPanel, ToolColumns } from "@/components/tool-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { emailInputSchema, emailTones, firstIssue, type EmailOutput } from "@/lib/ai-schemas";
import { generateEmail } from "@/lib/ai.functions";
import { useAiTool } from "@/lib/use-ai-tool";

export const Route = createFileRoute("/email")({
  head: () => ({
    meta: [
      { title: "Smart Email Generator — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content:
          "Describe the email you need, choose a formal, friendly or persuasive tone, and get an editable draft ready to copy.",
      },
      { property: "og:title", content: "Smart Email Generator" },
      {
        property: "og:description",
        content: "Generate professional emails from short instructions in the tone you choose.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EmailPage,
});

const toneHints: Record<(typeof emailTones)[number], string> = {
  Formal: "Precise and businesslike.",
  Friendly: "Warm and conversational.",
  Persuasive: "Benefit-led with a clear ask.",
};

function EmailPage() {
  const [instructions, setInstructions] = useState("");
  const [recipient, setRecipient] = useState("");
  const [tone, setTone] = useState<(typeof emailTones)[number]>("Formal");
  const [formError, setFormError] = useState<string | null>(null);
  const tool = useAiTool({
    tool: "email",
    call: useServerFn(generateEmail),
    titleOf: (output: EmailOutput) => output.subject,
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = emailInputSchema.safeParse({ instructions, recipient, tone });
    if (!parsed.success) return setFormError(firstIssue(parsed.error));
    setFormError(null);
    tool.run(parsed.data);
  };

  const email = tool.result;

  return (
    <PageShell
      icon={Mail}
      title="Smart Email Generator"
      description="Say what the email should achieve. You'll get a complete draft you can edit, copy or regenerate."
    >
      <ToolColumns>
        <Panel className="p-5">
          <form onSubmit={submit} className="space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="instructions">What should the email say?</Label>
              <Textarea
                id="instructions"
                value={instructions}
                onChange={(event) => setInstructions(event.target.value)}
                placeholder="e.g. Ask Priya's team to move Thursday's product review to next Tuesday because the test results won't be ready. Offer two time slots."
                rows={7}
                maxLength={4000}
                aria-invalid={formError !== null}
                aria-describedby="email-error"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="recipient">
                Recipient <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="recipient"
                value={recipient}
                onChange={(event) => setRecipient(event.target.value)}
                placeholder="e.g. Priya, Head of Product"
                maxLength={120}
              />
            </div>
            <div className="space-y-2">
              <Label id="tone-label">Tone</Label>
              <ToggleGroup
                type="single"
                variant="outline"
                value={tone}
                onValueChange={(value) => {
                  const next = emailTones.find((option) => option === value);
                  if (next) setTone(next);
                }}
                aria-labelledby="tone-label"
                className="grid w-full grid-cols-3"
              >
                {emailTones.map((option) => (
                  <ToggleGroupItem
                    key={option}
                    value={option}
                    className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
                  >
                    {option}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <p className="text-xs text-muted-foreground">{toneHints[tone]}</p>
            </div>
            <FieldError id="email-error" message={formError} />
            <Button type="submit" className="w-full" disabled={tool.isPending}>
              <Send />
              {tool.isPending ? "Writing…" : "Generate email"}
            </Button>
          </form>
        </Panel>

        <ResultPanel
          title="Draft"
          isPending={tool.isPending}
          error={tool.error}
          hasResult={email !== null}
          getCopyText={() => (email ? `Subject: ${email.subject}\n\n${email.body}` : "")}
          onRegenerate={tool.regenerate}
          loadingLabel="Writing your email…"
          emptyIcon={Mail}
          emptyTitle="Your draft will appear here"
          emptyText="Describe the email and pick a tone to generate a first version."
        >
          {email ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  value={email.subject}
                  onChange={(event) => tool.setResult({ ...email, subject: event.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="body">Message</Label>
                <Textarea
                  id="body"
                  value={email.body}
                  onChange={(event) => tool.setResult({ ...email, body: event.target.value })}
                  className="field-sizing-content min-h-64 leading-relaxed"
                />
              </div>
            </div>
          ) : null}
        </ResultPanel>
      </ToolColumns>
    </PageShell>
  );
}
