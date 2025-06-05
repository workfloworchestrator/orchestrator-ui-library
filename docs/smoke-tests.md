# Smoke Tests

At the moment of writing an Okteto environment exists with main branches of all project deployed (and the latest npm version of the orchestrator-ui) and with specific subscriptions. Our smoke-tests are running against this environment by default.

Usually it should be possible to run the app and playwright on your local machine. On some operating systems (e.g. Fedora Linux) playwright is not officially supported. Therefore installing browsers for playwright on these systems requires some additional steps. However it is also possible to simply run the browser in a Docker container. In this case it will not be necessary to install browsers locally.

Below we describe two ways for running playwright tests:

1. Installing playwright (incl. browsers) and the app locally
2. Installing playwright (excl. browsers) locally. Running both browser and app in Docker containers

## Prerequisites

- [Node.js](https://nodejs.org/) installed
- [Docker](https://www.docker.com/) (optional, for running browsers in containers)

---

# 1. Installing playwright (incl. browsers) and the app locally

## 1.1 Starting the app

Installing and running the app locally is described in the main [README](../README.md) file in the current repo.

## 1.2 Install playwright and browsers

```bash
cd smoke-tests
npm install
npx playwright install
```

## 1.3 Running tests

When the app is running, for example on port 3000, and playwright has been installed (incl. the browsers), then the tests can be run as follows:

```bash
BASE_URL=http://localhost:3000 npx playwright test tests/ --headed
```

Additional options can be passed to this command, for example:

```bash
  --debug     (for debugging)
  --grep XXX  (for running only test-cases with XXX in test name or file name)
  --ui        (for running tests in playwright runner)
```

# 2. Installing playwright (excl. browsers) locally. Running both browser and app in Docker containers

### 2.1 Start browser and app container with docker-compose

```bash
cd smoke-tests
docker-compose -f docker-compose.yml up
```

This will start the app instance on http://localhost:3000 and a Selenium (Chrome) browser instance on http://localhost:4444. Within the custom Docker network the app will be reachable on http://orchestrator-ui:3000

### 2.2 Install playwright excl. browsers (locally)

Navigate to the smoke tests directory and install the required packages:

```bash
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install
```

### 2.3 Run the Tests

The browser in the container should be able to connect to the app in the other container on `http://orchestrator-ui:3000`.

```bash
SELENIUM_REMOTE_URL=http://localhost:4444 BASE_URL=http://orchestrator-ui:3000 npx playwright test tests/
```

Additional options can be passed to this command:

```bash
  --debug     (for debugging)
  --grep XXX  (for running only test-cases with XXX in test name or file name)
  --ui        (for running tests in playwright runner)
```
