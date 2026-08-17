# SURF Readme v2.

Current node version: `v21.6.1`

## Smoke tests

See [smoke-tests](docs/smoke-tests.md) documentation.

## Updating library version in package-lock.json.

Since the version of dependency `@orchestrator-ui/orchestrator-ui-components` is `*` for proper usage in our Turborepo, we still need to update package-lock.json to make the build command build the app with the latest library version.
After publishing a new version to npm, the current repository need to be manually updated.

Note: the command below can only be executed when the app is not part of the monorepo setup.

```bash
npm update @orchestrator-ui/orchestrator-ui-components
npm update @orchestrator-ui/eslint-config-custom
npm update @orchestrator-ui/jest-config
npm update @orchestrator-ui/tsconfig
```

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

- Clone this repository and run `npm install`
- Copy `.env.example` to `.env` and follow the instructions at the top of the file to configure it for the right environment
- Run `npm run dev` to start the development server on port 3001

Key environment variable groups:

| Group            | Variables                                                           | Purpose                   |
| ---------------- | ------------------------------------------------------------------- | ------------------------- |
| Orchestrator API | `ORCHESTRATOR_API_HOST/PATH`, `ORCHESTRATOR_GRAPHQL_HOST/PATH`      | Core orchestrator backend |
| CIM              | `CIM_API_HOST/PATH`, `CIM_GRAPHQL_PATH`                             | Service ticket API        |
| NMS              | `NMS_API_GRAPHQL_HOST`, `NMS_API_GRAPHQL_PATH`                      | Network Management System |
| Auth             | `OAUTH2_ACTIVE`, `OAUTH2_CLIENT_ID/SECRET`, `OPA_PUBLIC_BUNDLE_URL` | Keycloak + OPA            |
| Sentry           | `SENTRY_DSN_URL`, `SENTRY_ENVIRONMENT`                              | Error monitoring          |

## Start development on the app and library

Instructions to get started with development on orchestrator-ui and orchestrator-ui-library at the same time.

- Clone the https://github.com/workfloworchestrator/orchestrator-ui-library repository somewhere on your machine
- From it's README, follow the "install and run" steps until the submodules have been initialized and updated, then stop and continue here

Now we'll setup the orchestrator-ui as an app within the library.
Commands are to be executed from the orchestrator-ui-library repository root, unless specified otherwise.

```sh
cd apps/
git clone git@git.ia.surfsara.nl:netdev/automation/projects/orchestrator-ui.git wfo-ui-surf
cp wfo-ui-surf/.env.example wfo-ui-surf/.env
cd ..
nvm use v21
npm install
```

- Read the instructions at the top of `apps/wfo-ui-surf/.env` to configure it for the right environment
- Run `npm run dev:surf`
- Navigate to http://localhost:3001 and wait for the initial compile to finish
- If anything doesn't work, check your console for `wfo-ui:dev: Warning: Missing required environment variables:` warnings.

Now you can, for example, edit library components in `./packages/orchestrator-ui-components/src/components` and see the effect in your browser.
If the changes don't show, double check that `./apps/wfo-ui-surf/package.json` has `"@orchestrator-ui/orchestrator-ui-components": "*"` (and not a specific version pin).
