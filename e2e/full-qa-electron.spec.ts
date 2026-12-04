import { _electron as electron, test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import initSqlJs from 'sql.js';

test('Full Electron QA Audit: Every Tab + UX Checks + Real SQLite Round-Trip', async () => {
  const dbPath = path.join(process.cwd(), 'data', 'questmind.db');
  if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);

  const app = await electron.launch({
    args: ['dist-electron/main.js'],
    env: { ...process.env, QUESTMIND_LOAD_DIST: '1' },
  });

  const pageErrors: string[] = [];

  try {
    const win = await app.firstWindow();
    win.on('pageerror', (err) => pageErrors.push(err.message));
    await win.waitForLoadState('domcontentloaded');
    await win.evaluate(() => localStorage.clear());
    await win.reload();

    // 1. UX & Asset Health Check
    const bg = await win.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(236, 253, 245)');
    const petImg = win.locator('img[alt="3D Pet"]');
    await expect(petImg).toBeVisible();
    expect(await petImg.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    const inputBg = await win.getByTestId('input-block-name').evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(inputBg).toBe('rgb(255, 255, 255)');

    // 2. Today Blocks + Task Goal Link + Micro-Step
    await win.getByTestId('input-block-name').fill('QA Electron Block');
    await win.getByTestId('btn-add-block').click();
    await expect(win.getByText('QA Electron Block').first()).toBeVisible();

    await win.getByTestId('select-task-goal-b-1').selectOption('g-1');
    await win.getByTestId('input-task-b-1').fill('QA Linked Task');
    await win.getByTestId('btn-add-task-b-1').click();
    await expect(win.getByText('QA Linked Task').first()).toBeVisible();

    // 3. Multi-Month (+ Add Month)
    await win.getByTestId('nav-month').click();
    await win.getByTestId('input-new-month').fill('January 2027');
    await win.getByTestId('btn-add-month').click();
    await expect(win.getByText('January 2027').first()).toBeVisible();

    // 4. Week (3+3+1)
    await win.getByTestId('nav-week').click();
    await win.getByTestId('input-new-week-part').fill('QA Week Part');
    await win.getByTestId('btn-add-week-part').click();
    await expect(win.getByText('QA Week Part').first()).toBeVisible();

    // 5. Calendar
    await win.getByTestId('nav-calendar').click();
    await win.getByTestId('cal-day-12').click();
    await win.getByTestId('input-cal-event').fill('QA Calendar Event');
    await win.getByTestId('btn-add-cal-event').click();
    await expect(win.getByText('QA Calendar Event').first()).toBeVisible();

    // 6. Courses Pro
    await win.getByTestId('nav-courses').click();
    await win.getByTestId('input-course-name').fill('QA Electron Course');
    await win.getByTestId('btn-add-course').click();
    await expect(win.getByText('QA Electron Course').first()).toBeVisible();

    // 7. Multi-Habits (+ Add Habit)
    await win.getByTestId('nav-habits').click();
    await win.getByTestId('input-new-habit').fill('QA Daily Habit');
    await win.getByTestId('btn-add-habit').click();
    await expect(win.getByText('QA Daily Habit').first()).toBeVisible();

    // 8. Before I Leave & Goals
    await win.getByTestId('nav-leave').click();
    await win.getByTestId('input-leave-where').fill('QA Leave Where');
    await win.getByTestId('input-leave-next').fill('QA Leave Next');
    await win.getByTestId('btn-save-leave').click();
    await expect(win.getByText('QA Leave Where').first()).toBeVisible();

    await win.getByTestId('nav-goals').click();
    await expect(win.getByTestId('goal-pct-g-1')).toBeVisible();

    // Verify 0 JS errors
    expect(pageErrors).toEqual([]);

    // Give IPC a moment to flush SQLite to disk
    await win.waitForTimeout(400);
  } finally {
    await app.close();
  }

  // 9. Direct SQLite Backend Verification on questmind.db
  expect(fs.existsSync(dbPath)).toBe(true);
  const SQL = await initSqlJs();
  const db = new SQL.Database(fs.readFileSync(dbPath));

  const count = (table: string, where = '') =>
    db.exec(`SELECT COUNT(*) FROM ${table} ${where}`)[0].values[0][0] as number;

  expect(count('day_blocks', "WHERE name='QA Electron Block'")).toBeGreaterThanOrEqual(1);
  expect(count('tasks', "WHERE title='QA Linked Task' AND goal_id='g-1'")).toBeGreaterThanOrEqual(1);
  expect(count('months', "WHERE name='January 2027'")).toBeGreaterThanOrEqual(1);
  expect(count('week_parts', "WHERE title='QA Week Part'")).toBeGreaterThanOrEqual(1);
  expect(count('calendar_events', "WHERE text='QA Calendar Event'")).toBeGreaterThanOrEqual(1);
  expect(count('courses', "WHERE name='QA Electron Course'")).toBeGreaterThanOrEqual(1);
  expect(count('habits', "WHERE name='QA Daily Habit'")).toBeGreaterThanOrEqual(1);
  expect(count('leave_notes', "WHERE where_stopped='QA Leave Where'")).toBeGreaterThanOrEqual(1);
});
