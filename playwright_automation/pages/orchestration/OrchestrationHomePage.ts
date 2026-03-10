import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export class OrchestrationHomePage {
  constructor(private readonly page: Page) {}

  private get agenticOrchestrationsLink() {
    // Use exact match so we target the sidebar nav link, not "Agentic Orchestrations Create"
    return this.page.getByRole('link', { name: 'Agentic Orchestrations', exact: true });
  }

  private get graphBasedTab() {
    // UI varies between "Graph Based" being a tab or a plain text label.
    return this.page.getByRole('tab', { name: /graph based/i }).or(this.page.getByText(/graph based/i));
  }

  private get createButton() {
    return this.page.getByRole('button', { name: /create/i, exact: true });
  }

  private escapeRegExp(value: string) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /**
   * Navigates to the Agentic Orchestrations page
   */
  async navigateToOrchestrations() {
    await this.agenticOrchestrationsLink.click();
    
    // Wait for URL to change
    await this.page.waitForURL(/.*agentic-orchestrations.*/, { timeout: 15_000 });
    
    // Wait for the main content area to have content
    await expect(this.page.locator('main')).not.toBeEmpty({ timeout: 15_000 });
  }

  /**
   * Starts creating a graph-based orchestration
   */
  async startGraphOrchestration() {
    await this.navigateToOrchestrations();

    // Graph Based tab may be absent when there is only one orchestration type
    const tabVisible = await this.graphBasedTab.isVisible({ timeout: 5_000 }).catch(() => false);
    if (tabVisible) {
      const isSelected = await this.graphBasedTab.getAttribute('aria-selected').catch(() => null);
      if (isSelected !== 'true') await this.graphBasedTab.click();
    }

    // Wait for Create button to be visible and enabled
    await expect(this.createButton).toBeVisible({ timeout: 10_000 });
    await expect(this.createButton).toBeEnabled();
    await this.createButton.click();
    
    // FIXED: Wait for workflow editor to load instead of dialog
    console.log('Waiting for workflow editor to load...');
    
    // Wait for the workflow editor to appear.
    // The heading text varies ("Untitled Agent", "Untitled", etc), so don't be overly strict.
    await expect(this.page.locator('main')).not.toBeEmpty({ timeout: 15_000 });

    // Wait for the properties panel name textbox (label changed over time: "Orchestration Name" -> "Name").
    const nameInput = this.page.getByRole('textbox', { name: /orchestration name|name/i }).first();
    await expect(nameInput).toBeVisible({ timeout: 15_000 });
    
    // Wait for start and output nodes to be present
    await expect(this.page.getByRole('button', { name: /start.*starting point/i }))
      .toBeVisible({ timeout: 10_000 });
    
    console.log('✅ Workflow editor loaded successfully');
  }

  /**
   * Opens an existing graph-based orchestration by name (from the list page)
   */
  async openGraphOrchestrationByName(workflowName: string) {
    await this.navigateToOrchestrations();

    await expect(this.graphBasedTab).toBeVisible({ timeout: 10_000 });
    const isSelected = await this.graphBasedTab.getAttribute('aria-selected');
    if (isSelected !== 'true') {
      await this.graphBasedTab.click();
    }

    const nameRe = new RegExp(this.escapeRegExp(workflowName), 'i');

    // Try common patterns: table row, link, or clickable text.
    const row = this.page.getByRole('row', { name: nameRe }).first();
    const link = this.page.getByRole('link', { name: nameRe }).first();
    const text = this.page.getByText(nameRe).first();

    if (await link.isVisible().catch(() => false)) {
      await link.click();
    } else if (await row.isVisible().catch(() => false)) {
      await row.click();
    } else {
      await expect(text).toBeVisible({ timeout: 15_000 });
      await text.click();
    }

    // Wait for editor to load (heading shows workflow name)
    await expect(this.page.getByRole('heading', { name: nameRe })).toBeVisible({ timeout: 20_000 });
    await expect(this.page.getByRole('button', { name: /start.*starting point/i }))
      .toBeVisible({ timeout: 20_000 });
  }
}
