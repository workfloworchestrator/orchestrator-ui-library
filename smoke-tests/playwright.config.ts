import { defineConfig } from '@playwright/test';

export default defineConfig({
    use: {
        headless: true,
        viewport: { width: 1280, height: 720 },
        ignoreHTTPSErrors: true,
        screenshot: 'on',
        trace: 'on',
        baseURL:
            process.env.BASE_URL ||
            'https://smoke-tests-dev.test.automation.surf.net',
    },
    testDir: './tests',
    // timeout: 5000,
    // reporter: [
    //   ['list'],
    //   ['html', { outputFolder: 'playwright-report' }]
    // ],
});
