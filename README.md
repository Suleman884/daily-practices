# Daily Practices

A small habit-tracking slice built for the Kaelis Tech take-home. You browse a
list of wellbeing "practices", open one to mark it complete and rate it 1–5
stars, and see a live **Today** summary that reacts the instant you switch tabs.

The interesting part of this app isn't the screens — it's the **data model
underneath them**. There is exactly one piece of client state (the practice
list), and every other view is *derived* from it. That single decision is what
makes "mark a practice complete on the detail screen and watch the summary tab
update" work with zero manual wiring.

---

## Quick start

> Requires Node 18+, Yarn, and Xcode (with an iOS Simulator). This is an Expo
> **managed** project — there is no committed `ios/` folder. The native project
> is generated on demand from `app.json` via Expo Prebuild (CNG), then built and
> run from Xcode. No `expo-dev-client` and no eject required.

```bash
yarn install

# Align native module versions to the installed Expo SDK before first run.
# (The package.json pins are close, but this is the source of truth.)
yarn expo install --fix
```

### Run on the iOS Simulator (Xcode, managed workflow)

```bash
# 1. Generate the native ios/ project from app.json + config plugins.
yarn expo prebuild --platform ios

# 2. Install CocoaPods dependencies.
cd ios && pod install && cd ..

# 3. Open the WORKSPACE (not .xcodeproj) and press ▶︎ in Xcode.
open ios/*.xcworkspace
```

A debug Xcode build connects to Metro automatically; if it doesn't, start the
bundler in a separate terminal with `yarn start` and reload.

> `ios/` is a **generated, throwaway** folder (gitignored) — don't hand-edit it.
> Make native changes in `app.json` / config plugins, then regenerate with
> `yarn expo prebuild --clean`. Re-run prebuild + `pod install` whenever you add a
> native dependency or change a config plugin; pure JS changes never need it.

Other scripts:

```bash
yarn typecheck   # tsc --noEmit, strict
yarn test        # jest, 4 suites / 13 tests
```

**Time spent:** ~4 hours for the original three-screen build, plus ~1 hour of
follow-up polish (skeleton loading + paginated list reveal, documented below).

**Want to see the error state?** Open `src/api/client.ts` and set
`readFailureRate` to e.g. `0.5`. Reads will fail ~half the time so you can
exercise the error + retry path. Set it back to `0` for normal use.

---

## Tech stack & why

| Concern | Choice | Why |
| --- | --- | --- |
| Framework | Expo (managed) + RN 0.85 / React 19 | Matches the brief; New Architecture is default in SDK 56. |
| Language | TypeScript (strict) | `noUncheckedIndexedAccess` on — the API boundary is fully typed. |
| Server state | **TanStack Query v5** | The data *is* server state; see below. |
| Navigation | React Navigation v7 (tabs + native stack) | Explicit, debuggable structure; the brief's cross-tab requirement is the whole point. |
| List rendering | `@shopify/flash-list` v2 | Virtualizes 120 items; v2 needs no `estimatedItemSize` and supports `numColumns` for tablet. |
| List UX | Skeleton placeholders + paginated reveal | Card-shaped skeletons on first load and a real footer loader as pages reveal; see below. |
| Expo bonus | `expo-haptics` | Light haptic on the primary actions (mark complete, star tap). |

Notably **not** using `@expo/vector-icons` — it's deprecated and no longer
bundled in SDK 56. All icons (tab bar, list/summary glyphs, stars, checkmark)
are drawn with plain `View`s and Unicode, so there's one less dependency that
can drift.

---

## Architecture: one source of truth

```
            ┌─────────────────────────────┐
            │  React Query cache           │
            │  queryKey: ['practices',     │
            │             'list']          │   ← the ONLY practice state
            └──────────────┬──────────────┘
                           │ select(...)
        ┌──────────────────┼────────────────────┐
        ▼                  ▼                     ▼
  usePractices()     usePractice(id)       useTodaySummary()
  (the list)         (one item, derived)   (computed totals, derived)
        │                  │                     │
        ▼                  ▼                     ▼
   List screen        Detail screen         Summary screen
```

