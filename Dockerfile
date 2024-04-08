FROM node:18-alpine as builder
ENV NEXT_TELEMETRY_DISABLED 1
ARG RANDOM_STRING_FORCE_REBUILD

####################################
### IMAGE FOR OKTETO
### with commit-sha of ui-library as
### a variable
FROM builder as dev-builder
ENV NEXT_PUBLIC_USE_THEME_TOGGLE true

RUN apk update && apk add git

WORKDIR /usr/src/app
ARG COMMIT_SHA

RUN git clone https://github.com/workfloworchestrator/orchestrator-ui-library.git
RUN cd orchestrator-ui-library && git checkout ${COMMIT_SHA} && git log -1

COPY . orchestrator-ui-library/apps/wfo-ui-surf

WORKDIR /usr/src/app/orchestrator-ui-library

RUN npm ci
RUN npm run build

FROM node:18-alpine as dev-app
ENV NEXT_TELEMETRY_DISABLED 1

COPY --from=dev-builder /usr/src/app/orchestrator-ui-library/apps/wfo-ui-surf/.next/standalone /app
COPY --from=dev-builder /usr/src/app/orchestrator-ui-library/apps/wfo-ui-surf/.next/static /app/.next/static

WORKDIR /app
EXPOSE 3000
CMD ["node", "server.js"]

####################################
### IMAGE FOR PRODUCTION/DEVELOPMENT
FROM builder as prod-builder
ENV NEXT_TELEMETRY_DISABLED 1
ENV NEXT_PUBLIC_USE_THEME_TOGGLE true

COPY . /app

WORKDIR /app

RUN npm ci
RUN npm run build

FROM node:18-alpine as prod-app
ENV NEXT_TELEMETRY_DISABLED 1

COPY --from=prod-builder /app/.next/standalone /app
COPY --from=prod-builder /app/.next/static /app/.next/static

WORKDIR /app
EXPOSE 3000
CMD ["node", "server.js"]
