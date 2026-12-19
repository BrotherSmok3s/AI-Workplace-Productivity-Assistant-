import { z } from "zod";

/** Result every AI tool returns: the data, or a message safe to show the user. */
export type AiResult<T> = { ok: true; data: T } | { ok: false; error: string };

const today = z.string().max(60);

// ---------- Email ----------
export const emailTones = ["Formal", "Friendly", "Persuasive"] as const;
export const emailInputSchema = z.object({
  instructions: z
    .string()
    .trim()
    .min(10, "Describe the email in at least 10 characters.")
    .max(4000, "Keep the instructions under 4,000 characters."),
  recipient: z.string().trim().max(120, "Keep the recipient under 120 characters."),
  tone: z.enum(emailTones),
});
export type EmailInput = z.infer<typeof emailInputSchema>;
export const emailOutputSchema = z.object({ subject: z.string(), body: z.string() });
export type EmailOutput = z.infer<typeof emailOutputSchema>;

// ---------- Meeting notes ----------
export const meetingInputSchema = z.object({
  notes: z
    .string()
    .trim()
    .min(50, "Paste at least 50 characters of meeting notes.")
    .max(30000, "Keep the notes under 30,000 characters."),
  today,
});
export type MeetingInput = z.infer<typeof meetingInputSchema>;
export const meetingOutputSchema = z.object({
  title: z.string(),
  summary: z.string(),
  keyPoints: z.array(z.string()),
  decisions: z.array(z.string()),
  actionItems: z.array(z.object({ task: z.string(), owner: z.string(), deadline: z.string() })),
});
export type MeetingOutput = z.infer<typeof meetingOutputSchema>;

// ---------- Task planner ----------
const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a time such as 09:00.");
export const plannerModes = ["daily", "weekly"] as const;
export const plannerInputSchema = z
  .object({
    tasks: z
      .string()
      .trim()
      .min(10, "List at least one task (10 characters or more).")
      .max(8000, "Keep the task list under 8,000 characters."),
    mode: z.enum(plannerModes),
    startTime: clock,
    endTime: clock,
    today,
  })
  .refine((v) => v.startTime < v.endTime, {
    message: "The working day must end after it starts.",
    path: ["endTime"],
  });
export type PlannerInput = z.infer<typeof plannerInputSchema>;
const level = z.enum(["high", "medium", "low"]);
export type Level = z.infer<typeof level>;
export const plannerOutputSchema = z.object({
  overview: z.string(),
  priorities: z.array(
    z.object({ task: z.string(), urgency: level, importance: level, reason: z.string() }),
  ),
  days: z.array(
    z.object({
      label: z.string(),
      blocks: z.array(
        z.object({
          start: z.string(),
          end: z.string(),
          title: z.string(),
          kind: z.enum(["focus", "meeting", "admin", "break"]),
        }),
      ),
    }),
  ),
  tips: z.array(z.string()),
});
export type PlannerOutput = z.infer<typeof plannerOutputSchema>;

// ---------- Research ----------
export const researchKinds = ["topic", "article"] as const;
export const researchInputSchema = z.object({
  kind: z.enum(researchKinds),
  content: z
    .string()
    .trim()
    .min(5, "Enter a topic or paste an article (5 characters or more).")
    .max(30000, "Keep the text under 30,000 characters."),
});
export type ResearchInput = z.infer<typeof researchInputSchema>;
export const researchOutputSchema = z.object({
  title: z.string(),
  summary: z.string(),
  insights: z.array(
    z.object({ text: z.string(), basis: z.enum(["verified", "assumption"]), note: z.string() }),
  ),
  recommendations: z.array(z.string()),
  toVerify: z.array(z.string()),
});
export type ResearchOutput = z.infer<typeof researchOutputSchema>;

// ---------- Chat ----------
export const chatRequestSchema = z.object({
  today,
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().min(1).max(12000) }))
    .min(1)
    .max(60),
});

/** First validation message of a failed parse, for showing under a form. */
export function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Check the form and try again.";
}
