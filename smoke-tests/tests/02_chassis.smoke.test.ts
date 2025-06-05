import { expect, test } from './fixtures';

test('Check NMS chassis page', async ({ loggedInPage }) => {
    // const activeTab = loggedInPage
    //     .locator(
    //         "//button[contains(@aria-selected, 'true') and .//span[text() = 'Chassis']]",
    //     )
    //     .first();
    // const firstRowChassisName = loggedInPage.locator('//tbody//tr[1]/td[2]//a');

    await loggedInPage
        .locator('div')
        .filter({ hasText: /^Chassis$/ })
        .getByRole('link')
        .click();
    await expect(
        loggedInPage.getByRole('heading', {
            name: 'Network Management System',
        }),
    ).toBeVisible();
    // TODO first fix gnmic data and auth otherwise we are logged out of the ui.
    // await expect(activeTab).toBeVisible();
    // await firstRowChassisName.click()
    // await loggedInPage.pause()
    // await page.getByRole('tab', { name: 'Ports' }).click();
    // // TODO Add data to environment so that we can check whether rows are visible
    // await page.getByRole('tab', { name: 'General' }).click();
    // // TODO Add data to environment so that we can check whether rows are visible
    // await page.getByRole('tab', { name: 'Services' }).click();
    // // TODO Add data to environment so that we can check whether rows are visible
    // await page.getByRole('tab', { name: 'Customers' }).click();
    // // TODO Add data to environment so that we can check whether rows are visible
});
