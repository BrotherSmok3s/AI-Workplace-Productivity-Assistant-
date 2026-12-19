import type { ChatStatus } from "ai";
import { AlertTriangle, Check, Copy, RefreshCw, SquarePen } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import {
  getChatMessages,
  messageText,
  newMessage,
  setChatMessages,
  useChatMessages,
} from "@/lib/chat-store";
import { todayLabel } from "@/lib/use-ai-tool";
import { recordUsage } from "@/lib/usage-store";

import { ChatError, readReply } from "./read-reply";

const suggestions = [
  "How do I push back on an unrealistic deadline without damaging the relationship?",
  "Give me an agenda for a 30-minute project kickoff meeting.",
  "How should I prepare for my performance review next week?",
  "What's a good way to give a colleague difficult feedback?",
];

export default function ChatWindow() {
  const messages = useChatMessages();
  const [status, setStatus] = useState<ChatStatus>("ready");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const busy = status === "submitted" || status === "streaming";

  // Keep the cursor in the message box: on open, after sending and when a reply ends.
  useEffect(() => {
    textareaRef.current?.focus();
  }, [status, messages.length]);

  // Leaving the chat stops a reply that is still being written.
  useEffect(() => () => abortRef.current?.abort(), []);

  const reply = useCallback(async () => {
    const history = getChatMessages();
    const controller = new AbortController();
    abortRef.current = controller;
    setError(null);
    setDraft("");
    setStatus("submitted");
    let text = "";
    try {
      text = await readReply(
        {
          today: todayLabel(),
          messages: history.slice(-40).map((m) => ({ role: m.role, text: messageText(m) })),
        },
        controller.signal,
        (soFar) => {
          text = soFar;
          setDraft(soFar);
          setStatus("streaming");
        },
      );
      setChatMessages([...getChatMessages(), newMessage("assistant", text)]);
      recordUsage("chat", "");
      setStatus("ready");
    } catch (failure) {
      if (controller.signal.aborted) {
        // Stopped by the user: keep what was written so far.
        if (text) setChatMessages([...getChatMessages(), newMessage("assistant", text)]);
        setStatus("ready");
      } else {
        setError(
          failure instanceof ChatError
            ? failure.message
            : "Couldn't reach the assistant. Check your connection and try again.",
        );
        setStatus("error");
      }
    } finally {
      setDraft("");
    }
  }, []);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    if (trimmed.length > 12000) {
      toast.error("That message is too long. Keep it under 12,000 characters.");
      return;
    }
    setChatMessages([...getChatMessages(), newMessage("user", trimmed)]);
    void reply();
  };

  const regenerate = () => {
    const current = getChatMessages();
    if (busy || current.at(-1)?.role !== "assistant") return;
    setChatMessages(current.slice(0, -1));
    void reply();
  };

  const startOver = () => {
    abortRef.current?.abort();
    setChatMessages([]);
    setError(null);
    setStatus("ready");
  };

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Couldn't copy. Select the text and copy it manually.");
    }
  };

  const lastId = messages.at(-1)?.id;
  const isEmpty = messages.length === 0 && !busy;

  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 pt-4 sm:px-6">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold tracking-tight">Workplace Chatbot</h1>
          <p className="truncate text-xs text-muted-foreground">
            This conversation isn't saved. It clears when you reload or start over.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={startOver}
          disabled={messages.length === 0 && !busy}
        >
          <SquarePen />
          New chat
        </Button>
      </div>

      <Conversation className="min-h-0">
        <ConversationContent className="gap-6 px-4 sm:px-6">
          {isEmpty ? (
            <div className="flex flex-col items-center py-8 text-center sm:py-14">
              <BrandMark className="size-12 text-foreground" />
              <h2 className="mt-4 text-xl font-semibold tracking-tight">
                How can I help with work today?
              </h2>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                Ask about communication, meetings, planning, feedback or any everyday professional
                question.
              </p>
              <div className="mt-6 grid w-full gap-2 sm:grid-cols-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => send(suggestion)}
                    className="rounded-xl border bg-card px-4 py-3 text-left text-sm transition-colors outline-hidden hover:border-foreground/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {messages.map((message) => (
            <Message key={message.id} from={message.role}>
              <MessageContent className="group-[.is-user]:rounded-2xl group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground">
                {message.parts.map((part, index) =>
                  message.role === "assistant" ? (
                    <MessageResponse key={index}>{part.text}</MessageResponse>
                  ) : (
                    <p key={index} className="whitespace-pre-wrap">
                      {part.text}
                    </p>
                  ),
                )}
              </MessageContent>
              {message.role === "assistant" ? (
                <MessageActions>
                  <MessageAction
                    tooltip="Copy"
                    label="Copy reply"
                    onClick={() => copy(message.id, messageText(message))}
                  >
                    {copiedId === message.id ? (
                      <Check className="size-4" />
                    ) : (
                      <Copy className="size-4" />
                    )}
                  </MessageAction>
                  {message.id === lastId && !busy ? (
                    <MessageAction
                      tooltip="Regenerate"
                      label="Regenerate reply"
                      onClick={regenerate}
                    >
                      <RefreshCw className="size-4" />
                    </MessageAction>
                  ) : null}
                </MessageActions>
              ) : null}
            </Message>
          ))}

          {status === "submitted" ? (
            <Message from="assistant">
              <MessageContent>
                <Shimmer>Thinking…</Shimmer>
              </MessageContent>
            </Message>
          ) : null}
          {status === "streaming" && draft ? (
            <Message from="assistant">
              <MessageContent>
                <MessageResponse>{draft}</MessageResponse>
              </MessageContent>
            </Message>
          ) : null}

          {error ? (
            <div role="alert" className="rounded-lg border border-foreground/30 bg-muted p-4">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <AlertTriangle className="size-4 shrink-0" />
                No reply this time
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{error}</p>
              <Button size="sm" className="mt-3" onClick={() => void reply()}>
                <RefreshCw />
                Try again
              </Button>
            </div>
          ) : null}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      <div className="px-4 pb-4 sm:px-6">
        <PromptInput onSubmit={(message: PromptInputMessage) => send(message.text)}>
          <PromptInputTextarea
            ref={textareaRef}
            autoFocus
            placeholder="Ask a workplace question…"
            aria-label="Message"
          />
          <PromptInputFooter className="justify-end">
            <PromptInputSubmit
              status={status === "error" ? "ready" : status}
              onStop={() => abortRef.current?.abort()}
            />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}
