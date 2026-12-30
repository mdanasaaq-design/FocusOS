# Awwab — FocusOS Assistant Architecture and Product Contract

**Status:** owner-approved long-term direction; implementation Phase 13, after verified core data and tool contracts. A synthetic-data prototype may be separately authorized on an isolated branch; not part of mandatory V1. No external service, credential, paid plan, user data sharing or deployment is authorized by this document.

## Product behavior

Awwab is the user's helper across their chosen Pages, not a new database authority. It can explain the day, help plan around commitments, summarize relevant progress, suggest achievable next actions, draft task/habit/goal/schedule updates, and later support voice and accessible interactions. It must remain optional: FocusOS works without AI, offline where supported, or if free quota is exhausted.

1. Deterministic day context and rule engine: current date/timezone, selected Page, canonical task statuses and due dates, committed time blocks, user-defined goals and bounded recent progress. Calculate conflicts and capacity from actual validated records, not model guesses.
2. Read-only chat and daily/weekly summaries, citing actual source records and clearly distinguishing fact, recommendation and uncertainty. Let user choose contexts; use minimal summaries and exclude sensitive journals/health/skincare details by default.
3. Typed action proposals, e.g. create task, update permitted schedule, check in habit, draft a Page template. Model output is untrusted; validate schema, identifiers, values, ownership, permitted actions, expiration and conflict preconditions. Show exact proposed changes and let the user edit, reject or confirm. Invoke the same application/domain services the UI uses, with stable operation IDs, audit and supported undo. No arbitrary code, direct database writes or automatic external communication.
4. Later, evidence-backed memory, stronger scheduling and optional voice/integrations, with explicit controls. Do not implement background actions, unbounded context, multi-user sharing, external effects or destructive operations until individually authorized and verified.

## Recommended architecture and cost boundary

- Existing React/Vite frontend retains current Firebase Auth and owner-scoped Firestore rules. Introduce a small typed, provider-independent adapter and `AssistantContext`/action contracts only after file ownership is assigned. Read context through existing authenticated access; model cannot access unrestricted collections.
- Proposed opt-in remote inference: Cloudflare Workers AI on Free plan (current documentation: up to 10,000 neurons/day at no cost; requests fail when quota ends; some models need paid billing) using a Worker binding and a free-compatible model. Verify availability and licenses before activation. No API secrets in frontend/VITE env; no automatic paid upgrade or hidden costs. [Pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) / [data use](https://developers.cloudflare.com/workers-ai/platform/data-usage/).
- Worker verifies signed Firebase ID token with expected issuer, audience/project ID, signature, expiry and UID; rate-limit per account, cap input/output and reject unauthorized request origins. App Check may add abuse protection; it is not a substitute for user auth. [Verify ID tokens](https://firebase.google.com/docs/auth/admin/verify-id-tokens).
- Keep data retention minimal; avoid prompt/body logging, explicitly disclose remote processing, enforce data minimization and user control. Cloudflare's current standard-inference policy states customer content is not used for model training and is normally retained only as needed to process/deliver, subject to exceptions. Never overstate end-to-end privacy.
- Potential local alternative: WebLLM on compatible WebGPU devices, subject to tests of model download, RAM/latency and mobile compatibility. [WebLLM](https://webllm.mlc.ai/docs/user/get_started.html). Gemini Developer API through Firebase AI Logic may have free eligible Spark use, but unpaid terms do not permit personal/sensitive/confidential data; use synthetic inputs only if the provider's terms allow. [Pricing](https://firebase.google.com/docs/ai-logic/pricing) / [Gemini terms](https://ai.google.dev/gemini-api/terms).
- Structured output is not inherently safe or guaranteed; reject invalid schema, unknown actions and prompt injection. Provide deterministic fallback when inference fails, is blocked or quota ends; do not claim a successful action until persisted state is verified.

## Acceptance gates

- A/B account isolation, invalid/missing/expired token denial, sanitized context, feature disabled/opt-out paths, no privileged Firebase service accounts in browser, no hidden billing.
- Adversarial stored text/model output cannot invoke unauthorized actions, inject code, request secrets or cross account boundaries.
- User sees what data is used and receives clearly labeled proposal with revalidation and approval before any write. Idempotent execution, correct association/history, undo/recovery and failures tested. A later data change invalidates stale proposals.
- Test quota exceeded, malformed output, provider/network unavailable and task interruption; non-AI workflows continue.
- Test UI keyboard, screen reader, responsive layout, correction and refusal handling. Do not store AI conversation history by default or transmit sensitive data silently.
- Compare suggested plan with actual records, time constraints and user corrections; no medical diagnosis/health claims and no unsupported promises about improved productivity or habit formation.

## References

[Human–AI interaction guidelines (Amershi et al.)](https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/), [Workers AI JSON mode](https://developers.cloudflare.com/workers-ai/features/json-mode/), [MCP tool schema design](https://modelcontextprotocol.io/specification/2025-11-25/server/tools). MCP, integrations and voice are future decisions, not first-release dependencies.
