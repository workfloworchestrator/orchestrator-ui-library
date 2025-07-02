import { expect, test } from './fixtures';

test('Check service tickets page', async ({ loggedInPage }) => {
    // Open the Service Tickets page
    await loggedInPage
        .locator('div')
        .filter({ hasText: /^Service Tickets$/ })
        .getByRole('link')
        .click();

    // Make sure the page header rendered
    await expect(
        loggedInPage.getByRole('heading', { name: 'Service tickets' }),
    ).toBeVisible();

    // Verify that each “new-ticket” button is visible
    const ticketButtons = [
        'New Planned Work ticket',
        'New Incident Ticket',
        'New grote storing ticket',
    ];

    for (const label of ticketButtons) {
        await expect(
            loggedInPage.getByRole('button', { name: label }),
        ).toBeVisible();
    }
});
