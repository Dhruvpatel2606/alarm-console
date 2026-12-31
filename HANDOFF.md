# Alarm Console — Handoff & Progress Notes

> New laptop / new chat? Say: **"Read HANDOFF.md and continue from where we stopped."**

## Repository & Branches
- **Repo:** `https://github.com/Dhruvpatel2606/alarm-console`
- **`main`:** Task 1 (React fundamentals) — **100% DONE**
  - All 5 lazy-loaded routes (`/`, `/alarms`, `/alarms/:alarmId`, `/settings`, `*`) inside keyed `<PageBoundary>` (ErrorBoundary outside `<Suspense>`)
  - Mock API, `useAlarms()` (`useEffect` + `isMounted` cleanup), Zustand slices (`uiSlice`, `filtersSlice`, `useShallow`), `antd` dark/light `ConfigProvider`, `tokens.scss`, `README.md` with half-page note
- **`feat/task-2-alarm-console`:** Task 2 (in progress)

## Learning Style Preferences
- Keep code **simple and beginner-friendly**.
- Give **1 file at a time** with clear, spacious meaning/syntax explanation (Hinglish/English) so the user understands and writes/pastes it himself.
- Explain concepts clearly when asked before moving on.

## Strict Task 2 Rules
- `strict: true`, **no `any`**, **no `as unknown as`**, **no `!` (non-null assertions)**
- Exact pinned versions in `package.json` (no `^` or `~`)
- `import type` for type-only imports; import order: external → `@src/` → relative → `.scss`
- `react-router` only (never `react-router-dom`), no barrel files
- Individual icon imports (`@ant-design/icons/WarningOutlined`)
- Every custom CSS class starts with `nt-` in kebab-case; no hard-coded hex colors in component styles
- No `ag-theme-*` CSS classes (use AG Grid Theming API `themeQuartz.withParams(...)`)
- Never call `invalidateQueries()` without a key
- `tsc -b`, `npm run lint`, and `npm run build` must pass with **0 warnings, 0 errors**

## Task 2 Progress

### Done
- [x] **Branch & Packages:** Created `feat/task-2-alarm-console` and installed pinned:
  - `@tanstack/react-query` (`5.109.0`)
  - `ag-grid-community` & `ag-grid-react` (`37.0.0`) *(note: PDF mentions 36; downgrade to `@36` only if reviewer strictly requires major 36)*
  - `@ant-design/icons` (`6.3.4`)
- [x] **Step 0 — Mock API, Type Guards & Live Feed** (commit `bb05f55`):
  - `src/mock/alarms.ts` — added `assetName`, `notes?`, `CreateAlarmInput`
  - `src/mock/storageGuard.ts` — runtime type guards (`parseStoredAlarms(raw: unknown)`) throwing exact field errors (e.g. `alarms[4].severity is "high"`)
  - `src/mock/mockApi.ts` — `localStorage` (`nt_alarms_v1`), `resetDemoAlarms()`, `AbortSignal` (`delay(ms, signal?)` rejecting with `AbortError`), `fetchMockAlarms()` returning `{ alarms, lastSeq }`, `acknowledgeMockAlarm(id)`, `createMockAlarm(input)`, shared `currentSeq` helpers
  - `src/mock/liveFeed.ts` — `subscribe(onEvent)` emitting `new | updated | cleared` every 2–5s with increasing `seq`, intentionally skipping ~1 in 20 events on the wire while saving to `localStorage`, returning `unsubscribe()`
  - `src/services/alarmService.ts` — exposes `getAlarms(signal?)`, `getAlarm(id, signal?)`, `acknowledgeAlarm(id, signal?)`, `createAlarm(input, signal?)`, `resetDemoAlarms()`

### Where We Stopped (Resume Here!)
- [ ] **Step 1 — React Query** *(empty files already created in `src/queries/`)*:
  1. `src/queries/alarmKeys.ts` — key factory `ALARMS_QUERY_KEY` (already explained; user is ready to paste it)
  2. `src/queries/queryClient.ts` — single `QueryClient` + exponential backoff retry with jitter (max 2 retries, never retry `AbortError`)
  3. Replace `src/hooks/useAlarms.ts` + add `src/hooks/useAlarm.ts` using `useQuery` (explicit `staleTime`, `gcTime`, `retry` with comments, passing `{ signal }`)
     *(Note: old Task 1 `useAlarms.ts` has a temporary TS error until replaced here)*
  4. Wrap `src/App.tsx` with `<QueryClientProvider client={queryClient}>` and update pages to read `data.alarms`

### Remaining Steps After Step 1
- [ ] **Step 2:** Acknowledge `useMutation` (`setQueryData` + `invalidateQueries(summary)`) + **Optimistic update with rollback**
- [ ] **Step 3:** Raise Alarm page (`/alarms/new`) with `antd` `Form` validation + redirect to `/alarms/:id`
- [ ] **Step 4:** URL filters with `useSearchParams` (`severity`, `status`, `search`), preserve filters on Back link, delete `src/store/filtersSlice.ts`
- [ ] **Step 5:** Corrupt `localStorage` error screen + **"Reset demo data"** button
- [ ] **Step 6:** `src/hooks/useLiveAlarms.ts` (batch ≤ 1/sec, `seq` gap recovery, `visibilitychange` pause/refetch, header badge: `Live` / `Paused` / `Catching up` + `"updated X s ago"`)
- [ ] **Step 7:** AG Grid on `AlarmListPage` (`src/common/agGridModules.ts` single registration + `themeQuartz.withParams(...)` light/dark)
- [ ] **Step 8:** Accessibility (`aria-live` for new critical alarms, dialog focus trap + return, severity icon + text, visible form labels)
- [ ] **Deliverables:** 1 commit per numbered item, PR to `main`, screenshots/recordings, updated `README.md`, half-page note (`setQueryData` vs `invalidateQueries` vs optimistic updates)

## New Laptop Quick Setup
```powershell
git clone https://github.com/Dhruvpatel2606/alarm-console.git
cd alarm-console
git checkout feat/task-2-alarm-console
npm install
npm run dev
```
