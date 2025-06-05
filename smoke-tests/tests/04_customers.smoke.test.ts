import { expect, test } from './fixtures';

test('Check NMS customers page', async ({ loggedInPage }) => {
    const activeTab = loggedInPage
        .locator(
            "//button[contains(@aria-selected, 'true') and .//span[text() = 'Customers']]",
        )
        .first();

    await loggedInPage
        .locator('div')
        .filter({ hasText: /^Customers$/ })
        .getByRole('link')
        .click();
    await expect(
        loggedInPage.getByRole('heading', {
            name: 'Network Management System',
        }),
    ).toBeVisible();
    await expect(activeTab).toBeVisible();
});
