import { expect, test } from './fixtures';

test('Check dashboard page', async ({ loggedInPage }) => {
    await expect(loggedInPage.getByText('Welcome')).toBeVisible();

    // Then wait for and verify Welcome text appears
    await loggedInPage.waitForSelector('text=Welcome', { timeout: 10000 });
    const isWelcome = await loggedInPage.isVisible('text=Welcome');
    expect(isWelcome).toBeTruthy();

    // Verify header has blue background
    const header = loggedInPage.locator('div.euiHeader');
    const backgroundColor = await header.evaluate((el) => {
        return window.getComputedStyle(el).backgroundColor;
    });
    expect(backgroundColor).toBe('rgb(4, 56, 95)');

    // Click the New Subscription button
    await loggedInPage.click('button:has-text("New Subscription")');

    // Wait for the modal to appear and verify it has a search box
    await loggedInPage.waitForSelector('input[type="search"]');
    const searchBox = await loggedInPage.isVisible('input[type="search"]');
    expect(searchBox).toBeTruthy();

    // Check if tiles are visible and whether links are working
    await expect(loggedInPage.getByRole('heading')).toContainText('Welcome');
    await expect(
        loggedInPage.getByText('Total Planned works and'),
    ).toBeVisible();
    await expect(
        loggedInPage.getByText('My completed workflows', { exact: true }),
    ).toBeVisible();
    await expect(
        loggedInPage.getByText('Total active workflows'),
    ).toBeVisible();
    await expect(loggedInPage.getByText('Total failed tasks')).toBeVisible();
    await expect(
        loggedInPage.getByText('Total active out-of-sync'),
    ).toBeVisible();
    await expect(
        loggedInPage.getByText('Total active subscriptions'),
    ).toBeVisible();
    await expect(
        loggedInPage.getByText('Total number of products'),
    ).toBeVisible();
    await loggedInPage
        .getByRole('button', { name: 'Show all Planned works and' })
        .click();
    await expect(
        loggedInPage.getByRole('heading', { name: 'Service tickets' }),
    ).toBeVisible();
    await loggedInPage.goto('/');
    await loggedInPage
        .getByRole('button', { name: 'Show my completed workflows' })
        .click();
    await expect(
        loggedInPage.getByRole('heading', { name: 'Workflows' }),
    ).toBeVisible();
    await loggedInPage.goto('/');
    await loggedInPage
        .getByRole('button', { name: 'Show all active workflows' })
        .click();
    await expect(
        loggedInPage.getByRole('heading', { name: 'Workflows' }),
    ).toBeVisible();
    await loggedInPage.goto('/');
    await expect(
        loggedInPage.getByRole('button', { name: 'Show all failed tasks' }),
    ).toBeVisible();
    await loggedInPage
        .getByRole('button', { name: 'Show all failed tasks' })
        .click();
    await expect(
        loggedInPage.getByRole('heading', { name: 'Tasks' }),
    ).toBeVisible();
    await loggedInPage.goto('/');
    await loggedInPage
        .getByRole('button', { name: 'Show all active out-of-sync' })
        .click();
    await expect(
        loggedInPage.getByRole('heading', { name: 'Subscriptions' }),
    ).toBeVisible();
    await loggedInPage.goto('/');
    await loggedInPage
        .getByRole('button', { name: 'Show all active subscriptions' })
        .click();
    await expect(
        loggedInPage.getByRole('heading', { name: 'Subscriptions' }),
    ).toBeVisible();
    await loggedInPage.goto('/');
});
