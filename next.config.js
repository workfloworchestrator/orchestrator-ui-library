const fs = require('fs');
const path = require('path');
const { withSentryConfig } = require('@sentry/nextjs');

const monorepoRoot = path.join(__dirname, '..', '..');
const isInLibraryMonorepo = fs.existsSync(
    path.join(monorepoRoot, 'turbo.json'),
);

module.exports = {
    // Only when running as apps/wfo-ui-surf inside orchestrator-ui-library:
    // both apps are separate git repos inside that monorepo, so Turbopack
    // would otherwise scope the workspace root to the app dir and fail to
    // resolve next/ and the workspace-linked component library. Standalone,
    // Next detects the root itself; forcing ../.. there would also shift
    // the .next/standalone output layout.
    ...(isInLibraryMonorepo && { turbopack: { root: monorepoRoot } }),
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
    transpilePackages: ['@orchestrator-ui/orchestrator-ui-components'],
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
