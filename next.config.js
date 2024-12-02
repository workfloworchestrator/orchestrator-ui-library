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

if (process.env.TRACING_ENABLED === '1') {
    module.exports = withSentryConfig(module.exports, {
        release:
            process.env.APP_VERSION ?? `no-version-${new Date().toISOString()}`,
        org: process.env.SENTRY_ORGANIZATION,
        project: process.env.SENTRY_PROJECT,
        sentryUrl: process.env.SENTRY_URL,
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
} else {
    console.warn('Tracing is DISABLED');
}
