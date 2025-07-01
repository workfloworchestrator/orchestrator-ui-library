import { expect, test } from './fixtures';

test('Check service tickets page', async ({ loggedInPage }) => {
    const newServiceTicketBtn = loggedInPage
        .locator("//button[.//span[text() = 'New service ticket']]")
        .first();

    await loggedInPage
        .locator('div')
        .filter({ hasText: /^Service Tickets$/ })
        .getByRole('link')
        .click();
    await expect(
        loggedInPage.getByRole('heading', { name: 'Service tickets' }),
    ).toBeVisible();
    await expect(newServiceTicketBtn).toBeVisible();
});
