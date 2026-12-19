import { createFileRoute } from "@tanstack/react-router";
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";

import { chatRequestSchema } from "@/lib/ai-schemas";
import { CHAT_INSTRUCTIONS, describeAiError } from "@/lib/ai.server";

// Streams the chatbot's reply to the chat screen as the model's own events.
export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = chatRequestSchema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) {
          return Response.json(
            { error: "That message couldn't be sent. Try again." },
            { status: 400 },
          );
        }
        try {
          const stream = await streamResponse({
            model: "openai/gpt-6-astra",
            instructions: CHAT_INSTRUCTIONS(parsed.data.today),
            input: parsed.data.messages.map((m) => ({ role: m.role, content: m.text })),
          });
          return stream.toResponse({ headers: { "Cache-Control": "no-store" } });
        } catch (error) {
          console.error(
            "[ai:chat]",
            error instanceof GatewayError ? JSON.stringify(error.toJSON()) : error,
          );
          const status = error instanceof GatewayError ? (error.httpStatus ?? 502) : 500;
          return Response.json({ error: describeAiError(error) }, { status });
        }
      },
    },
  },
});
