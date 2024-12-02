// This file configures the initialization of Sentry on the server.
// The config you add here will be used whenever the server handles a request.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/
import * as process from 'node:process';

import * as Sentry from '@sentry/nextjs';

Sentry.init({
    environment: process.env.SENTRY_ENVIRONMENT,
    dsn: process.env.SENTRY_DSN_URL,
    tracesSampleRate: parseFloat(process.env.TRACE_SAMPLE_RATE ?? '1'),
    debug: false,
});
