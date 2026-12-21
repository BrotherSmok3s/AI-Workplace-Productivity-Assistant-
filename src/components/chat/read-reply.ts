/** An error whose message is safe to show in the chat. */
export class ChatError extends Error {}

const GENERIC = "The assistant couldn't reply. Please try again.";

/**
 * Sends the conversation and reports the reply as it is written.
 * Resolves with the full reply; rejects with ChatError, or an abort error when stopped.
 */
export async function readReply(
  body: { today: string; messages: { role: "user" | "assistant"; text: string }[] },
  signal: AbortSignal,
  onText: (textSoFar: string) => void,
): Promise<string> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok || !response.body) {
    const payload: unknown = await response.json().catch(() => null);
    const message =
      typeof payload === "object" && payload !== null && "error" in payload ? payload.error : null;
    throw new ChatError(typeof message === "string" ? message : GENERIC);
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    text += value;
    onText(text);
  }
  if (!text) throw new ChatError("The assistant sent an empty reply. Please try again.");
  return text;
}
