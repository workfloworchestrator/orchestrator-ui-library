FROM node:18-alpine as builder
ENV NEXT_TELEMETRY_DISABLED 1
ARG RANDOM_STRING_FORCE_REBUILD

####################################
### IMAGE FOR OKTETO
### with commit-sha of ui-library as
### a variable
FROM builder as dev

RUN apk update && apk add git

WORKDIR /usr/src/app
ARG COMMIT_SHA

RUN git clone https://github.com/workfloworchestrator/orchestrator-ui-library.git
RUN cd orchestrator-ui-library && git checkout ${COMMIT_SHA} && git log -1

WORKDIR /usr/src/app/orchestrator-ui-library
COPY package.json package-lock.json apps/wfo-ui-surf/
RUN npm ci

COPY . orchestrator-ui-library/apps/wfo-ui-surf

RUN npm run build

EXPOSE 3000
CMD cd apps/wfo-ui-surf && npm start

####################################
### PRODUCTION/DEVELOPMENT - Builder
FROM builder as prod-builder
ENV NEXT_TELEMETRY_DISABLED 1

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

RUN npm run build

####################################
### PRODUCTION/DEVELOPMENT - App
FROM node:18-alpine as prod-app
ENV NEXT_TELEMETRY_DISABLED 1

COPY --from=prod-builder /app/.next/standalone /app
COPY --from=prod-builder /app/.next/static /app/.next/static
COPY --from=prod-builder /app/public /app/public

WORKDIR /app
EXPOSE 3000
CMD ["node", "server.js"]
