# Optional Docker Hub registry prefix for pulling through a dependency proxy.
# Empty (the default, e.g. local builds) pulls directly from Docker Hub.
# In CI it is set to ${CI_DEPENDENCY_PROXY_SERVER}/netdev/automation/dependency_proxy/containers/ (note the trailing slash).
ARG IMAGE_PREFIX=

FROM ${IMAGE_PREFIX}node:24-alpine AS builder
ENV NEXT_TELEMETRY_DISABLED=1
ARG RANDOM_STRING_FORCE_REBUILD

####################################
### IMAGE FOR OKTETO - BASED ON SPECIFIC COMMIT IN ORCHESTRATOR-UI-LIBRARY
### with commit-sha of ui-library as a build variable
FROM builder AS dev

RUN apk update && apk add git

WORKDIR /usr/src/app
ARG COMMIT_SHA

RUN git clone https://github.com/workfloworchestrator/orchestrator-ui-library.git \
    && cd orchestrator-ui-library \
    && git checkout ${COMMIT_SHA} && git log -1

WORKDIR /usr/src/app/orchestrator-ui-library
COPY package.json package-lock.json ./apps/wfo-ui-surf/
RUN npm ci

COPY . ./apps/wfo-ui-surf

RUN npm run build

EXPOSE 3000
CMD cd apps/wfo-ui-surf && npm start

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
