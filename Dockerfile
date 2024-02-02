FROM node:18-alpine as builder
ENV NEXT_TELEMETRY_DISABLED 1

RUN npm ci
RUN npm run build

EXPOSE 3000

CMD npm start
