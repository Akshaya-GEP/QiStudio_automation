import { After, AfterAll, AfterStep, Before, BeforeAll, setDefaultTimeout, setWorldConstructor, Status } from '@cucumber/cucumber';
import { chromium, type Browser, type BrowserContext, type Page } from '@playwright/test';
import * as path from 'node:path';
import * as fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import { getLoginEnv, getMissingRequiredEnvVars, type LoginEnv } from '../../utils/env';

/** test-results dir inside playwright_automation (screenshots on failure) */
const TEST_RESULTS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'test-results');

// Login + IdP redirects can be slow.
setDefaultTimeout(300_000);

export class CustomWorld {
  env: LoginEnv | undefined;
  context: BrowserContext | undefined;
  page: Page | undefined;
  /** Set when a step fails; used in After to take screenshot */
  scenarioFailed?: boolean;
  /** Scenario name for screenshot filename */
  scenarioName?: string;

  constructor() { }
}

setWorldConstructor(CustomWorld);

let browser: Browser | undefined;
let envGlobal: LoginEnv | undefined;

function isTruthyEnv(name: string): boolean {
  return ['1', 'true', 'yes', 'y', 'on'].includes(String(process.env[name] || '').trim().toLowerCase());
}

async function getOrLaunchBrowser(): Promise<Browser> {
  if (browser && browser.isConnected()) return browser;

  const headless = !isTruthyEnv('PW_HEADED') && !isTruthyEnv('HEADED');
  browser = await chromium.launch({ headless });
  browser.on('disconnected', () => {
    browser = undefined;
  });
  return browser;
}

BeforeAll(async () => {
  const missing = getMissingRequiredEnvVars();
  if (missing.length) {
    throw new Error(`Missing required env vars: ${missing.join(', ')}`);
  }
  envGlobal = getLoginEnv();
});

Before(async function (this: CustomWorld, opts?: { pickle?: { name?: string } }) {
  this.env = envGlobal!;
  this.scenarioFailed = false;
  this.scenarioName = opts?.pickle?.name ?? 'scenario';
  const b = await getOrLaunchBrowser();
  this.context = await b.newContext(); // IMPORTANT: no storageState (we want to actually login)
  this.page = await this.context.newPage();
});

AfterStep(async function (this: CustomWorld, { result }: { result: { status: unknown } }) {
  if (result?.status === Status.FAILED) this.scenarioFailed = true;
});

After(async function (this: CustomWorld) {
  if (this.scenarioFailed && this.page) {
    const baseDir = TEST_RESULTS_DIR;
    const safeName = (this.scenarioName ?? 'scenario').replace(/\W+/g, '_').slice(0, 60);
    const filename = `FAILED_${safeName}_${Date.now()}.png`;
    const filepath = path.join(baseDir, filename);
    fs.mkdirSync(baseDir, { recursive: true });
    await this.page!.screenshot({ path: filepath }).catch((err) => {
      console.error('Screenshot on failure failed:', err);
    });
    console.log(`Screenshot saved: ${filepath}`);
  }
  await this.context?.close().catch(() => { });
  this.context = undefined;
  this.page = undefined;
});

AfterAll(async () => {
  if (browser && browser.isConnected()) {
    await browser.close().catch(() => { });
  }
  browser = undefined;
});

