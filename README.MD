# Journey Builder: Prefill Configuration

A React + TypeScript implementation of the Avantos Journey Builder challenge. It
loads a blueprint (a DAG of forms) from the `action-blueprint-graph-get` endpoint,
lists the forms, and lets you **view and edit the prefill mapping** of each form's
fields. A field can be prefilled from:

1. fields of forms it **directly** depends on,
2. fields of forms it **transitively** depends on,
3. **global data** (mocked Action and Client Organization properties).

Each of these is a separate, pluggable **data source**. Any combination can be
switched on, off or reordered through configuration, and a new source is one
small file plus one line to register it.

| Prefill panel (Form D)                     | Data source picker           |
| ------------------------------------------ | ---------------------------- |
| ![Prefill panel](assets/prefill-panel.png) | ![Picker](assets/picker.png) |

This project started from the Claude-generated starter provided with the
challenge. Every improvement is a separate commit; see
[Improvements over the starter](#improvements-over-the-starter).

---

## Contents

- [Running locally](#running-locally)
- [Configuration](#configuration)
- [How it works](#how-it-works)
- [Architecture](#architecture)
- [Data sources and how to add one](#data-sources-and-how-to-add-one)
- [Testing](#testing)
- [Improvements over the starter](#improvements-over-the-starter)
- [Assumptions, trade-offs and next steps](#assumptions-trade-offs-and-next-steps)

---

## Running locally

**Prerequisite:** Node 22 or later (`nvm use` reads `.nvmrc`).

```bash
npm install
npm run dev:all        # mock API on :3000 + app on http://localhost:5173
```

`dev:all` starts both processes with prefixed logs and stops both if one
fails. The mock server is vendored in [`mock-server/`](mock-server/), so no
separate clone is needed.

| Command            | What it does                                                 |
| ------------------ | ------------------------------------------------------------ |
| `npm run dev:all`  | Mock server **and** app together                             |
| `npm run server`   | Mock server only (http://localhost:3000)                     |
| `npm run dev`      | App only (expects the server to be running)                  |
| `npm run test`     | Tests in watch mode                                          |
| `npm run test:run` | Tests once                                                   |
| `npm run check`    | Lint + format check + typecheck + tests + build (same as CI) |
| `npm run build`    | Typecheck and production build                               |

If the app cannot reach the server it shows the reason and a **Try again**
button.

---

## Configuration

All configuration is read and validated once in
[`src/config/env.ts`](src/config/env.ts). Copy `.env.example` to `.env` to
override any of it.

| Variable                    | Default                         | Purpose                                                |
| --------------------------- | ------------------------------- | ------------------------------------------------------ |
| `VITE_API_BASE_URL`         | `http://localhost:3000`         | API base URL                                           |
| `VITE_TENANT_ID`            | `1`                             | Path parameter of the graph endpoint                   |
| `VITE_BLUEPRINT_ID`         | `bp_01jk766tckfwx84xjcxazggzyc` | Path parameter of the graph endpoint                   |
| `VITE_API_TIMEOUT_MS`       | `10000`                         | Request timeout                                        |
| `VITE_PREFILL_DATA_SOURCES` | _(all, in default order)_       | Active data sources, comma-separated, in display order |

Examples:

```bash
VITE_PREFILL_DATA_SOURCES=direct-dependencies                      # direct parents only
VITE_PREFILL_DATA_SOURCES=global-data,transitive-dependencies      # any subset, any order
```

An invalid value (bad URL, unknown or repeated data source id) stops the app
at startup and shows a message on screen saying exactly what is wrong.

---

## How it works

**The DAG.** Each form node depends on zero or more upstream nodes. In the
sample blueprint:

```mermaid
flowchart LR
  A[Form A] --> B[Form B] --> D[Form D] --> F[Form F]
  A --> C[Form C] --> E[Form E] --> F
```

For **Form D**, Form B is a _direct_ dependency (one edge away) and Form A is
_transitive_ (two edges away). For **Form F**, D and E are direct and A, B and C
are transitive. Form A is reachable through two paths but is listed once.

**The UI flow.**

1. The forms are listed in dependency order (each after the forms it depends on).
2. Clicking a form shows its prefill panel: every data field (buttons are
   excluded) and its current source.
3. A configured field shows `Form A.email` and an **×** that clears it.
4. Clicking an unconfigured field opens the picker. It lists the options from
   every active data source, grouped by source, with search. You pick an
   option and press **Select**.

---

## Architecture

### Layers

Arrows point from a layer to the layers it uses. Nothing points upward, so lower layers never import React or the UI.

```mermaid
flowchart TB
  UI["UI components<br/>features/*/components, components/ui"]
  State["State<br/>PrefillMappingsProvider (useReducer + Context)<br/>DataSourcesContext, useAsync"]
  Sources["Prefill data sources<br/>DataSource implementations, registry, config"]
  Services["Services<br/>BlueprintService, GlobalDataService"]
  Domain["Domain<br/>models, FormGraph"]
  Api["API boundary<br/>Zod DTO schema + mapper"]
  Http["HttpClient<br/>single gateway for HTTP"]
  UI --> State
  State --> Sources
  State --> Services
  Sources --> Services
  Sources --> Domain
  Services --> Api --> Http
  Services --> Domain
```

The data pipeline for the blueprint:

```
HttpClient.get  ->  Zod validation (DTO)  ->  mapper  ->  Blueprint (domain model)  ->  FormGraph
```

Components never see the raw API JSON. If the API shape changes, only the DTO
schema and the mapper change.

### Folder structure

```
src/
  app/                 App + AppProviders (error boundary, shared contexts)
  pages/               JourneyBuilderPage: loads the blueprint, handles loading/error
  features/
    journeyBuilder/    JourneyBuilder (graph + state setup), JourneyBuilderWorkspace (layout)
    forms/             FormList, FormListItem, toFormListItems
    prefill/
      components/      PrefillPanel, PrefillFieldRow, DataSourcePickerModal, OptionGroupSection
      dataSources/     DataSource implementations, DataSourceRegistry, config, context
      state/           prefillReducer, PrefillMappingsProvider + context hooks, input_mapping I/O
      hooks/           usePrefillOptions
      utils/           loadOptionGroups, option filtering/grouping, prefillable fields
      types.ts         DataSource, PrefillOption(Group), PrefillSource, mappings
      constants.ts     DataSourceId, DependencyKind
  components/ui/       Generic, reusable UI: Modal, Button, SearchInput, Badge, Loading/Error/EmptyState
  domain/
    models/            Blueprint, FormNode, FormDefinition, FormField, field type constants
    graph/FormGraph.ts DAG queries: direct / transitive / all dependencies, topological order
  services/            BlueprintService, GlobalDataService (+ shared instances)
  api/                 apiClient, endpoints, Zod DTO schema, mapper, response validation
  lib/http/            HttpClient, typed errors, request types
  config/env.ts        Validated environment configuration
  hooks/useAsync.ts    Generic loading/success/error hook with cancellation and retry
  utils/               describeError (user-facing error text)
  test/                Fixture (the real graph.json) and render helper
```

### Component tree

```
App
└─ AppProviders                      ErrorBoundary + DataSourcesContext
   └─ JourneyBuilderPage             useAsync(load blueprint) -> Loading | Error | ↓
      └─ JourneyBuilder              FormGraph (memoised) + PrefillMappingsProvider
         └─ JourneyBuilderWorkspace  UI state: selected form id, editing field key
            ├─ FormList → FormListItem
            ├─ PrefillPanel → PrefillFieldRow          reads/clears mappings via context
            └─ DataSourcePickerModal                   usePrefillOptions → all active sources
               └─ Modal → SearchInput, OptionGroupSection → Badge
```

`components/ui` holds generic building blocks with no knowledge of prefill.
`features/*` holds the components that know the domain.

### State management

| Kind of state                              | Where it lives                                                | Why                                                                                         |
| ------------------------------------------ | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Server data (the blueprint)                | `useAsync` in `JourneyBuilderPage`                            | Fetched once; loading/error/retry and cancellation handled in one reusable hook             |
| Prefill mappings (nodeId → field → source) | `useReducer` in `PrefillMappingsProvider`, shared via Context | Updated from several components; reducer is a pure, unit-tested function                    |
| Active data sources                        | `DataSourcesContext`                                          | Chosen once from config at startup; tests inject any combination                            |
| UI state (selected form, editing field)    | `useState` in `JourneyBuilderWorkspace`                       | Local to the screen; stores **ids** rather than copies of objects, so it can never go stale |

Mappings use **two contexts**, one for state and one for actions. Components
that only change mappings subscribe to the actions object, which never
changes, so they don't re-render on every mapping change. No Redux or React
Query: the app has one request and one piece of shared state, and plain React
covers both.

---

## Data sources and how to add one

### The interface

Every source of prefill data implements one interface
([`features/prefill/types.ts`](src/features/prefill/types.ts)):

```ts
interface DataSource {
  readonly id: string; // stable id, stored on every mapping it creates
  readonly label: string; // shown as a section heading in the picker
  getOptionGroups(
    context: DataSourceContext,
  ): PrefillOptionGroup[] | Promise<PrefillOptionGroup[]>;
}

interface DataSourceContext {
  graph: FormGraph; // the whole DAG
  targetNode: FormNode; // the form being configured
  signal?: AbortSignal; // cancelled when the picker closes
}
```

A source returns **groups of options** (for example "Form A" → `email`, `name`, …).
The picker renders whatever comes back and never names a specific source.
Sources may be synchronous or async. They are queried in parallel with
`Promise.allSettled`, so a failing source shows a warning and the others
still work.

### Built-in sources

| Id                        | Offers                                                  | File                                   |
| ------------------------- | ------------------------------------------------------- | -------------------------------------- |
| `direct-dependencies`     | Fields of forms one edge upstream                       | `dataSources/formDependencySources.ts` |
| `transitive-dependencies` | Fields of forms two or more edges upstream              | `dataSources/formDependencySources.ts` |
| `global-data`             | Action / Client Organization properties (async service) | `dataSources/globalDataSource.ts`      |

Direct and transitive sources share one factory,
`createFormDependencySource({ kind })`. They differ only in which forms they
select, so each can be used on its own.

### Choosing sources: configuration, not code

`VITE_PREFILL_DATA_SOURCES` lists the active sources in display order (see
[Configuration](#configuration)). `DataSourceRegistry.resolve(ids)` turns ids
into sources and rejects unknown ids at startup.

### Adding a new source in 3 steps

Example: a "Current user" source.

**1. Implement it**: `src/features/prefill/dataSources/currentUserSource.ts`

```ts
import type { DataSource } from "@/features/prefill/types";

export const currentUserSource: DataSource = {
  id: "current-user",
  label: "Current user",
  getOptionGroups: () => [
    {
      id: "user",
      label: "Current User",
      options: [
        { key: "user.email", label: "email" },
        { key: "user.full_name", label: "full_name" },
      ],
    },
  ],
};
```

For data that comes from an API, make `getOptionGroups` `async` and call a
service that uses the shared `HttpClient`. `globalDataSource.ts` is the
template for this.

**2. Register it** in
[`dataSources/createDataSourceRegistry.ts`](src/features/prefill/dataSources/createDataSourceRegistry.ts):

```ts
  .register(currentUserSource)
```

**3. Turn it on.** Either add its id to `DEFAULT_DATA_SOURCE_IDS` in
[`dataSources/config.ts`](src/features/prefill/dataSources/config.ts), or
include it in `VITE_PREFILL_DATA_SOURCES`.

No component, hook, reducer or type changes. The new source appears in the
picker, and its selections are saved, displayed and cleared like any other.
To test it, render with
`renderWithDataSources(ui, [currentUserSource])`, or call
`loadOptionGroups([currentUserSource], context)`.

---

## Testing

```bash
npm run test:run
```

42 tests in 8 files, covering each layer once:

| File                                               | Covers                                                                                              |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `lib/http/HttpClient.test.ts`                      | URL/query building, JSON body, HTTP error, network error, bad JSON, timeout, cancellation           |
| `services/BlueprintService.test.ts`                | Endpoint path, DTO → domain mapping, rejection of malformed payloads                                |
| `domain/graph/FormGraph.test.ts`                   | Direct/transitive/all dependencies, shared ancestor, direct-and-indirect, cycles, topological order |
| `features/prefill/dataSources/dataSources.test.ts` | Each source alone, registry order and errors, any combination of sources, partial failure           |
| `features/prefill/state/prefillState.test.ts`      | Reducer immutability, set/clear, `input_mapping` round trip                                         |
| `features/journeyBuilder/JourneyBuilder.test.tsx`  | End to end in the DOM: map → show → clear, Escape, search, config with only global data             |
| `pages/JourneyBuilderPage.test.tsx`                | Server down → actionable error → Retry recovers                                                     |
| `components/ErrorBoundary.test.tsx`                | Render errors show a fallback                                                                       |

Tests use the **real `graph.json`** as their fixture, so they can't drift from
what the server returns. `fetch` and services are injected or stubbed, so no
test needs a running server. Components are rendered inside `StrictMode`, as in the real app, so effects are exercised the way development runs them (mounted, cleaned up, mounted again).

**What I would add next:** a browser E2E smoke test (Playwright) against
`dev:all`, accessibility checks (axe), and unit tests for the smaller UI
primitives.

---

## Improvements over the starter

The `starter-baseline` tag marks the starter exactly as provided. See
everything that changed with:

```bash
git log --oneline starter-baseline..main
git diff starter-baseline..main --stat
```

| Area              | Starter                                                                                         | Now                                                                                           | Commit                      |
| ----------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | --------------------------- |
| Data sources      | One provider returned direct **and** transitive forms together, so "direct only" was impossible | Separate `direct-dependencies` and `transitive-dependencies` sources built from one factory   | `refactor(prefill)`         |
| Combining sources | Edit a hardcoded array (a code change)                                                          | `DataSourceRegistry` + `VITE_PREFILL_DATA_SOURCES` (configuration)                            | `refactor(prefill)`         |
| Future sources    | Synchronous only                                                                                | Sync or async; parallel loading; one failing source doesn't break the picker                  | `refactor(prefill)`         |
| Naming            | `PrefillProvider` (clashes with React's Context "Provider")                                     | `DataSource`                                                                                  | `refactor(prefill)`         |
| HTTP              | `fetch` called inline, plain `Error` strings                                                    | Single `HttpClient` (get/post/put/patch/delete, timeout, cancellation, typed errors)          | `feat(http)`                |
| API data          | `response.json() as BlueprintGraph` (no runtime check), snake_case used in components           | Zod validation → mapper → domain models; components never see the wire format                 | `refactor(domain)`          |
| Graph logic       | Re-indexed per call; `edges` and `prerequisites` both in play                                   | `FormGraph` indexed once; one merged edge list; topological order                             | `refactor(domain)`          |
| State             | `useState` in a 90-line `App` with `graph!` assertions, callbacks passed down                   | `useReducer` + two contexts; hydrated from `input_mapping`; UI state stores ids               | `refactor(ui)`              |
| Components        | Four components plus a god `App`                                                                | Page → builder → workspace → feature components; generic `components/ui`                      | `refactor(ui)`              |
| Modal             | Selected on first click; no Escape, no focus handling, no portal                                | Portal, `role=dialog`, Escape, focus in/out, pick then **Select**, search, collapsible groups | `refactor(ui)`              |
| Errors            | Message string only                                                                             | Actionable messages, Retry, error boundary                                                    | `refactor(ui)`, `feat(app)` |
| Tests             | Hand-trimmed fixture that had already drifted from the server data                              | Real `graph.json`; HTTP, service, graph, sources, reducer, integration and page tests         | `test:`, and per layer      |
| Tooling           | React 18, no lint/format, build cache committed                                                 | React 19, Vite 8, ESLint + Prettier, strict TS (`noUncheckedIndexedAccess`), CI               | `chore:`, `ci:`             |
| Running           | Clone the mock server separately                                                                | Vendored; `npm run dev:all`                                                                   | `chore:`                    |

---

## Assumptions, trade-offs and next steps

- **`input_mapping` format.** Every node in the mock data has
  `input_mapping: {}`, so the stored format is unknown. I assume
  `{ [fieldKey]: { source_id, option_key, label } }`. Only
  `features/prefill/state/inputMapping.ts` knows this format.
- **Mappings are not persisted.** No save endpoint exists. `toInputMapping`
  already produces the payload; saving would be a `BlueprintService` method
  using `HttpClient.put`.
- **Type compatibility.** Any field can currently be mapped from any field (for
  example a checkbox group from an email). Filtering options by compatible
  type would be a small change: pass the target field in `DataSourceContext`,
  have sources declare a `dataType` on each option, and filter once in
  `loadOptionGroups` so every source (including future ones) gets it.
- **Configured fields aren't clickable.** This follows the brief: X clears the
  field, and clicking an empty field opens the picker. To change a mapping,
  clear it and pick again.
- **Focus after selecting.** Focus moves into the picker (search box) and
  returns to the field when the picker is cancelled. After a successful
  mapping, the button that opened it is replaced by the configured row, so
  focus falls back to the page. Moving focus to the new clear button would
  fix this.
- **Global data is mocked** behind an async service, as the brief allows.
- **Why a custom `Modal` and not `<dialog>`:** the native dialog would give
  focus trapping for free, but jsdom (the test DOM) does not implement
  `showModal()`. The custom modal covers Escape, backdrop and focus
  restoration; a Tab focus trap is the remaining gap.
