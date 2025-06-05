import { expect, test } from './fixtures';

test('Check workflows page', async ({ loggedInPage }) => {
    const orchestratorLink = loggedInPage.getByRole('link', {
        name: 'Orchestrator',
        exact: true,
    });
    const subscriptionsLink = loggedInPage
        .getByRole('link', { name: 'Workflows' })
        .first();

    await orchestratorLink.click();
    await subscriptionsLink.click();
    await expect(
        loggedInPage.getByRole('heading', { name: 'Workflows' }),
    ).toBeVisible();
});
