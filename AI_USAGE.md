# AI Usage

> Honest account of where AI helped, where it actively got in the way, and what
> I kept off the table. The "got it wrong" section is the important one, so it's
> longest.

## Tools & rough mix

- **Claude (primary)** — scaffolding, the React Query wiring, test drafts, and a
  rubber-duck for the data-model decision. Maybe **60%** of the *typing* was
  AI-assisted.
- **Editor LLM autocomplete** — boilerplate (StyleSheet blocks, type
  definitions, repetitive JSX). Fast, low-stakes.
- **Web search / docs** — to verify anything version-sensitive, because the
  models' knowledge of the Expo/RN ecosystem lags reality by months (see below).

The split that matters: AI wrote a lot of the *characters*, but every
**decision** — state management, the single-source-of-truth model, what to test
— was mine and is defended in the README. AI is good at "produce a Card
component"; it's unreliable at "should detail re-fetch or derive from the list
cache", and it's confidently wrong about current package versions.

---

## 3 prompts I kept

**1. Framing the state-management decision (used the answer as a foil, not gospel)**

> "RN habit-tracker: a list screen, a detail screen with a 'mark complete'
> mutation, and a summary tab that aggregates completion + average rating. The
> summary has to update the moment I switch tabs. Walk me through the trade-offs
> between React Query, Zustand, and a plain reducer for this — specifically the
> cross-tab sync requirement."

Kept because it laid out the trade-offs cleanly. I disagreed with part of its
implementation suggestion (below) but the framing was useful.

**2. The optimistic mutation skeleton**

> "Write a TanStack Query v5 `useMutation` that toggles `completed_today` on one
> item in a cached list (`queryKey ['practices','list']`) with an optimistic
> update: cancelQueries, snapshot, patch, roll back in onError, invalidate in
> onSettled. TypeScript, strict."

Kept the shape (`onMutate`/`onError`/`onSettled`) almost verbatim — it's
idiomatic. I refactored the snapshot/patch/rollback into a shared
`practiceCache.ts` so the rating mutation could reuse it.

**3. Deterministic test for the optimistic window**

> "This optimistic-mutation test is flaky because it races real latency. Rewrite
> it so the transport is a promise I resolve by hand, and I can assert the cache
> is patched *while the request is still pending*."

Kept the deferred-promise approach — it's the right way to make "did the UI move
before the server answered?" a deterministic assertion.

---

## 2 cases where AI got it wrong (the important part)

### Case 1 — Confidently wrong about a fast-moving ecosystem's versions and APIs

This was the big one, and it's a *category* of failure worth naming: **models
have stale knowledge of the Expo/RN/testing-library ecosystem and state it with
full confidence.** Across this build, AI-suggested setup was wrong in four
concrete ways that only surfaced when I actually ran `npm install` and `npm test`:

- It pinned **`react-native@0.85.4`** — a version that **does not exist** on npm
  (latest 0.85.x is `0.85.3`). The install died with an opaque `ERESOLVE` /
  `react-native@undefined` error.
- It imported **`@testing-library/react-native/extend-expect`** in the Jest
  setup. That entry point was **removed in RNTL v13** — matchers now
  auto-register on import. Every suite failed to load.
- It assumed **`jest-expo`** was self-contained. On RN 0.85 the RN Jest preset
  moved out to a **separate `@react-native/jest-preset`** peer dependency that
  has to be installed explicitly.
- It used the matcher **`toHaveAccessibilityState({ selected })`**, which RNTL
  v13 **removed** in favor of `toBeSelected()`.

None of these are reasoning errors — they're *knowledge-cutoff* errors. The
lesson I already operate by: **never trust an LLM on current package versions or
testing-library APIs.** I treat AI's `package.json` and jest config as a draft
to verify against the registry and a real install, not as fact. The fix for all
four was the same: run it, read the actual error, check the registry / changelog.

### Case 2 — Plausible-looking test scaffolding that didn't account for two sources of truth

The first draft of the optimistic-update test (Claude's) looked correct and
would pass code review at a glance, but it was wrong in two ways that only a run
exposes:

- **It seeded the React Query cache with IDs (`p1`, `p2`) that didn't exist in
  the mock server's seeded store.** So the *optimistic* patch worked, but the
  real `mutationFn` then threw "practice not found", the mutation never reached
  `success`, and the assertion hung. The AI didn't reason about the fact that the
  cache and the backing store are two separate data sources that have to agree —
  it treated "seed the cache" as sufficient. I fixed it by controlling the
  transport with a spy/deferred promise so the test doesn't depend on the store's
  IDs at all.
- **It asserted `expect(setCompleted).toHaveBeenCalledWith({ id, completed })`,**
  not knowing that **React Query v5 calls `mutationFn(variables, context)`** —
  with a second context argument. The assertion failed on an "extra" argument.
  Fixed by asserting on `mock.calls[0][0]` (the payload) explicitly.

The meta-point: AI-generated tests are the most dangerous AI output because a
*passing-looking* test gives false confidence. I run every AI-written test,
watch it fail for the right reason, and only then trust it.

---

## What I deliberately did NOT use AI for

- **The data-model decision** (one list query as the single source of truth;
  detail and summary *derive* from it). This is the spine of the app and the
  thing the brief is really testing. AI's instinct was a separate `useQuery` for
  the detail screen — I rejected that because it creates a second cache entry
  that can diverge from the list. I wanted to own this reasoning end to end.
- **Final naming, file structure, and the public API of each hook/component** —
  the things future-me has to live with. AI drafts tend toward generic names; I
  renamed for intent (`useTodaySummary`, `applyOptimisticPatch`).
- **The design language.** The palette, the per-category accent system, the
  "big completion number + progress bar" hierarchy were my calls; I avoided the
  default AI aesthetic on purpose.
- **Deciding what's worth testing.** AI will happily generate snapshot tests for
  every screen. The judgment that those are low-value and that the *optimistic
  rollback* is where the integration test belongs is mine.

---

## One independent architectural decision

**Derive every view from a single list query instead of giving the detail and
summary screens their own state.**

The alternative AI reached for first — and the obvious one — is a dedicated
`useQuery(['practice', id])` for the detail screen and some counters for the
summary. I went the other way: `usePractice(id)` and `useTodaySummary()` are
both `select`-ors over the *same* `['practices','list']` cache. The cost is that
detail needs the list to be loaded; the payoff is that there is exactly one place
a practice's state lives, so an optimistic write is reflected across all three
screens with no synchronization code and no possibility of two caches
disagreeing. Given the brief explicitly tests cross-tab state propagation, making
that propagation *structurally impossible to get wrong* was worth the trade.
