# CLAUDE.md -- Orchestrator UI (SURF)

## Project Overview

SURF's Workflow Orchestrator UI. A Next.js application for managing network
subscriptions, service tickets, workflows, tasks, and NMS (Network Management
System) resources. Built on top of the open-source `orchestrator-ui-library`
monorepo from workfloworchestrator.

The component library comes from npm. For parallel development,
`use-local-orchestrator-ui-components.sh` swaps in a local checkout of the
library (see Library Integration).

Source: GitLab at `git.ia.surfsara.nl:netdev/automation/projects/orchestrator-ui`

## Tech Stack

| Layer            | Technology                                           |
| ---------------- | ---------------------------------------------------- |
| Framework        | Next.js 15 (Pages Router, NOT App Router)            |
| Language         | TypeScript 5 (strict null checks)                    |
| UI components    | Elastic UI (EUI) v113                                |
| Styling          | Emotion CSS-in-JS (`@emotion/react`, `@emotion/css`) |
| State / data     | Redux Toolkit + RTK Query                            |
| Auth             | next-auth v4 + Open Policy Agent (OPA) WASM          |
| i18n             | next-intl v3 (en-GB, nl-NL)                          |
| Error monitoring | Sentry (`@sentry/nextjs`)                            |
| Package manager  | pnpm (version pinned in `packageManager`)            |
| Node version     | 24 (`.nvmrc`, Dockerfile)                            |

## Project Structure

```
pages/                  Next.js pages (routing entry points)
  api/                  API routes (next-auth, proxies)
  nms/                  NMS pages (chassis, services, customers)
  subscriptions/        Subscription detail pages
  service-tickets/      Service ticket pages
  tasks/                Task/workflow execution pages
  metadata/             Metadata exploration pages
components/             React components
  SurfAuthWithPolicy/   Auth + OPA policy wrapper
  SurfBadges/           Status badge components
  SurfLirPrefixes/      LIR/IP prefix management
  SurfNms/              NMS-specific components (chassis, ports, services)
  SurfServiceTickets/   Service ticket components
  SurfSubscriptionDetail/ Subscription detail overrides
  PydanticFormFields/   Custom pydantic form field components
  WfoNestedTable/       Generic nested/expandable table
rtk/                    Redux Toolkit setup
  endpoints/            RTK Query endpoint definitions (~28 files)
  queryFilters/         Custom query filter logic
contexts/               React Context providers (SurfConfig, ErrorMonitoring)
configuration/          App config (env vars -> config objects, policy resources)
types/                  TypeScript types and enums (single types.ts file)
utils/                  Utility functions (sorting, pagination, color mapping)
translations/           i18n JSON files and provider (en-GB.json, nl-NL.json)
smoke-tests/            Playwright E2E tests
charts/                 Helm charts (Kubernetes deployment)
font/                   Custom font files (Inter)
```

## Development Commands

```bash
pnpm install            # Install dependencies (lockfile: pnpm-lock.yaml)
pnpm dev                # Start dev server on port 3001
pnpm build              # Production build
pnpm start              # Run production build
pnpm tsc                # TypeScript type check (no emit)
pnpm lint               # ESLint
pnpm prettier           # Prettier check
pnpm prettier-fix       # Prettier auto-fix
pnpm test               # Jest unit tests
```

Pre-commit hook (Husky) runs in order: local-library check -> tsc -> lint ->
prettier -> test.

pnpm does not hoist transitive dependencies: every package that the code
imports must be listed in `package.json`. Shared versions (`catalog:`) and
overrides live in `pnpm-workspace.yaml`.

ESLint, Jest and TypeScript configuration is local (`eslint.config.mjs`,
`jest.config.cjs`, `tsconfig.json`); there are no `@orchestrator-ui/*` config
packages.

## Code Conventions

### Formatting (Prettier)

- Single quotes
- Trailing commas everywhere
- 2-space indentation
- Import order enforced by `@trivago/prettier-plugin-sort-imports`:
    1. `react` / `react-native`
    2. Third-party packages (`[a-zA-Z]`)
    3. Scoped packages (`@?\\w`)
    4. Path-aliased imports (`@/?\\w`)
    5. Relative imports (`[./]`)
- Blank line between each import group

### Path Aliases

Use `@/*` for absolute imports from the project root:

```typescript
import { SurfLirPrefixStateBadge } from '@/components/SurfBadges/SurfLirPrefixStateBadge';
import { useGetSurfConfig } from '@/contexts';
import { IpPrefixSubscription } from '@/types';
```

### Naming

