import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { DomainConfigPage } from './DomainConfigPage';

export async function configureDomain(page: Page) {
  console.log('Checking for domain configuration dialog...');

  await page.waitForLoadState('domcontentloaded');

  const domainDialog = page.getByRole('dialog', { name: /domain configuration/i });

  let isDialogVisible = false;
  try {
    await domainDialog.waitFor({ state: 'visible', timeout: 20_000 });
    isDialogVisible = true;
    console.log('✅ Domain configuration dialog found - configuring...');
  } catch (error) {
    console.log('❌ Domain configuration dialog not found');
    isDialogVisible = false;
  }

  if (isDialogVisible) {
    const domainPage = new DomainConfigPage(page);
    const clientName = (process.env.CLIENT_NAME || 'DEVELOPERDOMAIN').trim();
    const appName = (process.env.APP_NAME || 'qistudioAutomation').trim();
    const moduleName = (process.env.MODULE_NAME || 'Testcases').trim();

    console.log(`Selecting client: ${clientName}`);
    await domainPage.selectClient(clientName);
    await domainPage.clickContinue();

    await page.waitForTimeout(1000);

    console.log(`Selecting app and module: ${appName}, ${moduleName}`);
    await domainPage.selectApp(appName);
    await domainPage.selectModule(moduleName);
    await domainPage.clickContinue();

    console.log('Waiting for domain configuration to complete...');

    const refreshingMessage = page.getByText(/refreshing module configuration/i);

    // Step 1: Wait for the message to appear (confirms refresh started)
    console.log('Waiting for refresh to start...');
    try {
      await refreshingMessage.waitFor({ state: 'visible', timeout: 5_000 });
      console.log('Refresh started, waiting for completion...');

      // Step 2: Wait for the message to disappear (confirms refresh completed)
      await expect(refreshingMessage).toBeHidden({ timeout: 180_000 }); // 3 minutes
      console.log('Refresh completed');
    } catch (e) {
      console.log('Refreshing message did not appear or was too fast, continuing...');
    }

    // Wait for page to fully load
    await page.waitForLoadState('load', { timeout: 60_000 });
    await page.waitForLoadState('domcontentloaded');

    console.log('✅ Domain configuration completed successfully');
  }

  // Wait for main app navigation
  console.log('Waiting for main app navigation...');
  await expect(page.getByRole('link', { name: 'Agentic Orchestrations', exact: true }))
    .toBeVisible({ timeout: 60_000 });
  await expect(page.locator('main')).toBeVisible({ timeout: 10_000 });
  console.log('✅ Main app is ready');
}
