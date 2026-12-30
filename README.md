# Alarm Console (Task 1 — React Fundamentals)

A multi-page React + TypeScript + Vite alarm console with lazy-loaded routing, Zustand state management, scoped SCSS styling, and a simulated mock API where every data view handles loading, empty, and error states.

## How to Run

```bash
npm install
npm run dev
```

### Verification Commands

```bash
npx tsc -b
npm run lint
npm run build
```

## Folder Layout

```text
Alarm/
├── index.html                           # Browser HTML entry point mounting #root
├── package.json                         # Exact pinned dependencies (no ^ or ~) and scripts
├── tsconfig.json                        # Root TypeScript project references
├── tsconfig.app.json                    # App TS config (strict: true, @src/* path alias)
├── tsconfig.node.json                   # Node TS config for vite.config.ts
├── vite.config.ts                       # Vite bundler config with matching @src alias
├── .oxlintrc.json                       # Oxlint rules (React hooks + fast refresh)
├── README.md                            # Project docs, rules, and architecture note
└── src/
    ├── main.tsx                         # Entry point: loads tokens.scss and mounts <App />
    ├── App.tsx                          # Connects Zustand theme to antd ConfigProvider + RouterProvider
    ├── components/
    │   ├── AppLayout/
    │   │   ├── AppLayout.tsx            # Shared top navigation bar (<Link>) and <Outlet />
    │   │   └── AppLayout.scss           # Scoped nt- layout styles
    │   └── PageBoundary/
    │       ├── PageBoundary.tsx         # ErrorBoundary outside <Suspense>, keyed per route
    │       ├── PageBoundary.types.ts    # Props and state TypeScript interfaces
    │       └── PageBoundary.scss        # Scoped nt- error/fallback styles
    ├── hooks/
    │   └── useAlarms.ts                 # Fetches alarms in useEffect with unmount cleanup & retry
    ├── mock/
    │   ├── alarms.ts                    # AlarmSeverity, AlarmStatus, Alarm types + 4 mock alarms
    │   └── mockApi.ts                   # Simulated delay, SHOULD_FAIL, and RETURN_EMPTY flags
    ├── pages/
    │   ├── AlarmDetailPage/
    │   │   ├── AlarmDetailPage.tsx      # /alarms/:alarmId — every field + Back link
    │   │   └── AlarmDetailPage.scss
    │   ├── AlarmListPage/
    │   │   ├── AlarmListPage.tsx        # /alarms — sortable/filterable antd Table + dayjs tooltips
    │   │   └── AlarmListPage.scss
    │   ├── NotFoundPage/
    │   │   ├── NotFoundPage.tsx         # * — 404 fallback page with link to Summary
    │   │   └── NotFoundPage.scss
    │   ├── SettingsPage/
    │   │   ├── SettingsPage.tsx         # /settings — light/dark theme Switch
    │   │   └── SettingsPage.scss
    │   └── SummaryPage/
    │       ├── SummaryPage.tsx          # / — alarm counts by severity in antd Cards
    │       └── SummaryPage.scss
    ├── routes/
    │   └── routeObjects.tsx             # All 5 routes defined with React.lazy + PageBoundary
    ├── services/
    │   └── alarmService.ts              # Clean API boundary: getAlarms() and getAlarm(id)
    ├── store/
    │   ├── filtersSlice.ts              # Last-used severity and search filters
    │   ├── uiSlice.ts                   # Light/dark theme state and toggleTheme()
    │   └── store.ts                     # Single Zustand store combining both slices
    └── styles/
        └── tokens.scss                  # Light/dark CSS variables, spacing, and :focus-visible outline
```

## Project Rules

- **Pinned dependencies:** Exact versions in `package.json` (no `^` or `~`).
- **Strict TypeScript:** `strict: true`, no `any`, and `import type` for type-only imports.
- **Routing:** Imports from `react-router` only (never `react-router-dom`). Every page is loaded with `React.lazy` and wrapped in `<PageBoundary key="...">`.
- **State:** Alarm data never goes into Zustand. Object selectors must use `useShallow`.
- **Styling:** Every custom CSS class starts with `nt-` in kebab-case. Colors, spacing, and radii live in `src/styles/tokens.scss` (no hard-coded hex values in component styles).
- **Imports & structure:** No barrel files (`index.ts` re-exports). Import order: external packages → `@src/` → relative imports → `.scss` last.

---

## Architecture Note: Why Every Page Is Lazy-Loaded & Why ErrorBoundary Sits Outside `Suspense`

**Why every page is lazy-loaded (`React.lazy`):**
Without code splitting, Vite bundles all five pages (including heavy dependencies like `antd`'s `Table` and `dayjs`) into one large JavaScript file that the browser must download before showing anything. Wrapping each page import in `React.lazy` splits each route into its own small chunk. A user opening `/` only downloads `SummaryPage`, keeping initial load fast while deferring `AlarmListPage` or `SettingsPage` until they actually navigate there.

**Why the ErrorBoundary sits outside `Suspense` (with a `key` per route):**
`<Suspense>` handles the *pending* state while a lazy chunk downloads, showing a fallback UI until the code arrives. However, two failures can happen: (1) the lazy chunk itself fails to load (for example, a network drop), or (2) the page throws a runtime error while rendering. Placing the ErrorBoundary **outside** `<Suspense>` ensures it catches *both* failures and renders a recovery UI with a Retry button instead of a blank screen. Giving `<PageBoundary>` a unique `key` per route forces React to mount a fresh boundary instance when switching routes, so an error on one page never stays stuck when navigating to another.