- SURF-specific components: `Surf*` prefix (e.g., `SurfLirPrefixesList`)
- Library components: `Wfo*` prefix (from `@orchestrator-ui/orchestrator-ui-components`)
- Props types: `ComponentNameProps` suffix
- Custom hooks: `use*` prefix
- Enums and types: PascalCase
- Constants: UPPER_SNAKE_CASE

### Descriptive Variable and Function Names

Name everything after the domain concept it represents. Do not use generic,
short, or abbreviated names. A reader should know what a variable holds without
looking at where it was assigned.

**No abbreviations or single letters**, including in arrow-function callbacks:

| Avoid                     | Use instead                               |
| ------------------------- | ----------------------------------------- |
| `kvp`                     | `keyValuePair`                            |
| `pb`                      | `productBlock`                            |
| `c`, `x`, `v`             | `customer`, `prefixLengthOffset`, `field` |
| `obj`, `res`, `val`, `el` | the name of what it actually is           |
| `idx`, `i` (non-loop)     | `portIndex`, `rowIndex`                   |

**Avoid generic names when a specific one exists.** `item`, `data`, `value`,
`list`, `result`, `object`, and `entry` are too vague on their own. Qualify them
with the concept:

- `items` → `listItems`; `.map((item) => …)` → `.map((listItem) => …)`
- `data` → `subscriptionData`, `portStatusData`
- `result` → `filteredCustomers`, `sortedPorts`

Keep callback parameters consistent with the collection's name. For example,
`ports.map((port) => …)`, `productBlocks.filter((productBlock) => …)`,
`customers.find((customer) => …)`.

**Function names start with a verb** that describes what they do. The codebase
uses these prefixes:

- `get*`: derive or look up a value (`getPortStatusColor`)
- `map*`, `to*`, `transform*`: convert one shape to another
  (`mapProductBlocksToPorts`, `toStringArray`)
- `format*`: produce display strings
- `render*`: return JSX inside a component (`renderListItem`)
- `handle*`: event handlers defined in a component (`handleSubmit`)
- `on*`: callback props passed into a component (`onChange`, `onRemove`)

Name the object of the verb too: `removeListItem`, not `remove`;
`restoreListItem`, not `restore`.

**Booleans** use `is`, `has`, `should`, or `show` prefixes: `isRemoved`,
`hasSubscriptions`, `shouldRefetch`, `showDetails`.

Some older code still uses short names like `pb` and `c`. Don't copy them into
new code. Rename them when you are already editing the surrounding lines.

### Component Patterns

- Functional components with `FC<Props>` typing
- Hooks for all state and side effects (no class components)
- `useOrchestratorTheme()` for theme access (colors, spacing)
- `useTranslations('namespace')` for i18n strings
- `useMemo` / `useCallback` for expensive computations and stable references
- Barrel exports via `index.ts` in each directory

## Data Layer

### RTK Query (primary data fetching)

All API endpoints are defined in `rtk/endpoints/` using the inject pattern:

```typescript
const myApi = orchestratorApi.injectEndpoints({
    endpoints: (build) => ({
        getItems: build.query<ReturnType, ArgsType>({
            query: () => ({ document: myGraphqlQuery }),
            transformResponse: (response: ApiResult): ReturnType => response?.items?.page || [],
        }),
    }),
});
export const { useGetItemsQuery } = myApi;
```

### API Protocol

| Protocol  | Used for                                     | API name constant         |
| --------- | -------------------------------------------- | ------------------------- |
| GraphQL   | Orchestrator core (subscriptions, workflows) | (default)                 |
| GraphQL   | CIM service tickets                          | `ApiName.GRAPHQL_CIM`     |
| GraphQL   | NMS API                                      | `ApiName.GRAPHQL_NMS_API` |
| REST      | CIM ticket mutations (POST/PUT/DELETE)       | `ApiName.CIM`             |
| REST      | NMS port/chassis data                        | `ApiName.NMS`             |
| WebSocket | Real-time data (GNMI, port status, traffic)  | via dedicated hooks       |

Custom APIs are registered in `_app.tsx` via the `customApis` array passed to
`StoreProvider`.

### Cache Invalidation

RTK Query cache tags are used for mutations. See `utils/surfCacheTag.ts` for
tag generation helpers. Mutations use `invalidatesTags` to trigger refetches.

## Authentication & Authorization

### Stack

1. **next-auth** -- session management, OAuth2/OIDC via Keycloak
2. **OPA (Open Policy Agent)** -- fine-grained authorization via WASM policy bundles

### Flow

