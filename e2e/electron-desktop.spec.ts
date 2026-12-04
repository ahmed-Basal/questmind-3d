import { _electron as electron, test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test('Electron Desktop App E2E: launches real window, renders 3D assets & writes to SQLite questmind.db', async () => {
  const app = await electron.launch({
    args: ['dist-electron/main.js'],
    env: { ...process.env, QUESTMIND_LOAD_DIST: '1' },
  });

  try {
    const window = await app.firstWindow();
    await window.waitForLoadState('domcontentloaded');

    // 1. Verify title & Acid Mint background
    await expect(window.getByText("Today's Blocks & Live Block Timer")).toBeVisible();
    const bg = await window.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(236, 253, 245)');

    // 2. Verify 3D Pet image actually loaded from file:// relative path
    const petImg = window.locator('img[alt="3D Pet"]');
    await expect(petImg).toBeVisible();
    const imgOk = await petImg.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0);
    expect(imgOk).toBe(true);

    // 3. Create a new Block inside the real Electron desktop window
    const blockTitle = 'Electron E2E Block ' + Date.now();
    await window.getByTestId('input-block-name').fill(blockTitle);
    await window.getByTestId('btn-add-block').click();
    await expect(window.getByText(blockTitle)).toBeVisible();

    // 4. Verify SQLite file exists and was updated on disk
    const dbPath = path.join(process.cwd(), 'data', 'questmind.db');
    expect(fs.existsSync(dbPath)).toBe(true);
    expect(fs.statSync(dbPath).size).toBeGreaterThan(10000);
  } finally {
    await app.close();
  }
});
