import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

// The chat screen renders rich text with browser-only code, so it loads after the page does.
const ChatWindow = lazy(() => import("@/components/chat/chat-window"));

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Chatbot — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content:
          "Chat with a workplace AI assistant about communication, planning, meetings and everyday professional questions. Conversations are never saved.",
      },
      { property: "og:title", content: "AI Workplace Chatbot" },
      {
        property: "og:description",
        content:
          "An AI assistant for workplace questions, with conversations that are never saved.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatPage,
});

function ChatPage() {
  const loading = (
    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
      Opening the chat…
    </div>
  );
  return (
    <ClientOnly fallback={loading}>
      <Suspense fallback={loading}>
        <ChatWindow />
      </Suspense>
    </ClientOnly>
  );
}
