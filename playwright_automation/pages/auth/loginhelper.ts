import { Page } from '@playwright/test';
import { LoginPage } from './LoginPage';

export async function login(page: Page) {
  const loginPage = new LoginPage(page);

  // Only navigate if not already on login page (e.g. when redirected from app)
  const emailVisible = await loginPage.emailInput.isVisible({ timeout: 3000 }).catch(() => false);
  const passwordVisible = await loginPage.passwordInput.isVisible({ timeout: 3000 }).catch(() => false);
  if (!emailVisible && !passwordVisible) {
    await page.goto(process.env.LOGIN_URL!);
    await page.waitForLoadState('domcontentloaded');
  }

  // Microsoft may show email first, or directly ask for password (e.g. when email is cached)
  const showEmail = await loginPage.emailInput.isVisible({ timeout: 5000 }).catch(() => false);
  if (showEmail) {
    await loginPage.enterEmail(process.env.USER_EMAIL!);
  }
  await loginPage.enterPassword(process.env.USER_PASSWORD!);

  // Optional: handle Stay Signed In dialog (check "Don't show this again", then click Yes)
  if (await loginPage.staySignedInYesButton.isVisible({ timeout: 10000 }).catch(() => false)) {
    await loginPage.confirmStaySignedIn();
  }

  // Wait for redirect to complete (networkidle can be slow; load is usually enough)
  await page.waitForLoadState('load', { timeout: 60000 });
}
