import { expect, test } from './fixtures';

test('Check subscriptions page', async ({ loggedInPage }) => {
    const orchestratorLink = loggedInPage.getByRole('link', {
        name: 'Orchestrator',
        exact: true,
    });
    const subscriptionsLink = loggedInPage
        .getByRole('link', { name: 'Subscriptions' })
        .first();

    await orchestratorLink.click();
    await subscriptionsLink.click();
    await expect(
        loggedInPage.getByRole('heading', { name: 'Subscriptions' }),
    ).toBeVisible();
});
