import { Page } from '@playwright/test';

export class DashboardPage {
    constructor(private page: Page) {}

    /**
     * Click new subscription button until the product select modal is actually opened.
     * Sometimes it a bit flaky there we need to retry sometimes.
     */
    async clickNewSubscriptionButton() {
        const MAX_RETRIES = 3;
        const newServiceTicketBtn = this.page
            .locator("//button[.//span[text() = 'New subscription']]")
            .first();

        for (let i = 0; i < MAX_RETRIES; i++) {
            try {
                await newServiceTicketBtn.click();
                await this.page.getByPlaceholder('Filter options').click();
                await this.page
                    .getByPlaceholder('Filter options')
                    .waitFor({ state: 'visible', timeout: 2000 });
                break;
            } catch {
                await new Promise((res) => setTimeout(res, 500));
                if (i === MAX_RETRIES - 1) {
                    throw new Error(
                        `Failed to open 'Filter options' input after ${MAX_RETRIES} attempts.`,
                    );
                }
            }
        }
    }
}
