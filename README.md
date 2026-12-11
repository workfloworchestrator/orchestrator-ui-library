# Workflow Orchestrator UI Library

This package contains the pages and components that are meant to be used in an app that serves the frontend to a [workflow orchestrator backend][1]. Its source code lives in the [Orchestrator UI library][4] repository.

## Workflow Orchestrator

The [Workflow Orchestrator Programme][1] is an open source collaboration developing software, tools and best practices for automating and orchestrating networks. Our vision is to create an ecosystem of Software that enables users to Automate and Orchestrate their network.
This package contains the frontend components and pages used with an orchestrator backend, visit the [Workflow Orchestrator Programme][1] website or the github page for [orchestrator core][2] for more information on running a workflow orchestrator.

### Example frontend setup

This package is meant to be consumed by an app that connects it to a running workflow orchestrator. For an example setup have a look at the [example orchestrator ui][3].

### Styles

The library imports its own stylesheet (`dist/index.css`), so you do not need to do anything. It holds the design
tokens (`--wfo-*` CSS variables) and the styles of the components. `WfoPageTemplate` switches the tokens between light
and dark mode. Without `WfoPageTemplate`, set `data-wfo-color-mode="light"` or `"dark"` on `<html>` yourself; until
then, the OS setting decides.

Your bundler must support CSS imports from `node_modules`. Next.js, Vite and webpack with a CSS loader do. For Jest,
map CSS files to a stub; `next/jest` does this for you.

## Development

This repository only contains the library; it does not run on its own. To develop it, clone it into an app that uses the
library (for example the [example orchestrator ui][3]) and add it to that app's workspace, so the app uses the local
code instead of the version from npm:

```bash
cd <your-app>
git clone git@github.com:workfloworchestrator/orchestrator-ui-library.git orchestrator-ui-components
```

Make sure the app ignores the cloned folder in its own `.gitignore`. Inside the library folder:

```bash
pnpm install
pnpm run dev      # rebuild dist/ on every change
pnpm run test
pnpm run lint
pnpm run tsc
pnpm run prettier
```

## Contributing

Each PR, which typically addresses an existing ticket from the issue list, should have a reference to the issue (eg use the issue number in the branch name). Furthermore the PR should include a changeset describing the changes of the PR, which will become part of the changelog in NPM.

## Pull requests

Open PRs as **draft** and click _Ready for review_ once CI passes. That triggers one Greptile review.

- To request another review, add the `greptile-review` label. The number of reviews per PR is limited; admins can exceed it.
- PRs from authors without write access are not reviewed automatically; a maintainer adds `greptile-review`.
- Admins can add `greptile-review-trex` for an in-depth review.

## Release and publish

### Preparing the release

```bash
pnpm run changeset
```

- Include the changes made by this command in pull requests to the main branch
- Specifies the type of version bump (`major`, `minor` or `patch`)
- Adds a description or release notes for the release
- All entries will be saved in a `.md` file in the `.changeset` folder

Once the pull-request with a changeset file is merged to the main branch another PR is opened by the Changesets-bot to update the version number of the package. When this pull request gets merged to main an automatic publish to NPM will be performed.

### Release to NPM

Just merge the `Version Packages` PR into main, and the package will be published to npm automatically. The release is tagged as `v<version>`.

#### RC releases

A release candidate (RC) can be published to npm by triggering the `Publish RC to NPM` workflow manually:

1. Go to the [Actions tab](https://github.com/workfloworchestrator/orchestrator-ui-library/actions/workflows/publish-rc-to-npm.yml) of the repository and select `Publish RC to NPM` (`.github/workflows/publish-rc-to-npm.yml`).
2. Click `Run workflow`, select the branch to release from (usually `main`) and start the run.

The workflow requires at least one changeset `.md` file in the `.changeset` folder of the selected branch. Without a changeset the workflow fails and nothing is published.

The version is derived from the pending changesets plus an RC number: `<next version>-rc.<n>`, e.g. `13.0.0-rc.1`. The RC number is one higher than the highest RC of that version already on npm, so every run publishes a new RC, even when nothing changed since the previous one. RCs are published under the `rc` dist-tag (`npm install @orchestrator-ui/orchestrator-ui-components@rc`) and do not change the `latest` version. Nothing is committed back to the repository.

## Frontend-Backend versioning dependency

The file `version-compatibility.json` in the root of the orchestrator-ui-library is used to define the minimum backend version that is required for a specific frontend version.
In the UI a check is added to validate whether the UI matches a minimum release of the backend.

See the [Frontend / Backend Compatibility](https://workfloworchestrator.github.io/orchestrator-ui-library/guides/compatibility/) guide for the current compatibility table. When adding a new entry to `version-compatibility.json`, add a matching row there in the same pull request.

[1]: https://www.workfloworchestrator.org
[2]: https://github.com/workfloworchestrator/orchestrator-core
[3]: https://github.com/workfloworchestrator/example-orchestrator-ui
[4]: https://github.com/workfloworchestrator/orchestrator-ui-library
