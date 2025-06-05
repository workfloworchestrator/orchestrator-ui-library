import { expect, test } from './fixtures';

test('Check settings page', async ({ loggedInPage }) => {
    const orchestratorLink = loggedInPage.getByRole('link', {
        name: 'Orchestrator',
        exact: true,
    });
    const settingsLink = loggedInPage
        .getByRole('link', { name: 'Metadata' })
        .first();
    const settingsHeader = loggedInPage.getByRole('heading', {
        name: 'Metadata',
    });

    await orchestratorLink.click();
    await settingsLink.click();
    await expect(settingsHeader).toBeVisible();
});
