import { expect, test } from './fixtures';

test('Check NMS services page', async ({ loggedInPage }) => {
    const activeTab = loggedInPage
        .locator(
            "//button[contains(@aria-selected, 'true') and .//span[text() = 'Services']]",
        )
        .first();

    await loggedInPage
        .locator('div')
        .filter({ hasText: /^Services$/ })
        .getByRole('link')
        .click();
    await expect(
        loggedInPage.getByRole('heading', {
            name: 'Network Management System',
        }),
    ).toBeVisible();
    await expect(activeTab).toBeVisible();
});
