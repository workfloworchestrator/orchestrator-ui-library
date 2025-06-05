import { expect, test } from './fixtures';

test('Check metadata page', async ({ loggedInPage }) => {
    const orchestratorLink = loggedInPage.getByRole('link', {
        name: 'Orchestrator',
        exact: true,
    });
    const metadataLink = loggedInPage
        .getByRole('link', { name: 'Metadata' })
        .first();
    const metadataHeader = loggedInPage.getByRole('heading', {
        name: 'Metadata',
    });

    await orchestratorLink.click();
    await metadataLink.click();
    await expect(metadataHeader).toBeVisible();
});
