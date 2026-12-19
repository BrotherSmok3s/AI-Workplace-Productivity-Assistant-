import { createServerFn } from "@tanstack/react-start";

import {
  emailInputSchema,
  meetingInputSchema,
  plannerInputSchema,
  researchInputSchema,
} from "./ai-schemas";
import { planSchedule, researchTopic, summarizeMeeting, writeEmail } from "./ai.server";

export const generateEmail = createServerFn({ method: "POST" })
  .inputValidator((d) => emailInputSchema.parse(d))
  .handler(async ({ data }) => writeEmail(data));

export const summarizeMeetingNotes = createServerFn({ method: "POST" })
  .inputValidator((d) => meetingInputSchema.parse(d))
  .handler(async ({ data }) => summarizeMeeting(data));

export const generatePlan = createServerFn({ method: "POST" })
  .inputValidator((d) => plannerInputSchema.parse(d))
  .handler(async ({ data }) => planSchedule(data));

export const generateResearch = createServerFn({ method: "POST" })
  .inputValidator((d) => researchInputSchema.parse(d))
  .handler(async ({ data }) => researchTopic(data));
