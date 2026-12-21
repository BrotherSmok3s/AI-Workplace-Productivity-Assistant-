import { describe, expect, it } from "vitest";

import { AiServiceError, shouldTryNextModel } from "@/lib/ai.server";
import { emailInputSchema, meetingInputSchema, plannerInputSchema } from "@/lib/ai-schemas";

describe("tool input rules", () => {
  it("offers exactly the Formal, Friendly and Persuasive email tones", () => {
    const base = { instructions: "Ask Sam to move the stand-up to 10am.", recipient: "" };
    for (const tone of ["Formal", "Friendly", "Persuasive"]) {
      expect(emailInputSchema.safeParse({ ...base, tone }).success).toBe(true);
    }
    expect(emailInputSchema.safeParse({ ...base, tone: "Casual" }).success).toBe(false);
  });

  it("rejects empty email instructions and too-short meeting notes", () => {
    expect(
      emailInputSchema.safeParse({ instructions: "   ", recipient: "", tone: "Formal" }).success,
    ).toBe(false);
    expect(meetingInputSchema.safeParse({ notes: "Too short", today: "Monday" }).success).toBe(
      false,
    );
  });

  it("rejects a working day that ends before it starts", () => {
    const plan = { tasks: "Write the quarterly report", mode: "daily", today: "Monday" };
    expect(
      plannerInputSchema.safeParse({ ...plan, startTime: "09:00", endTime: "17:00" }).success,
    ).toBe(true);
    expect(
      plannerInputSchema.safeParse({ ...plan, startTime: "17:00", endTime: "09:00" }).success,
    ).toBe(false);
  });
});

describe("backup AI model", () => {
  it("is tried when the first model is busy or out of allowance", () => {
    expect(shouldTryNextModel(new AiServiceError(503, "UNAVAILABLE"))).toBe(true);
    expect(shouldTryNextModel(new AiServiceError(429, "RESOURCE_EXHAUSTED"))).toBe(true);
  });
  it("is not tried when the key or the request is wrong", () => {
    expect(shouldTryNextModel(new AiServiceError(400, "invalid_key"))).toBe(false);
    expect(shouldTryNextModel(new AiServiceError(403, "PERMISSION_DENIED"))).toBe(false);
  });
});
