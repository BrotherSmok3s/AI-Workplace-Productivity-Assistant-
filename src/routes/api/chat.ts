import { createFileRoute } from "@tanstack/react-router";

import { chatRequestSchema } from "@/lib/ai-schemas";
import {
  AiServiceError,
  CHAT_INSTRUCTIONS,
  describeAiError,
  logAiError,
  openAiStream,
} from "@/lib/ai.server";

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
          const stream = await openAiStream({
            instructions: CHAT_INSTRUCTIONS(parsed.data.today),
            input: parsed.data.messages.map((m) => ({ role: m.role, content: m.text })),
          });
          return new Response(stream, {
            headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-store" },
          });
        } catch (error) {
          logAiError("chat", error);
          const upstream = error instanceof AiServiceError ? error.status : 0;
          const status = upstream >= 400 && upstream < 600 ? upstream : 502;
          return Response.json({ error: describeAiError(error) }, { status });
        }
      },
    },
  },
});