The detail screen does **not** fetch its own copy of a practice, and the
summary does **not** keep its own counters. Both read the *same* list query
through a `select` function:

- `usePractice(id)` selects one item out of the list cache.
- `useTodaySummary()` runs the pure `computeTodaySummary()` reducer over the list.

So when `useMarkComplete` writes an optimistic patch into the list cache, the
detail screen, the list, **and** the summary all reflect it on the next render —
there's nothing to keep in sync because there's only one thing.

### Why TanStack Query (the state-management decision)

The brief asks for a justified state-management choice. Mine: **practices are
server state, not UI state.** They're owned by a backend, fetched async, cached,
mutated, and refetched. That's the exact problem React Query exists to solve, and
it hands us, for free, the four things this app needs:

1. **Loading / error / empty** as first-class query status — no hand-rolled flags.
2. **A shared cache** keyed by `['practices','list']` — the cross-tab sync the
   brief specifically tests "just works" because every screen reads one cache.
3. **Optimistic updates with rollback** as a documented, built-in mutation
   lifecycle (`onMutate` → `onError` → `onSettled`).
4. **Pull-to-refresh / refetch** via `refetch()` and cache invalidation.

A `useReducer` or Zustand store would have meant re-implementing caching,
request dedup, and optimistic rollback by hand — more code to get the *same*
behavior, with the sync bugs I'm trying to design out. (For genuinely local UI
state — the in-progress star selection, header titles — plain React state is
fine and that's what I used.)

### Optimistic updates: which, and why

**`useMarkComplete` is the optimistic mutation** (the one the brief asks me to
pick and justify). It's the app's primary action: tapping "Mark complete" should
feel instant, and the Summary tab must already be correct the moment the user
switches to it. Waiting ~700ms for the mock server before the UI moves would feel
broken.

The lifecycle (shared with rating via `src/hooks/practiceCache.ts`):

1. `onMutate` — cancel in-flight reads, snapshot the cache, patch the one
   practice immediately.
2. `onError` — roll the cache back to the snapshot.
3. `onSettled` — invalidate so the server stays the source of truth.

`useRatePractice` uses the **same** helpers for consistency, so both mutations
behave identically and the rollback logic lives in exactly one place.

### The mock "backend"

`src/api/client.ts` is a tiny in-memory transport: a mutable, seeded store
(deterministic — 120 practices from a fixed RNG seed, ~30% pre-completed) behind
async functions with realistic latency and an optional failure rate. I chose a
mutable store over MSW deliberately: it gives the optimistic updates a *real
source of truth to reconcile against on refetch*, which is the behavior actually
worth demonstrating. Swapping it for `fetch()` against a real API would not touch
a single hook or screen — `src/api/practices.ts` is the only seam that changes.

---

## List UX: skeleton loading & pagination

**Skeleton on first load.** The initial load renders a grid of card-shaped
skeletons (`src/components/Skeleton.tsx`) that mirror the real
`PracticeListItem` geometry — badge, title, two description lines, footer — and
pulse via a native-driver opacity loop. Because the silhouette matches the
loaded state and respects the same column count, content swaps in without a
visible layout jump. This replaces the earlier centered spinner.

**Paginated reveal (`usePaginatedPractices`).** The list reveals 12 cards at a
time; `onEndReached` triggers `loadMore`, which shows a real footer loader during
a short simulated page latency before the next window appears. Pull-to-refresh
refetches the source list and collapses back to page one.

This pagination is **deliberately client-side**, layered over the single
source-of-truth list query rather than `useInfiniteQuery`. The reason is the
architecture above: the Summary screen derives counts and the average rating
across the **entire** dataset and must reflect optimistic mutations instantly,
which only holds if the whole list lives in one cache entry. True server
pagination would fragment that cache into pages, so the summary could only
aggregate the pages already loaded — a correctness regression to buy a network
optimization the 120-item mock doesn't need. So we keep one cached list and
paginate the *presentation*. Mutations still patch the underlying cache, so a
mark-complete on Detail re-slices into the visible window for free.

---

## Custom hooks

All under `src/hooks/`:

