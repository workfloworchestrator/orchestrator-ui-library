const nextJest = require('next/jest');

const createJestConfig = nextJest({
    // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
    dir: './',
});

// The entry for "uuid" in the moduleNameMapper can be removed when EUI updates the dependency version to 9.0.0 or higher.
// https://github.com/uuidjs/uuid/blob/main/CHANGELOG.md#900-2022-09-05
const customJestConfig = {
    displayName: 'Wfo-UI Tests',
    resetMocks: true,
    testEnvironment: 'jsdom',
    transform: {
        '^.+\\.tsx?$': 'babel-jest',
        '^.+\\.jsx?$': 'babel-jest',
    },
    setupFilesAfterEnv: ['@testing-library/jest-dom'],
    moduleDirectories: ['node_modules'],
    moduleFileExtensions: ['js', 'jsx', 'json', 'ts', 'tsx'],
    moduleNameMapper: { '^uuid$': 'uuid' },
    collectCoverage: true,
    collectCoverageFrom: [
        './utils/**',
        './types/**',
        './pages/**',
        './configuration/**',
        './components/**',
    ],
    coverageReporters: ['cobertura'],
    coverageDirectory: 'coverage/tests-chrome/',
    testPathIgnorePatterns: [
        '/node_modules/',
        'smoke-tests/',
        // Optional local checkout of the component library, see use-local-orchestrator-ui-components.sh
        '<rootDir>/orchestrator-ui-components/',
    ],
    reporters: [
        'default',
        [
            'jest-junit',
            {
                outputDirectory: 'coverage/tests-chrome/',
                outputName: 'junit.xml',
            },
        ],
    ],
};

// next/jest only allows appending to transformIgnorePatterns, and Jest skips a
// file if any pattern matches. So replace the list with one pattern that lets
// through all dependencies that ship ESM-only builds and must be transformed to
// CommonJS before Jest can require them.
module.exports = async () => {
    const config = await createJestConfig(customJestConfig)();

    const esmDependencies = [
        // pnpm stores packages in node_modules/.pnpm/<name>@<version>/node_modules/<name>. Let the
        // pattern skip past .pnpm, so the package name after the last node_modules decides.
        '\\.pnpm',
        'next-intl',
        'use-intl',
        'intl-messageformat',
        '@formatjs/.*',
        '@apidevtools/json-schema-ref-parser',
        '@orchestrator-ui/orchestrator-ui-components',
        'uuid',
    ];

    config.transformIgnorePatterns = [
        `/node_modules/(?!(${esmDependencies.join('|')})/)`,
        '^.+\\.module\\.(css|sass|scss)$',
    ];

    return config;
};
