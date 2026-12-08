# Security policy

## Supported versions

Security fixes are released for the latest version of `@orchestrator-ui/orchestrator-ui-components` only. Keep
your application on the latest release, and on the Next.js version that its `next` peer dependency asks for.

## Reporting a vulnerability

Please do not report security vulnerabilities in public issues, pull requests or discussions.

Report them privately through GitHub instead: go to the
[Security tab](https://github.com/workfloworchestrator/orchestrator-ui-library/security) of this repository and
click **Report a vulnerability**. Include:

- the affected version(s) and component(s)
- a description of the issue and its impact
- steps to reproduce, or a proof of concept
- a suggested fix, if you have one

The maintainers will confirm receipt, work with you on a fix in a private fork, and publish a GitHub Security
Advisory (with a CVE where applicable) together with the release that fixes the issue. Reporters are credited in
the advisory unless they prefer otherwise.

## Scope

This repository contains the frontend component library. Vulnerabilities in the backend belong in
[orchestrator-core](https://github.com/workfloworchestrator/orchestrator-core); issues in a specific deployment
should go to the team that runs it.
