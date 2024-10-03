FROM node:18-alpine AS builder
ENV NEXT_TELEMETRY_DISABLED 1
ARG RANDOM_STRING_FORCE_REBUILD

####################################
### IMAGE FOR OKTETO - BASED ON SPECIFIC COMMIT IN ORCHESTRATOR-UI-LIBRARY
### with commit-sha of ui-library as a build variable
FROM builder AS dev

RUN apk update && apk add git

WORKDIR /usr/src/app
ARG COMMIT_SHA

RUN git clone https://github.com/workfloworchestrator/orchestrator-ui-library.git
RUN cd orchestrator-ui-library && git checkout ${COMMIT_SHA} && git log -1

WORKDIR /usr/src/app/orchestrator-ui-library
COPY package.json package-lock.json ./apps/wfo-ui-surf/
RUN npm ci

COPY . ./apps/wfo-ui-surf

RUN npm run build

EXPOSE 3000
CMD cd apps/wfo-ui-surf && npm start

####################################
### PRODUCTION/DEVELOPMENT - App
# NOTE this step only works in the Gitlab pipeline
# It does not work in Okteto because the pre-built npm
# artifacts are not available.
FROM node:18-alpine AS prod-app-pre-built
ENV NEXT_TELEMETRY_DISABLED 1

COPY ./.next/standalone /app
COPY ./.next/static /app/.next/static
COPY ./public /app/public

WORKDIR /app
EXPOSE 3000
CMD ["node", "server.js"]

####################################
### Okteto image - Builder
# NOTE For Okteto (or other builds) we run npm build in Docker
FROM builder AS npm-build-stage
ENV NEXT_TELEMETRY_DISABLED 1

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

RUN npm run build

####################################
### IMAGE FOR OKTETO - BASED ON LATEST PUBLISHED VERSION ON NPM

FROM node:18-alpine
ENV NEXT_TELEMETRY_DISABLED 1

COPY --from=npm-build-stage /app/.next/standalone /app
COPY --from=npm-build-stage /app/.next/static /app/.next/static
COPY --from=npm-build-stage /app/public /app/public

WORKDIR /app
EXPOSE 3000
CMD ["node", "server.js"]