- `SessionProvider` wraps the app for session state
- `SurfAuthWithPolicy` loads OPA WASM bundle and evaluates policies
- Page-level checks: `usePolicy()` hook with `isAllowed(PolicyResource.X)`
- Render-level checks: `<WfoPolicyRenderPageFallback resource={...}>`
- Auth can be disabled via `OAUTH2_ACTIVE=false` env var

Policy resources are defined in `configuration/policy-resources-surf.ts`.

## Internationalization

- Framework: `next-intl`
- Locales: `en-GB` (default), `nl-NL`
- Translation files: `translations/en-GB.json`, `translations/nl-NL.json`
- Provider: `translations/translationsProvider.tsx` merges SURF-specific
  translations with shared library translations

Usage:

```typescript
const t = useTranslations('namespaceName');
// In JSX: {t('keyName')}
```

Add new keys to both translation files. Namespace structure matches feature
areas (e.g., `lirPrefixes.*`, `nms.*`, `serviceTickets.*`, `common.*`).

## Testing

### Unit Tests (Jest)

- File pattern: `*.spec.ts` / `*.spec.tsx`
- Config: `jest.config.cjs`
- Coverage directories: `utils/`, `types/`, `pages/`, `configuration/`, `components/`
- Run: `pnpm test`

### E2E / Smoke Tests (Playwright)

- Directory: `smoke-tests/`
- Config: `smoke-tests/playwright.config.ts`
- Target: `https://smoke-tests-dev.test.automation.surf.net`
- Docs: `docs/smoke-tests.md`
- Excluded from Jest and TSConfig

## Git Workflow

- Always commit work on a feature branch, never directly on `main`.
- The developer creates a merge request from the branch in GitLab.
- Claude must NEVER deploy, create tags, or run `npm version`.

Development environment: Okteto (cloud-based dev namespaces).

### CI/CD (reference only -- Claude does not trigger these)

| Trigger          | Target environment |
| ---------------- | ------------------ |
| Commit to `main` | Development        |
| Git tag (`v*`)   | Production         |

CI/CD: GitLab CI (`.gitlab-ci.yml`).
Stages: pre-build -> build -> test -> request deployment -> update deployment -> deploy.
A scheduled pipeline with `RECURRING_TASK=package-updates` runs only the
`create package update issue` job, which opens a package update reminder issue. Local jobs skip pipelines that have `RECURRING_TASK` set.
Container: Docker multi-stage build (node:22-alpine -> distroless).
Orchestration: Helm charts in `charts/`, Okteto for dev namespaces.

## Library Integration

The app depends on `@orchestrator-ui/orchestrator-ui-components`, pinned to a
specific version in package.json.

After the library publishes a new version to npm, update this app with
`./update-orchestrator-ui-components.sh`.

For parallel development with the library, run
`./use-local-orchestrator-ui-components.sh`. It clones the library into
`./orchestrator-ui-components` (gitignored), points the dependency to
`file:./orchestrator-ui-components` and runs the library in watch mode. The
resulting changes to `package.json`, `pnpm-lock.yaml` and `pnpm-workspace.yaml`
must not be committed (the pre-commit hook blocks this).

### Component Overrides

The app overrides library components via `OrchestratorComponentOverride` in
`_app.tsx`:

- `startPage` overrides from `pages/index.tsx`
- `subscriptionDetail` overrides from `pages/subscriptions/[subscriptionId].tsx`

## Environment Configuration

Env vars are loaded server-side in `configuration/configuration.ts` via
`getInitialOrchestratorConfig()` and `getInitialSurfConfig()`, then passed to
the client through `getInitialProps`.

See `.env.example` for all variables and three documented scenarios:

1. Okteto namespace (auth optional)
2. Development with auth (Keycloak)
3. Production

Key feature flags: `USE_WEB_SOCKETS`, `USE_THEME_TOGGLE`,
`ENABLE_AO_STACK_STATUS`, `SHOW_WORKFLOW_INFORMATION_LINK`.

Never read `.env` or `.env.local` directly (blocked in `.claude/settings.json`).

## Domain Concepts

- **Subscription**: A provisioned network service instance with a lifecycle
- **Workflow**: An automated process that modifies subscriptions (create, modify, terminate)
- **Task**: A background job or scheduled workflow execution
- **Service Ticket**: A CIM (Change Impact Management) ticket tracking planned work impact
- **LIR Prefix**: An IP address prefix managed through RIPE/IPAM
- **NMS**: Network Management System -- chassis, ports, and services
- **Product Block**: A reusable building block that defines part of a subscription
