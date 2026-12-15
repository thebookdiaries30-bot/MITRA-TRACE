# AI_PROVIDER_STATUS — MITRA–TRACE

Date: 15 December 2026.

## Current state: NOT CONFIGURED (honest)

The AI gateway edge function (`mitra-ai`) is deployed and working. It verifies the
signed-in user, accepts a conversation, and — because no provider secrets exist — returns
a truthful `status: "unconfigured"` response. The chat screen displays this honestly.
No model output is ever faked.

## Verified secret state (from the deployment secrets list)

| Secret | Required for | Present? |
|---|---|---|
| `AI_PROVIDER` | Selecting the vendor adapter (e.g. `openai`) | No |
| `AI_MODEL` | Naming the chat model | No |
| `AI_API_KEY` | Authenticating to the vendor | No |

Platform-managed secrets (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, service-role keys, DB URL,
JWKS) are present and are managed by the integration — the owner never handles these.

## What happens when the owner adds the three AI secrets

Nothing needs to change in code. The gateway already reads the three secrets and switches
from "unconfigured" to live OpenAI-compatible chat completions with a 60-second timeout.
Adding secrets is done in Bolt Secrets (server-side); the key never touches the browser.

## Cost note

Any AI usage is metered by the chosen vendor under the owner's own account. The app makes
no provider calls while unconfigured, so no cost is incurred until the owner opts in.
