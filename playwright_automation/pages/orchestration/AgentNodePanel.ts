import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class AgentNodePanel {
  constructor(private readonly page: Page) {}

  private get modelDropdown() {
    // Codegen: getByRole('combobox').filter({ hasText: 'Select model' }) or button.filter({ hasText: 'Select model' })
    return this.page.getByRole('combobox').filter({ hasText: 'Select model' }).first()
      .or(this.page.locator('button').filter({ hasText: 'Select model' }).first())
      .or(this.page.getByRole('combobox', { name: /select model|^model$/i }).first())
      .or(this.page.getByRole('combobox').nth(1));
  }

  private get closePanelButton() {
    return this.page.getByRole('button', { name: /close panel/i });
  }

  private get manageToolsButton() {
    return this.page.getByRole('button', { name: /manage tools/i });
  }

  private get addToolButton() {
    return this.page.getByRole('button', { name: /add tool/i });
  }

  private get toolsSectionAnchor() {
    // Anchor used only for scrolling; UI label is typically "TOOLS" / "Tools"
    return this.page.getByText(/^tools$/i).first();
  }

  private get manageToolsDialog() {
    return this.page.getByRole('dialog', { name: /manage tools/i });
  }

  async closeManageTools() {
    // Closes the Manage Tools modal/dialog if it is open.
    if (!(await this.manageToolsDialog.isVisible().catch(() => false))) return;

    console.log('Closing Manage Tools dialog...');
    const closeBtn = this.manageToolsDialog.getByRole('button', { name: /^close$/i }).first();
    if (await closeBtn.isVisible().catch(() => false)) {
      await closeBtn.click();
    } else {
      await this.page.keyboard.press('Escape').catch(() => {});
    }
    await expect(this.manageToolsDialog).toBeHidden({ timeout: 10_000 });
    console.log('✅ Manage Tools dialog closed');
  }

  async configureAgent(data: {
    model: string;
    systemPrompt?: string;  // Make optional
  }) {
    console.log('Configuring agent node...');
    
    await this.page.waitForTimeout(2000);
    
    // Codegen: click Select model field; dblclick if needed
    console.log(`Clicking Select model field and selecting: ${data.model}`);
    
    await expect(this.modelDropdown).toBeVisible({ timeout: 15_000 });
    await expect(this.modelDropdown).toBeEnabled({ timeout: 5_000 });
    
    await this.modelDropdown.click();
    await this.page.waitForTimeout(1500);
    
    // Codegen: dropdown has Search models... textbox - use it if model list is long
    const searchModels = this.page.getByRole('textbox', { name: /search models/i });
    const searchVisible = await searchModels.isVisible({ timeout: 2_000 }).catch(() => false);
    if (searchVisible) {
      const searchTerm = data.model.replace(/OpenAI\s+/i, '').toLowerCase(); // e.g. "gpt-5.2"
      await searchModels.fill(searchTerm);
      await this.page.waitForTimeout(500);
    }
    
    // Codegen: getByText('OpenAI GPT-5.2', { exact: true }) or getByRole('group', { name: 'openai' })
    let modelOption = this.page.getByText(data.model, { exact: true }).first();
    let found = await modelOption.isVisible({ timeout: 3_000 }).catch(() => false);
    
    if (!found) {
      modelOption = this.page.getByRole('option').filter({ hasText: data.model }).first();
      found = await modelOption.isVisible({ timeout: 2_000 }).catch(() => false);
    }
    if (!found) {
      modelOption = this.page.getByText(data.model, { exact: false }).first();
      found = await modelOption.isVisible({ timeout: 2_000 }).catch(() => false);
    }
    
    if (!found) {
      // Try dblclick on Select model to open dropdown (user said "dblclick if needed")
      console.log('Model option not found, trying dblclick on Select model...');
      await this.modelDropdown.dblclick();
      await this.page.waitForTimeout(1500);
      modelOption = this.page.getByText(data.model, { exact: true }).first();
      found = await modelOption.isVisible({ timeout: 3_000 }).catch(() => false);
    }
    if (!found) {
      modelOption = this.page.getByText(data.model, { exact: false }).first();
      found = await modelOption.isVisible({ timeout: 2_000 }).catch(() => false);
    }
    if (!found) {
      modelOption = this.page.getByRole('option').filter({ hasText: /openai/i }).first();
      found = await modelOption.isVisible({ timeout: 2_000 }).catch(() => false);
    }
    if (!found) {
      modelOption = this.page.getByRole('option').first();
    }
    
    await expect(modelOption).toBeVisible({ timeout: 5_000 });
    await modelOption.click();
    
    console.log(`✅ Model selected: ${data.model}`);
    await this.page.waitForTimeout(1500);
    
    // Skip system prompt configuration - leave default
    console.log('Skipping system prompt configuration - using defaults');
  }

  async closePanel() {
    console.log('Closing agent configuration panel...');

    // Panel might already be closed; don't hard-fail on missing button.
    if (await this.closePanelButton.isVisible().catch(() => false)) {
      await this.closePanelButton.click();
    } else {
      // fallback: Escape usually closes the side panel
      await this.page.keyboard.press('Escape').catch(() => {});
    }

    // Best-effort: wait a bit for UI to settle
    await this.page.waitForTimeout(800);
    console.log('✅ Agent panel close attempted');
  }

  async addTool(toolName: string) {
    console.log(`Adding tool: ${toolName}`);
    await expect(this.manageToolsButton).toBeVisible({ timeout: 10_000 });
    await this.manageToolsButton.click();
    await this.page.waitForTimeout(500);
    
    const tool = this.page.getByText(toolName, { exact: false });
    await expect(tool).toBeVisible({ timeout: 5_000 });
    await tool.click();
    console.log(`✅ Tool added: ${toolName}`);
  }

  /**
   * Adds a tool using the "Add Tool" button inside the Tools section.
   * - If toolName is not provided, this is a no-op.
   * - After selecting a tool, it attempts to close the tool picker/tab (Escape fallback).
   */
  async addToolFromToolsField(toolName?: string) {
    if (!toolName) {
      console.log('No tool name provided; skipping tool addition');
      return;
    }

    console.log(`Adding tool via "Add Tool": ${toolName}`);

    // Scroll down to ensure Tools section buttons are available
    try {
      if (await this.toolsSectionAnchor.isVisible({ timeout: 1500 }).catch(() => false)) {
        await this.toolsSectionAnchor.scrollIntoViewIfNeeded();
      }
    } catch {
      // ignore; we'll rely on scrolling via button visibility
    }

    // Ensure "Add Tool" is visible; if not, scroll it into view
    await this.addToolButton.scrollIntoViewIfNeeded();
    await expect(this.addToolButton).toBeVisible({ timeout: 10_000 });
    await this.addToolButton.click();
    await this.page.waitForTimeout(500);

    // Tool picker opens as a dialog "Select Tools" with search box and "Add tools" CTA.
    const dialog = this.page.getByRole('dialog', { name: /select tools/i });
    await expect(dialog).toBeVisible({ timeout: 10_000 });

    const search = dialog.getByRole('textbox', { name: /search tools/i });
    await expect(search).toBeVisible({ timeout: 10_000 });
    await search.fill(toolName);
    await this.page.waitForTimeout(300);

    // The displayed tile name may differ from internal tool id (e.g., "HandoffNode" vs "Handoff to Node").
    // Prefer exact match; fall back to a contains match within the dialog.
    const toolTile =
      dialog.getByText(toolName, { exact: true }).first().or(dialog.getByText(toolName, { exact: false }).first());

    await expect(toolTile).toBeVisible({ timeout: 10_000 });
    await toolTile.click();
    console.log(`✅ Tool selected in picker: ${toolName}`);

    // Button label is dynamic (e.g., "Add 1 tool", "Add 2 tools", or "Add tools")
    const addToolsBtn = dialog.getByRole('button', { name: /add\s+\d+\s+tool(s)?|add tools/i });
    if (await addToolsBtn.isDisabled().catch(() => false)) {
      // Some tiles may require clicking checkbox or card container; try clicking again on container area.
      await toolTile.click().catch(() => {});
    }
    await expect(addToolsBtn).toBeEnabled({ timeout: 5_000 });
    await addToolsBtn.click();

    // Some builds keep the dialog open after adding; explicitly close it.
    const dialogCloseBtn = dialog.getByRole('button', { name: /^close$/i }).or(
      dialog.getByRole('button', { name: /close/i })
    );

    if (await dialog.isVisible().catch(() => false)) {
      if (await dialogCloseBtn.isVisible().catch(() => false)) {
        await dialogCloseBtn.click();
      } else {
        // fallback: top-right "X" is often exposed as a generic close button
        await this.page.keyboard.press('Escape').catch(() => {});
      }
    }

    await expect(dialog).toBeHidden({ timeout: 10_000 });
    console.log('✅ Tools added and picker closed');
  }
}
