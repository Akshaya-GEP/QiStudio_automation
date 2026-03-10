import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

/**
 * Page object for the JSON View panel.
 * Flow: Click {} button → paste JSON → Sync changes → close
 */
export class JsonViewPanel {
  constructor(private readonly page: Page) {}

  private get jsonViewButton() {
    return this.page
      .locator('[title="JSON View"]')
      .or(this.page.getByTitle('JSON View'))
      .or(this.page.locator('button').filter({ has: this.page.locator('svg.lucide-braces') }).first());
  }

  private get syncChangesButton() {
    return this.page.getByRole('button', { name: /sync changes/i });
  }

  private get editorArea() {
    return this.page
      .locator('.view-lines, .monaco-editor, [class*="editor"], [class*="json-editor"]')
      .first()
      .or(this.page.locator('pre').last());
  }

  private get closeButton() {
    return this.page
      .locator('[aria-label="close"], button:has-text("×")')
      .or(this.page.getByRole('button', { name: /close/i }).filter({ hasText: /^[×x]$/i }))
      .or(this.page.locator('button').filter({ hasText: '×' }));
  }

  async open() {
    console.log('Opening JSON View panel via {} button...');
    await expect(this.jsonViewButton).toBeVisible({ timeout: 10_000 });
    await this.jsonViewButton.click();
    await expect(
      this.page.getByText('JSON View').nth(1).or(this.page.locator('.view-lines').first())
    ).toBeVisible({ timeout: 15_000 });
    console.log('✅ JSON View panel opened');
  }

  async pasteJson(jsonContent: string) {
    await this.editorArea.click();
    await this.page.waitForTimeout(500);

    await this.page.keyboard.press('ControlOrMeta+a');
    await this.page.waitForTimeout(300);

    await this.page.evaluate((text) => {
      navigator.clipboard.writeText(text).catch(() => {});
    }, jsonContent);
    await this.page.keyboard.press('ControlOrMeta+v');
    await this.page.waitForTimeout(1000);

    if (await this.page.getByText('Valid JSON').isVisible({ timeout: 5_000 }).catch(() => false)) {
      console.log('✅ JSON pasted and validated');
    } else {
      console.log('⚠️ "Valid JSON" indicator not visible yet, continuing...');
    }
  }

  async clickSyncChanges() {
    await expect(this.syncChangesButton).toBeVisible({ timeout: 10_000 });
    await this.syncChangesButton.click();
    await this.page.waitForTimeout(2000);
    console.log('✅ Sync changes clicked');
  }

  async close() {
    const jsonViewClose = this.page.getByText('JSON View').locator('..').locator('button').last();
    if (await this.closeButton.first().isVisible({ timeout: 3_000 }).catch(() => false)) {
      await this.closeButton.first().click();
    } else if (await jsonViewClose.isVisible({ timeout: 2_000 }).catch(() => false)) {
      await jsonViewClose.click();
    } else {
      await this.page.keyboard.press('Escape');
    }
    await this.page.waitForTimeout(1000);
    console.log('✅ JSON View panel closed');
  }
}
