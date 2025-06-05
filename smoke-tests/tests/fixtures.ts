import {
    BrowserContext,
    Page,
    TestInfo,
    test as base,
    expect,
} from '@playwright/test';

type MyFixtures = {
    username: string;
    password: string;
    customer: string;
    customer_short: string;
    loginPage: Page;
    loggedInPage: Page;
    context: BrowserContext;
};

export const test = base.extend<MyFixtures>({
    username: [process.env.PW_USERNAME || 'user_surf', { option: true }],
    password: [process.env.PASSWORD || 'xxx', { option: true }],
    customer: [
        process.env.CUSTOMER || 'Testaccount Netwerkdashboard',
        { option: true },
    ],
    customer_short: [
        process.env.CUSTOMER_SHORT || 'TESTACCOUNT',
        { option: true },
    ],

    context: [
        async ({ browser }, use) => {
            const context = await browser.newContext();
            await use(context);
            await context.close(); // closes after all tests
        },
        { scope: 'test' },
    ],

    //Fixture for opening the log in page
    loginPage: async (
        { context, username, password },
        proceed,
        testInfo: TestInfo,
    ) => {
        const page = await context.newPage();
        const baseUrl = testInfo.project.use.baseURL;

        const signInButton = page.locator('input#kc-login');
        await page.goto(baseUrl);

        await signInButton.waitFor({ state: 'visible', timeout: 5000 });
        await page.fill('input[name="username"]', username);
        await page.fill('input[name="password"]', password);
        await page.screenshot({ path: 'at_login.png' });
        // await console.log('Password is %s', password);
        await signInButton.click();

        await proceed(page);
        // DO NOT close page — context will close it
    },

    //Fixture for opening the page and logging in
    loggedInPage: async (
        { context, username, password },
        proceed,
        testInfo: TestInfo,
    ) => {
        const page = await context.newPage();
        const baseUrl = testInfo.project.use.baseURL;

        const signInButton = page.getByRole('button', {
            name: 'Sign in with Keycloak',
        });
        const kcSignInButton = page.locator('input#kc-login');
        await page.goto(baseUrl);

        try {
            await signInButton.waitFor({ state: 'visible', timeout: 5000 });
            await signInButton.click();

            await page.fill('input[name="username"]', username);
            await page.fill('input[name="password"]', password);
            await kcSignInButton.click();

            // Wait for the login button to disappear, indicating login success
            await signInButton.waitFor({ state: 'detached', timeout: 5000 });
        } catch {
            console.warn('Login not required or already logged in.');
        }

        await expect(page.getByText('Welcome')).toBeVisible();

        await proceed(page);
        // DO NOT close page — context will close it
    },
});

export { expect };
