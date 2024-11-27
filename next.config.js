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

console.log('Next Config, app version: ', process.env.APP_VERSION);

// https://www.onlinegdb.com/online_bash_shell
// export CI_COMMIT_TAG=""
// export CI_COMMIT_BRANCH="mains"
// export TRACING_ENABLED=$(! ( [ "$CI_COMMIT_TAG" != '' ] || [ "$CI_COMMIT_BRANCH" = 'main' ] ); echo $? )
// echo CI_COMMIT_TAG=\"$CI_COMMIT_TAG\"
// echo CI_COMMIT_BRANCH=\"$CI_COMMIT_BRANCH\"
// echo TRACING_ENABLED=\"$TRACING_ENABLED\"

if (process.env.TRACING_ENABLED === '1') {
    console.log('Tracing is ENABLED');
    console.log(
        `Release for sentry: ${process.env.APP_VERSION ?? `no-version-${new Date().toISOString()}`}`,
    );
    module.exports = withSentryConfig(module.exports, {
        release:
            process.env.APP_VERSION ?? `no-version-${new Date().toISOString()}`,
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
} else {
    console.log('Tracing is DISABLED');
}
