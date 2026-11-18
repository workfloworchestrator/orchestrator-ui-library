# SURF Readme v2.

Current node version: see `.nvmrc`

The package manager is **pnpm** (the lockfile is `pnpm-lock.yaml`). The version is pinned in the
`packageManager` field of `package.json`; run `corepack enable` to use it automatically.

## Smoke tests

See [smoke-tests](docs/smoke-tests.md) documentation.

## Updating the component library

If there is a new version of `@orchestrator-ui/orchestrator-ui-components` updating to the latest version adds the
new features and fixes automatically in most cases.

```bash
pnpm update @orchestrator-ui/orchestrator-ui-components
```

Or use `./update-orchestrator-ui-components.sh`.

## Releasing to Development

Any commit on the `main` branch will trigger a deploy to Development, this includes merging pull requests

## Releasing to Production

A deploy to Production is triggered when a new tag is created.

1. Bump version in package.json and create tag. Execute one of the following commands:

```bash
npm version major
```

```bash
npm version minor
```

```bash
npm version patch
```

2. Push the tag:

```bash
git push --follow-tags
```

## Start development on the app

Instructions to get started with development on orchestrator-ui.

- Clone this repository and run `pnpm install`
- Copy `.env.example` to `.env` and follow the instructions at the top of the file to configure it for the right environment
- Run `pnpm dev` to start the development server on port 3001

Key environment variable groups:

| Group            | Variables                                                           | Purpose                   |
| ---------------- | ------------------------------------------------------------------- | ------------------------- |
| Orchestrator API | `ORCHESTRATOR_API_HOST/PATH`, `ORCHESTRATOR_GRAPHQL_HOST/PATH`      | Core orchestrator backend |
| CIM              | `CIM_API_HOST/PATH`, `CIM_GRAPHQL_PATH`                             | Service ticket API        |
| NMS              | `NMS_API_GRAPHQL_HOST`, `NMS_API_GRAPHQL_PATH`                      | Network Management System |
| Auth             | `OAUTH2_ACTIVE`, `OAUTH2_CLIENT_ID/SECRET`, `OPA_PUBLIC_BUNDLE_URL` | Keycloak + OPA            |
| Sentry           | `SENTRY_DSN_URL`, `SENTRY_ENVIRONMENT`                              | Error monitoring          |

## Developing with a local component library

By default the app installs the component library from npm. To work on the
library and the app together, run:

```sh
./use-local-orchestrator-ui-components.sh
```

This clones the [orchestrator-ui-library](https://github.com/workfloworchestrator/orchestrator-ui-library)
into `./orchestrator-ui-components` when it is not
there yet, builds it, and points the dependency in `package.json` to
`file:./orchestrator-ui-components`. It then runs `pnpm run dev` inside
`./orchestrator-ui-components` to rebuild the library on changes.

pnpm hardlinks the library into `node_modules`, and on Linux inotify does not
report writes done through the other path of a hardlink. The script therefore
runs `tsup --watch` with an `--onSuccess` command that replaces the files in the
installed copy with fresh ones after every rebuild, so `next dev` notices it.

Changes to the library are now picked up by your local app. Changes in the
`orchestrator-ui-library` folder are pointed at the https://github.com/workfloworchestrator/orchestrator-ui-library/
repository and can be offered as a pull request there.

The changes to `package.json`, `pnpm-lock.yaml` and `pnpm-workspace.yaml`
must not be committed. To go back to the npm release:

```sh
git checkout package.json pnpm-lock.yaml pnpm-workspace.yaml && pnpm install
```
