import { Page, Locator, expect } from '@playwright/test';

export class DomainConfigPage {
  readonly page: Page;
  readonly dialog: Locator;
  readonly clientInput: Locator;
  readonly continueButton: Locator;


  constructor(page: Page) {
    this.page = page;
    this.dialog = page.getByRole('dialog', { name: /domain configuration/i });
    this.clientInput = page.getByRole('combobox').filter({ hasText: 'Select Client' });
    this.continueButton = this.dialog.getByRole('button', { name: /continue/i });
  }

  async waitForPageToLoad() {
    await expect(this.dialog).toBeVisible({ timeout: 30_000 });
    await expect(this.clientInput).toBeVisible({ timeout: 30_000 });
    await expect(this.clientInput).toBeEnabled({ timeout: 30_000 });
    await expect(this.continueButton).toBeVisible({ timeout: 30_000 });
  }

  async selectClient(clientName: string) {
    await expect(this.clientInput).toBeEnabled({ timeout: 10_000 });
    await this.clientInput.click();
    // Combobox may show a Search textbox; type to filter, then click option
    const searchInput = this.page.getByRole('textbox', { name: /search/i });
    if (await searchInput.isVisible({ timeout: 3000 }).catch(() => false)) {
      await searchInput.fill(clientName);
      await this.page.waitForTimeout(500);
    }
    await this.page.getByText(clientName, { exact: true }).click();
  }

  async clickContinue() {
    await expect(this.continueButton).toBeEnabled({ timeout: 10_000 });
    await this.continueButton.click();
  }

  async selectApp(appName: string) {
    // Wait for apps section to be visible
    await this.page.waitForTimeout(500);

    // Sometimes multiple matching buttons may exist (virtualized list); prefer the first visible match.
    const appButton = this.dialog.getByRole('button', { name: new RegExp(appName, 'i') }).first();
    await expect(appButton).toBeVisible({ timeout: 10_000 });
    await appButton.click();

    // Wait for modules section to load after app selection
    await this.page.waitForTimeout(1000);
  }

  async selectModule(moduleName: string) {
    // Wait for modules section to be visible
    const modulesHeading = this.dialog.getByRole('heading', { name: /modules/i });
    await expect(modulesHeading).toBeVisible({ timeout: 10_000 });

    // Use getByRole for the module button to match recorded button names 
    // (e.g., "Mark as favorite Testcases")
    const moduleButton = this.dialog.getByRole('button', { name: new RegExp(moduleName, 'i') }).first();

    await expect(moduleButton).toBeVisible({ timeout: 10_000 });
    await moduleButton.click();

    // Wait a bit for selection to register
    await this.page.waitForTimeout(500);
  }
}
