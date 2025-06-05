import { expect, test } from './fixtures';
import { DashboardPage } from './pages/DashboardPage';

test('Check new subscription', async ({ loggedInPage }) => {
    const dashboardPage = new DashboardPage(loggedInPage);

    await dashboardPage.clickNewSubscriptionButton();
    await loggedInPage.getByPlaceholder('Filter options').click();
    await loggedInPage.getByPlaceholder('Filter options').fill('10g');
    await loggedInPage
        .getByRole('listbox')
        .getByText('SN8 Service Port 10G')
        .click();
    await expect(loggedInPage.locator('#input-customer_id')).toBeVisible();
});
