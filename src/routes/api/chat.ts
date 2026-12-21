import { createFileRoute } from "@tanstack/react-router";

import { chatRequestSchema } from "@/lib/ai-schemas";
import {
  AiServiceError,
  CHAT_INSTRUCTIONS,
  describeAiError,
  logAiError,
  geminiTextStream,
} from "@/lib/ai.server";

// Streams the chatbot's reply to the chat screen as plain text.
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
          const stream = await geminiTextStream({
            instructions: CHAT_INSTRUCTIONS(parsed.data.today),
            messages: parsed.data.messages,
          });
          return new Response(stream, {
            headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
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
