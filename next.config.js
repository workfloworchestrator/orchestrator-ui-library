const { withSentryConfig } = require('@sentry/nextjs');

module.exports = {
    reactStrictMode: false,
    output: 'standalone',
    serverExternalPackages: [
        '@opentelemetry/instrumentation',
        '@prisma/instrumentation',
    ],
    i18n: {
        // These are all the locales you want to support in
        // your application
        locales: ['en-GB', 'nl-NL'],
        defaultLocale: 'en-GB',
    },
    transpilePackages: [
        '@copilotkit/react-core',
        '@orchestrator-ui/orchestrator-ui-components',
    ],
};

if (process.env.TRACING_ENABLED === '1') {
    module.exports = withSentryConfig(module.exports, {
        release:
            process.env.APP_VERSION ?? `no-version-${new Date().toISOString()}`,
        org: process.env.SENTRY_ORGANIZATION,
        project: process.env.SENTRY_PROJECT,
        silent: !process.env.CI,
        reactComponentAnnotation: {
            enabled: true,
        },
        tunnelRoute: '/monitoring',
        disableLogger: true,
        widenClientFileUpload: true,
        ignore: [],
        dryRun: false,
    });
} else {
    console.warn('Tracing is DISABLED');
}
