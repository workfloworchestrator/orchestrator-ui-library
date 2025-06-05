import { expect, test } from './fixtures';

test('Check tasks page', async ({ loggedInPage }) => {
    const orchestratorLink = loggedInPage.getByRole('link', {
        name: 'Orchestrator',
        exact: true,
    });
    const workflowsLink = loggedInPage
        .getByRole('link', { name: 'Tasks' })
        .first();
    const tasksHeader = loggedInPage.getByRole('heading', { name: 'Tasks' });

    await orchestratorLink.click();
    await workflowsLink.click();
    await expect(tasksHeader).toBeVisible();
    await expect(
        loggedInPage.getByRole('button', { name: 'icon/refresh Rerun all' }),
    ).toBeVisible();
    await loggedInPage
        .getByRole('button', { name: 'icon/plus-circle-fill New task' })
        .click();
});
