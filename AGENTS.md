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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Game rules live as pure functions in `src/lib/game/engine.ts` (data in `data.ts`) and are covered by `engine.test.ts`; UI never computes rules itself — keeps rules testable and in one place.
- Progress is local-first: `src/lib/game/store.ts` keeps it in localStorage (read on the client, `null` during SSR) so guests can play offline; when signed in, `cloud-sync.ts` mirrors it to the `player_progress` table, and which copy wins is decided only in `sync-rules.ts` (tested) — so no device can silently roll progress back.
- Sign-in is email/password only: OAuth sign-in relies on Lovable-hosted callback paths that don't exist on Vercel, and the app must work identically there.
- Hosting stays zero-config: the build auto-detects its host (Lovable publish or Vercel via Nitro provider detection), so never hard-code a deploy preset or add host-specific config files — one codebase must deploy identically everywhere.
- The Expo app lives under `expo/` and imports the canonical game rules from `src/lib/game`; Metro watches that shared rules folder so the phone never duplicates progression logic.
