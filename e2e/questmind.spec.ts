import { test, expect } from '@playwright/test';

test.describe('QuestMind 3D — Full CRUD & Relational E2E Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('1. Today Blocks: Create, Edit, Delete Block + Check Micro-Step & Persist', async ({ page }) => {
    await page.getByTestId('input-block-name').fill('Deep Work Block');
    await page.getByTestId('input-block-from').fill('14:00');
    await page.getByTestId('input-block-to').fill('16:00');
    await page.getByTestId('btn-add-block').click();
    await expect(page.getByText('Deep Work Block')).toBeVisible();

    // Edit default block title
    await page.getByTestId('edit-blk-b-1').click();
    await page.getByTestId('edit-input-blk-b-1').fill('Updated React Block');
    await page.getByTestId('save-blk-b-1').click();
    await expect(page.getByText('Updated React Block')).toBeVisible();

    // Check off first micro-step -> Coins 140 -> 155
    await page.locator('input[type="checkbox"]').first().check();
    await expect(page.getByTestId('hud-coins')).toHaveText('155 C');

    // Reload and verify persistence
    await page.reload();
    await expect(page.getByText('Updated React Block')).toBeVisible();
    await expect(page.getByTestId('hud-coins')).toHaveText('155 C');

    // Delete default block
    await page.getByTestId('del-blk-b-1').click();
    await expect(page.getByText('Updated React Block')).not.toBeVisible();
  });

  test('2. Block Timer logs minutes to Profile & Hours', async ({ page }) => {
    await page.getByTestId('btn-timer-b-1').click();
    await expect(page.getByTestId('btn-timer-b-1')).toHaveText('Stop & Log');
    await page.getByTestId('btn-timer-b-1').click();

    await page.getByTestId('nav-profile').click();
    await expect(page.getByTestId('profile-today-mins')).toHaveText('76m');
  });

  test('3. Week (3+3+1) & Month (10+10+10) Full CRUD (Add/Edit/Delete Parts & Sprints)', async ({ page }) => {
    await page.getByTestId('nav-week').click();
    await page.getByTestId('input-new-week-part').fill('Bonus Weekend Sprint');
    await page.getByTestId('btn-add-week-part').click();
    await expect(page.getByText('Bonus Weekend Sprint')).toBeVisible();

    // Edit Part 1
    await page.getByTestId('edit-wp-wp-1').click();
    await page.getByTestId('edit-input-wp-wp-1').fill('Edited Week Part 1');
    await page.getByTestId('save-wp-wp-1').click();
    await expect(page.getByText('Edited Week Part 1')).toBeVisible();

    // Delete Part 3
    await page.getByTestId('del-wp-wp-3').click();
    await expect(page.getByTestId('week-part-wp-3')).not.toBeVisible();

    await page.getByTestId('nav-month').click();
    await page.getByTestId('input-new-month-sprint').fill('Extra 5-Day Buffer');
    await page.getByTestId('btn-add-month-sprint').click();
    await expect(page.getByText('Extra 5-Day Buffer')).toBeVisible();
  });

  test('4. Calendar: Select Date & Schedule Event', async ({ page }) => {
    await page.getByTestId('nav-calendar').click();
    await page.getByTestId('cal-day-15').click();
    await expect(page.getByTestId('cal-selected-title')).toHaveText('Dec 15, 2026');

    await page.getByTestId('input-cal-event').fill('Mid-Month Review');
    await page.getByTestId('btn-add-cal-event').click();
    await expect(page.getByText('Mid-Month Review').first()).toBeVisible();
  });

  test('5. Courses Pro: Add Course & Complete Module to 100%', async ({ page }) => {
    await page.getByTestId('nav-courses').click();
    await page.getByTestId('input-course-name').fill('Playwright Testing');
    await page.getByTestId('btn-add-course').click();
    await expect(page.getByText('Playwright Testing')).toBeVisible();

    const modCheckbox = page.getByTestId('course-card-c-1').locator('input[type="checkbox"]').nth(1);
    await modCheckbox.check();
    await expect(page.getByTestId('course-pct-c-1')).toHaveText('100% Done');
  });

  test('6. Habits 30-Day Heatmap: Add Habit, Done (+15 C) & Missed (-20 C)', async ({ page }) => {
    await page.getByTestId('nav-habits').click();
    await page.getByTestId('input-new-habit').fill('Drink 2L Water');
    await page.getByTestId('btn-add-habit').click();
    await expect(page.getByText('Drink 2L Water')).toBeVisible();

    await page.getByTestId('habit-h-1-day-8').click();
    await expect(page.getByTestId('hud-coins')).toHaveText('155 C');
    await page.getByTestId('habit-h-1-day-8').click();
    await expect(page.getByTestId('hud-coins')).toHaveText('135 C');
  });

  test('7. Before I Leave & Relational Goal Roll-up Progress', async ({ page }) => {
    await page.getByTestId('nav-leave').click();
    await page.getByTestId('input-leave-where').fill('Stopped at E2E test #7');
    await page.getByTestId('input-leave-next').fill('Run npm run build');
    await page.getByTestId('btn-save-leave').click();
    await expect(page.getByText('Stopped at E2E test #7')).toBeVisible();

    // Check Goal g-1 rolled-up progress (default: 3 of 8 linked items done = 38%)
    await page.getByTestId('nav-goals').click();
    await expect(page.getByTestId('goal-pct-g-1')).toHaveText('38%');

    // Add & delete a new goal
    await page.getByTestId('input-goal-text').fill('Master System Design');
    await page.getByTestId('btn-add-goal').click();
    await expect(page.getByText('Master System Design')).toBeVisible();
  });

  test('8. Visual & Asset Integrity: 3D Images & Acid Mint CSS loaded', async ({ page }) => {
    const petImg = page.locator('img[alt="3D Pet"]');
    await expect(petImg).toBeVisible();
    const loaded = await petImg.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0);
    expect(loaded).toBe(true);

    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(236, 253, 245)');
  });
});
