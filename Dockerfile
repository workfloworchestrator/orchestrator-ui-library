FROM node:18-alpine as builder
ENV NEXT_TELEMETRY_DISABLED 1

RUN apk update && apk add git

WORKDIR /usr/src/app

RUN git clone https://github.com/workfloworchestrator/orchestrator-ui-library.git
COPY . orchestrator-ui-library/apps/wfo-ui-surf

WORKDIR /usr/src/app/orchestrator-ui-library

RUN npm ci
RUN npm run build

EXPOSE 3000

CMD pwd && cd apps/wfo-ui-surf && npm start