- `usePractices` — the canonical list query.
- `usePractice(id)` — derives one practice from the list cache (no second fetch).
- `useTodaySummary` — derives computed totals via a pure reducer.
- `usePaginatedPractices` — windows the cached list into pages with a real footer
  loader; encapsulates the load-more / in-flight-guard / refresh-resets-to-page-1 logic.
- `useMarkComplete` — optimistic completion toggle + rollback.
- `useRatePractice` — optimistic rating, same pattern.
- `useResponsiveLayout` (in `utils/`) — column count + content width from screen size.

---

## Design

Tokens live in exactly one place (`src/theme/`): colors, spacing (4pt scale),
radii, typography roles. The look is a calm, paper-sage wellbeing identity with
per-category accent colors (movement / breath / reflection / rest) and gold
stars — deliberately not the default cream-and-serif aesthetic. Two reusable
primitives carry it: `Card` (composed by **both** the list rows and the summary
tiles, as the brief requires) and `Button` (variants + loading + haptics +
accessibility).

**Responsive & orientation:** the list is 1 column on phones, 2 on tablets
(≥600pt), via FlashList's `numColumns`. The detail and summary screens cap and
center their content on wide layouts. Both orientations are supported
(`orientation: "default"` in `app.json`); the list re-keys on column-count change
so rotation doesn't strand the virtualized layout.

---

## Testing strategy

Three suites, chosen to cover one thing each at the level where it actually
matters — not to chase a coverage number.

| Suite | Type | What it proves |
| --- | --- | --- |
| `utils/summary.test.ts` | Pure unit | The summary math: only completed practices count, the average is over completed **and** rated only, empties are `null` not `NaN`. This is the app's core business logic and it's pure, so it's the cheapest high-value test. |
| `components/StarRating.test.tsx` | Component | Tapping a star calls back with the right value; selection can change; read-only mode renders no buttons and exposes an accessibility label. Covers the interactive mutation surface. |
| `hooks/useMarkComplete.test.tsx` | Hook / integration | The optimistic update **and** the rollback — the cache flips before the server responds, and is restored on failure. This is the highest-risk logic in the app, so it's where the integration test goes. |
| `hooks/usePaginatedPractices.test.tsx` | Hook | The paging window: reveals one page per `loadMore`, stops at the dataset boundary (`hasMore` → false), and ignores a second `loadMore` while a page is already in flight. Uses fake timers to drive the simulated page latency. |

The mutation test uses a hand-controlled deferred promise rather than real
timers, so the "in-flight" window is explicit and the test is deterministic
(no flake, no fake-timer juggling).

**What I deliberately didn't test:** navigation wiring and screen layout
snapshots. Snapshot tests on RN screens are brittle and mostly assert that the
code is the code; the behavior that could actually break (derived state, optimistic
rollback, summary math) is covered above. With more time I'd add a true
cross-screen integration test (complete on detail → assert summary updates)
rather than more shallow component tests.

> Note: `npm test` runs with `--forceExit`. The suite is green and fast, but
> React Query's global notification scheduler keeps Node's event loop warm after
> the run, so Jest won't self-exit without it. `--detectOpenHandles` finds no
> leaking handle in app code.

---

## What I didn't build (per the brief)

No auth, no real backend, no cross-restart persistence, no pixel-perfect polish.
State persists for the session (in the mock store) and resets on reload, which is
exactly the scope asked for.

---

## If I had the next 4 hours

1. **A real cross-screen integration test** driving the actual navigator:
   complete a practice on Detail, navigate to Summary, assert the count moved.
   That's the one piece of behavior I'm currently trusting the architecture to
   guarantee rather than proving end-to-end.
2. **Error toasts on mutation failure.** Right now a failed mutation rolls back
   silently. With a real backend the user needs to know it didn't stick.
3. **Filtering / sorting** the list by category or completion — the category
   colors are already there to support it.
4. **An empty-state illustration**, plus error toasts wired to the footer pager
   (a failed page load currently has no surfaced retry, unlike the full-screen
   error path).
5. **Persisted query cache** (`@tanstack/query-async-storage-persister`) so the
   list survives a reload — a deliberate step *up* in scope from the brief.
