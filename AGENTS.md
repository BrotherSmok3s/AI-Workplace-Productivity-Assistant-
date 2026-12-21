<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- AI calls live in `src/lib/ai.server.ts` and go straight to the Google Gemini API with the owner's `GEMINI_API_KEY` secret (plain `fetch`, no SDK, no Supabase Edge Function: this stack's server functions are the secure backend); tools reach them via server functions in `src/lib/ai.functions.ts`, and the chat stream via `src/routes/api/chat.ts`. Why: the owner chose their own free-tier Gemini key over Lovable AI credits, and the key must stay on the server.
- Input rules and result shapes for every tool live in `src/lib/ai-schemas.ts`, shared by forms and server. Why: one definition validates both sides.
- No database, sign-in or server-side storage. Chat messages stay in memory only (`src/lib/chat-store.ts`); activity counts use browser storage via `src/lib/local-store.ts`. Why: the owner ruled out a backend and saved chats.
- The chat screen is loaded with `React.lazy` behind `<ClientOnly>`. Why: its rich-text renderer is large and browser-only.
- Tool pages are built from `src/components/tool-ui.tsx` (page frame, result card with loading/error/empty states, editable text). Why: every tool must offer edit, copy and regenerate the same way.
