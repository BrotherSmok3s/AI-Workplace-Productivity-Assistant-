/** An error whose message is safe to show in the chat. */
export class ChatError extends Error {}

const NO_USAGE =
  "The OpenAI account behind this app has no usage left. Add billing or credit at OpenAI, then try again.";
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
  let buffer = "";
  let text = "";
  const handle = (frame: string) => {
    const data = frame
      .split("\n")
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart())
      .join("\n");
    if (!data || data === "[DONE]") return;
    let event: unknown;
    try {
      event = JSON.parse(data);
    } catch {
      return;
    }
    if (typeof event !== "object" || event === null) return;
    const type = "type" in event ? event.type : undefined;
    if (
      type === "response.output_text.delta" &&
      "delta" in event &&
      typeof event.delta === "string"
    ) {
      text += event.delta;
      onText(text);
    } else if (type === "response.refusal.done") {
      throw new ChatError("The assistant declined that request. Try rephrasing it.");
    } else if (type === "error" || type === "response.failed" || "error" in event) {
      // OpenAI reports an empty account balance inside the stream.
      throw new ChatError(
        JSON.stringify(event).includes('"insufficient_quota"') ? NO_USAGE : GENERIC,
      );
    }
  };

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += value.replace(/\r\n/g, "\n");
    let end = buffer.indexOf("\n\n");
    while (end !== -1) {
      handle(buffer.slice(0, end));
      buffer = buffer.slice(end + 2);
      end = buffer.indexOf("\n\n");
    }
  }
  if (buffer.trim()) handle(buffer);
  if (!text) throw new ChatError("The assistant sent an empty reply. Please try again.");
  return text;
}
