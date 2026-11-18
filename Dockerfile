# Optional Docker Hub registry prefix for pulling through a dependency proxy.
# Empty (the default, e.g. local builds) pulls directly from Docker Hub.
# In CI it is set to ${CI_DEPENDENCY_PROXY_SERVER}/netdev/automation/dependency_proxy/containers/ (note the trailing slash).
ARG IMAGE_PREFIX=

FROM ${IMAGE_PREFIX}node:24-alpine AS builder
ENV NEXT_TELEMETRY_DISABLED=1
ARG RANDOM_STRING_FORCE_REBUILD

####################################
### IMAGE FOR OKTETO - BASED ON SPECIFIC COMMIT IN ORCHESTRATOR-UI-LIBRARY
### with commit-sha (or branch/tag) of ui-library as a build variable.
### Same layout as use-local-orchestrator-ui-components.sh: the library is cloned
### into ./orchestrator-ui-components and the app depends on it via file:
FROM builder AS dev-build-stage

RUN apk add --no-cache git && corepack enable

WORKDIR /app
ARG COMMIT_SHA

RUN test -n "${COMMIT_SHA}" || (echo "Build arg COMMIT_SHA (library commit) is required" >&2 && exit 1)

RUN git clone https://github.com/workfloworchestrator/orchestrator-ui-library.git orchestrator-ui-components \
    && cd orchestrator-ui-components \
    && git checkout ${COMMIT_SHA} && git log -1

# Build before installing in the app: pnpm links the files that exist at install time.
RUN cd orchestrator-ui-components && pnpm install --frozen-lockfile && pnpm run build

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm pkg set "dependencies.@orchestrator-ui/orchestrator-ui-components=file:./orchestrator-ui-components" \
    && pnpm install --no-frozen-lockfile

# .dockerignore excludes orchestrator-ui-components/, so the clone above is kept.
# This restores the original package.json, which does not matter for the build.
COPY . .

RUN pnpm run build

FROM ${IMAGE_PREFIX}node:24-alpine AS dev
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=dev-build-stage /app/.next/standalone /app
COPY --from=dev-build-stage /app/.next/static /app/.next/static
COPY --from=dev-build-stage /app/public /app/public

WORKDIR /app
EXPOSE 3000
CMD ["node", "server.js"]

####################################
### Okteto image - Builder
# NOTE For Okteto (or other builds) we run pnpm build in Docker
FROM builder AS npm-build-stage
ENV NEXT_TELEMETRY_DISABLED=1

# Use the pnpm version pinned in package.json's "packageManager" field
RUN corepack enable

WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm run build

####################################
### IMAGE FOR OKTETO - BASED ON LATEST PUBLISHED VERSION ON NPM

FROM ${IMAGE_PREFIX}node:24-alpine AS full-app-build
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=npm-build-stage /app/.next/standalone /app
COPY --from=npm-build-stage /app/.next/static /app/.next/static
COPY --from=npm-build-stage /app/public /app/public

WORKDIR /app
EXPOSE 3000
CMD ["node", "server.js"]

####################################
### PRODUCTION/DEVELOPMENT - App
# NOTE this step only works in the Gitlab pipeline
# It does not work in Okteto because the pre-built npm
# artifacts are not available.
FROM gcr.io/distroless/nodejs24-debian13 AS prod

LABEL maintainer="SURFnet Automation <automation-nw@surf.nl>"

ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0

COPY --chown=nonroot:nonroot ./.next/standalone /app
COPY --chown=nonroot:nonroot ./.next/static /app/.next/static
COPY --chown=nonroot:nonroot ./public /app/public

WORKDIR /app
EXPOSE 3000

USER nonroot:nonroot

CMD ["server.js"]
