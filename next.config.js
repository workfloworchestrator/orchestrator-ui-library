const { withSentryConfig } = require('@sentry/nextjs');

module.exports = {
    reactStrictMode: false,
    output: 'standalone',
    i18n: {
        // These are all the locales you want to support in
        // your application
        locales: ['en-GB', 'nl-NL'],
        defaultLocale: 'en-GB',
    },
    transpilePackages: ['@orchestrator-ui/orchestrator-ui-components'],
};

// TODO only use with sentry if TRACING_ENABLED == 1
module.exports = withSentryConfig(module.exports, {
    // release: 'Todo:UseLibVersion',
    org: 'sentry',
    project: 'orchestrator-ui',
    sentryUrl: 'https://sentry.automation.surf.net/',
    silent: !process.env.CI,
    reactComponentAnnotation: {
        enabled: true,
    },
    tunnelRoute: '/monitoring',
    hideSourceMaps: true,
    disableLogger: true,
    authToken: process.env.SENTRY_AUTH_TOKEN,
    ignore: [],
    dryRun: false,
});
