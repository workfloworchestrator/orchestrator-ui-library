import { expect, test } from './fixtures';

test('Check lir page', async ({ loggedInPage }) => {
    const lirPageLink = loggedInPage
        .locator('div')
        .filter({ hasText: /^LIR Prefixes$/ })
        .getByRole('link');
    const lirPageHeader = loggedInPage.getByRole('heading', {
        name: 'LIR prefixes',
    });

    await lirPageLink.click();
    await expect(lirPageHeader).toBeVisible();
});
