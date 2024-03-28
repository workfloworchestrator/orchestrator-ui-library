FROM node:18-alpine as builder
ENV NEXT_TELEMETRY_DISABLED 1
ARG RANDOM_STRING_FORCE_REBUILD

####################################
### IMAGE FOR OKTETO
### with commit-sha of ui-library as
### a variable
FROM builder as dev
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

EXPOSE 3000

CMD cd apps/wfo-ui-surf && npm start

####################################
### IMAGE FOR PRODUCTION/DEVELOPMENT
FROM builder
ENV NEXT_TELEMETRY_DISABLED 1
ENV NEXT_PUBLIC_USE_THEME_TOGGLE true

COPY . .

RUN npm ci
RUN npm run build

EXPOSE 3000

CMD npm start
