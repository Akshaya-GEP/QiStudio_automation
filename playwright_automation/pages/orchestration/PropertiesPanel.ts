import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';


export class PropertiesPanel {
  constructor(private readonly page: Page) {}


  private get propertiesPanel() {
    return this.page.getByRole('region', { name: /properties/i })
      .or(this.page.locator('[class*="panel"]').filter({ hasText: /properties|define basic/i }).first());
  }

  private get nameInput() {
    // id="agent-name", placeholder="Name of the orchestration"
    return this.page.locator('#agent-name')
      .or(this.page.getByPlaceholder('Name of the orchestration'))
      .or(this.page.getByPlaceholder('Untitled'))
      .or(this.page.getByRole('textbox', { name: /name\*|^name$/i }));
  }

  private get descriptionInput() {
    // id="description", placeholder="Short summary of what this orchestration does"
    return this.page.locator('#description')
      .or(this.page.getByPlaceholder('Short summary of what this orchestration does'))
      .or(this.page.locator('textarea[placeholder*="Short summary"]'))
      .or(this.page.getByPlaceholder(/short summary/i))
      .or(this.page.getByRole('textbox', { name: /description\*|^description$/i }))
      .or(this.page.locator('textarea').first());
  }


  private get activityCodesInput() {
    return this.page.getByRole('textbox', { name: /search activities/i });
  }


  /**
   * Waits for the properties panel to fully load (name + description fields ready)
   */
  async waitForPanelReady() {
    console.log('Waiting for Properties panel to load...');
    const name = this.nameInput.first();
    const desc = this.descriptionInput.first();
    await expect(name).toBeVisible({ timeout: 15_000 });
    await this.page.waitForTimeout(300);
    await expect(desc).toBeVisible({ timeout: 10_000 });
    await this.page.waitForTimeout(500); // Allow panel to settle
    console.log('✅ Properties panel loaded and ready');
  }


  /**
   * Selects an activity code from the dropdown
   */
  async selectActivityCode(activityCode: string) {
    console.log(`Selecting activity code: ${activityCode}`);
    
    // Click and fill the input
    await this.activityCodesInput.click();
    await this.activityCodesInput.clear();
    await this.activityCodesInput.fill(activityCode);
    await this.page.waitForTimeout(1000);
    
    // Click away from the input to close any previous dropdown
    await this.page.keyboard.press('Escape');
    await this.page.waitForTimeout(300);
    
    // Click input again to open dropdown
    await this.activityCodesInput.click();
    await this.page.waitForTimeout(500);
    
    // Use .first() to handle multiple matches with same name
    const option = this.page
      .getByRole('checkbox', { name: activityCode, exact: true })
      .first();
    
    await expect(option).toBeVisible({ timeout: 10_000 });
    await option.click();
    
    // Verify it got checked
    await expect(option).toBeChecked({ timeout: 2_000 });
    
    console.log(`✅ Activity code "${activityCode}" selected`);
    
    // Click away to close dropdown
    await this.page.keyboard.press('Escape');
    await this.page.waitForTimeout(500);
  }


  /**
   * Closes the properties panel
   */
  async closePanel() {
    console.log('Closing properties panel...');
    
    try {
      // Codegen: .flex.items-center.gap-1 > button:nth-child(2) for panel close
      const codegenClose = this.page.locator('.flex.items-center.gap-1 > button:nth-child(2)');
      const closePanelBtn = this.page.getByRole('button', { name: /close panel|close/i });
      const closeButton = codegenClose.or(closePanelBtn).or(
        this.page.getByRole('button').filter({ hasText: '' }).last()
      );
      
      if (await closeButton.first().isVisible({ timeout: 3_000 }).catch(() => false)) {
        await closeButton.first().click({ timeout: 5000 });
      } else {
        console.log('Using Escape key to close panel...');
        await this.page.keyboard.press('Escape');
      }
      
      // Verify panel is closed by checking if name input is hidden
      await expect(this.nameInput).toBeHidden({ timeout: 5_000 });
      console.log('✅ Properties panel closed');
      
    } catch (error) {
      console.log('⚠️ Warning: Could not verify panel closure, continuing anyway...');
    }
    
    await this.page.waitForTimeout(1000);
  }


  /**
   * Fills all properties in the workflow properties panel
   */
  async fillProperties(data: {
    name: string;
    description: string;
    publishChannel: string;
    activityCodes: string;
  }) {
    await this.waitForPanelReady();

    if (!data.name || !data.name.trim()) {
      throw new Error(
        'PropertiesPanel.fillProperties: "name" is required (it was empty/undefined). ' +
          'Set WORKFLOW_NAME / WORKFLOW_NAME_AGENT_TOOL / WORKFLOW_NAME_GUARDRAIL / WORKFLOW_NAME_LLM in your .env or docker run -e.'
      );
    }
    if (!data.description || !data.description.trim()) {
      throw new Error('PropertiesPanel.fillProperties: "description" is required (it was empty/undefined).');
    }
    if (!data.publishChannel || !data.publishChannel.trim()) {
      throw new Error('PropertiesPanel.fillProperties: "publishChannel" is required (it was empty/undefined).');
    }
    if (!data.activityCodes || !data.activityCodes.trim()) {
      throw new Error(
        'PropertiesPanel.fillProperties: "activityCodes" is required (it was empty/undefined). ' +
          'Set ACTIVITY_CODES (or ACTIVITY_CODE) in your .env or docker run -e.'
      );
    }
    
    console.log('Filling workflow properties...');
    
    // Fill name
    await this.nameInput.clear();
    await this.nameInput.fill(data.name);
    console.log(`✅ Name: ${data.name}`);
    await this.page.waitForTimeout(300);
    
    // Fill description
    await this.descriptionInput.clear();
    await this.descriptionInput.fill(data.description);
    console.log(`✅ Description: ${data.description}`);
    await this.page.waitForTimeout(300);
    
    // Handle Qi UI checkbox
    if (data.publishChannel.toLowerCase().includes('qi ui') || data.publishChannel.toLowerCase() === 'both') {
      console.log('Selecting Qi UI...');
      
      const qiUiCard = this.page
        .getByRole('heading', { name: /^qi ui$/i, level: 3 })
        .locator('..')
        .locator('..');
      
      await expect(qiUiCard).toBeVisible({ timeout: 10_000 });
      
      const checkbox = qiUiCard.getByRole('checkbox');
      const isChecked = await checkbox.isChecked();
      
      if (!isChecked) {
        await qiUiCard.click();
        await expect(checkbox).toBeChecked({ timeout: 5_000 });
        console.log('✅ Qi UI selected');
      } else {
        console.log('✅ Qi UI already selected');
      }
      
      await this.page.waitForTimeout(500);
    }
    
    // Select activity codes
    await this.selectActivityCode(data.activityCodes);
    
    await this.page.waitForTimeout(500);
    console.log('✅ Properties filled successfully');
  }
}
