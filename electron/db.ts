import fs from 'fs';
import path from 'path';
import initSqlJs from 'sql.js';

let db: any = null;
let dbFilePath = '';

export async function initDatabase(dataDir: string): Promise<string> {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  dbFilePath = path.join(dataDir, 'questmind.db');
  const SQL = await initSqlJs();

  if (fs.existsSync(dbFilePath)) {
    const fileBuffer = fs.readFileSync(dbFilePath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS profile_stats (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      coins INTEGER NOT NULL DEFAULT 140,
      xp INTEGER NOT NULL DEFAULT 340,
      level INTEGER NOT NULL DEFAULT 4,
      total_mins INTEGER NOT NULL DEFAULT 1110,
      today_mins INTEGER NOT NULL DEFAULT 75,
      week_mins INTEGER NOT NULL DEFAULT 552
    );

    CREATE TABLE IF NOT EXISTS goals (
      id TEXT PRIMARY KEY,
      text TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('active', 'someday'))
    );

    CREATE TABLE IF NOT EXISTS months (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS month_sprints (
      id TEXT PRIMARY KEY,
      month_id TEXT,
      title TEXT NOT NULL,
      bg TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS month_sprint_items (
      id TEXT PRIMARY KEY,
      sprint_id TEXT,
      sprint_idx INTEGER NOT NULL DEFAULT 0,
      text TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0,
      goal_id TEXT REFERENCES goals(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS week_parts (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      bg TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS week_part_items (
      id TEXT PRIMARY KEY,
      part_id TEXT,
      part_idx INTEGER NOT NULL DEFAULT 0,
      text TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0,
      goal_id TEXT REFERENCES goals(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      img TEXT NOT NULL,
      goal_id TEXT REFERENCES goals(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS course_modules (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      title TEXT NOT NULL,
      deadline TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS day_blocks (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      from_time TEXT NOT NULL,
      to_time TEXT NOT NULL,
      course_id TEXT,
      goal_id TEXT REFERENCES goals(id) ON DELETE SET NULL,
      elapsed_sec INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY,
      block_id TEXT NOT NULL,
      title TEXT NOT NULL,
      goal_id TEXT REFERENCES goals(id) ON DELETE SET NULL,
      FOREIGN KEY (block_id) REFERENCES day_blocks(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS micro_steps (
      id TEXT PRIMARY KEY,
      task_id TEXT NOT NULL,
      text TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS habits (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      goal_id TEXT REFERENCES goals(id) ON DELETE SET NULL,
      days_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS calendar_events (
      id TEXT PRIMARY KEY,
      day INTEGER NOT NULL,
      text TEXT NOT NULL,
      cat TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS leave_notes (
      id TEXT PRIMARY KEY,
      where_stopped TEXT NOT NULL,
      next_step TEXT NOT NULL,
      created_time TEXT NOT NULL
    );
  `);

  const migrations = [
    'ALTER TABLE day_blocks ADD COLUMN goal_id TEXT;',
    'ALTER TABLE tasks ADD COLUMN goal_id TEXT;',
    'ALTER TABLE courses ADD COLUMN goal_id TEXT;',
    'ALTER TABLE week_part_items ADD COLUMN part_id TEXT;',
    'ALTER TABLE week_part_items ADD COLUMN goal_id TEXT;',
    'ALTER TABLE month_sprints ADD COLUMN month_id TEXT;',
    'ALTER TABLE month_sprint_items ADD COLUMN sprint_id TEXT;',
    'ALTER TABLE month_sprint_items ADD COLUMN goal_id TEXT;',
  ];
  for (const sql of migrations) {
    try { db.run(sql); } catch { /* exists */ }
  }

  persist();
  return dbFilePath;
}

function persist(): void {
  if (!db || !dbFilePath) return;
  const data = db.export();
  fs.writeFileSync(dbFilePath, Buffer.from(data));
}

function queryRows(sql: string): Record<string, any>[] {
  const res = db.exec(sql);
  if (!res.length) return [];
  const { columns, values } = res[0];
  return values.map((row: any[]) => {
    const obj: Record<string, any> = {};
    columns.forEach((col: string, i: number) => { obj[col] = row[i]; });
    return obj;
  });
}

export function loadState(): string | null {
  if (!db) return null;
  const profileRows = queryRows('SELECT * FROM profile_stats WHERE id = 1');
  if (!profileRows.length) return null;

  const p = profileRows[0];
  const blocksRaw = queryRows('SELECT * FROM day_blocks');
  const tasksRaw = queryRows('SELECT * FROM tasks');
  const microRaw = queryRows('SELECT * FROM micro_steps');

  const blocks = blocksRaw.map((b) => ({
    id: b.id,
    name: b.name,
    from: b.from_time,
    to: b.to_time,
    courseId: b.course_id || undefined,
    goalId: b.goal_id || undefined,
    elapsedSec: b.elapsed_sec,
    tasks: tasksRaw
      .filter((t) => t.block_id === b.id)
      .map((t) => ({
        id: t.id,
        title: t.title,
        goalId: t.goal_id || undefined,
        micro: microRaw
          .filter((m) => m.task_id === t.id)
          .map((m) => ({ id: m.id, text: m.text, done: Boolean(m.done) })),
      })),
  }));

  const coursesRaw = queryRows('SELECT * FROM courses');
  const modsRaw = queryRows('SELECT * FROM course_modules');
  const courses = coursesRaw.map((c) => ({
    id: c.id,
    name: c.name,
    start: c.start_date,
    end: c.end_date,
    img: c.img,
    goalId: c.goal_id || undefined,
    modules: modsRaw
      .filter((m) => m.course_id === c.id)
      .map((m) => ({ id: m.id, title: m.title, deadline: m.deadline, done: Boolean(m.done) })),
  }));

  const weekPartsRaw = queryRows('SELECT * FROM week_parts ORDER BY sort_order ASC');
  const weekItems = queryRows('SELECT * FROM week_part_items');
  const weekParts = weekPartsRaw.map((w, idx) => ({
    id: w.id,
    title: w.title,
    bg: w.bg,
    items: weekItems
      .filter((i) => (i.part_id ? i.part_id === w.id : i.part_idx === idx))
      .map((i) => ({ id: i.id, text: i.text, done: Boolean(i.done), goalId: i.goal_id || undefined })),
  }));

  const monthsRaw = queryRows('SELECT * FROM months ORDER BY sort_order ASC');
  const monthSprintsRaw = queryRows('SELECT * FROM month_sprints ORDER BY sort_order ASC');
  const monthItems = queryRows('SELECT * FROM month_sprint_items');

  const months = monthsRaw.map((mo) => ({
    id: mo.id,
    name: mo.name,
    sprints: monthSprintsRaw
      .filter((sp) => sp.month_id === mo.id)
      .map((sp, idx) => ({
        id: sp.id,
        title: sp.title,
        bg: sp.bg,
        items: monthItems
          .filter((i) => (i.sprint_id ? i.sprint_id === sp.id : i.sprint_idx === idx))
          .map((i) => ({ id: i.id, text: i.text, done: Boolean(i.done), goalId: i.goal_id || undefined })),
      })),
  }));

  const habitsRaw = queryRows('SELECT * FROM habits');
  const habitList = habitsRaw.map((h) => ({
    id: h.id,
    name: h.name,
    goalId: h.goal_id || undefined,
    days: JSON.parse(h.days_json),
  }));

  const calRows = queryRows('SELECT * FROM calendar_events');
  const calendarEvents: Record<number, any[]> = {};
  calRows.forEach((ev) => {
    calendarEvents[ev.day] = calendarEvents[ev.day] || [];
    calendarEvents[ev.day].push({ id: ev.id, text: ev.text, cat: ev.cat });
  });

  const goals = queryRows('SELECT * FROM goals');
  const leaveNotes = queryRows('SELECT * FROM leave_notes').map((n) => ({
    id: n.id,
    where: n.where_stopped,
    next: n.next_step,
    time: n.created_time,
  }));

  return JSON.stringify({
    coins: p.coins,
    xp: p.xp,
    level: p.level,
    totalMins: p.total_mins,
    todayMins: p.today_mins,
    weekMins: p.week_mins,
    blocks,
    weekParts,
    months: months.length ? months : undefined,
    activeMonthId: months.length ? months[0].id : undefined,
    calendarEvents,
    courses,
    habitList: habitList.length ? habitList : undefined,
    leaveNotes,
    goals,
  });
}

export function saveState(payload: string): void {
  if (!db) return;
  const s = JSON.parse(payload);

  db.run('BEGIN TRANSACTION;');
  try {
    db.run(
      `INSERT INTO profile_stats (id, coins, xp, level, total_mins, today_mins, week_mins)
       VALUES (1, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         coins = excluded.coins, xp = excluded.xp, level = excluded.level,
         total_mins = excluded.total_mins, today_mins = excluded.today_mins, week_mins = excluded.week_mins;`,
      [s.coins, s.xp, s.level, s.totalMins, s.todayMins, s.weekMins]
    );

    db.run('DELETE FROM goals;');
    for (const g of s.goals || []) {
      db.run('INSERT INTO goals (id, text, status) VALUES (?, ?, ?);', [g.id, g.text, g.status]);
    }

    db.run('DELETE FROM micro_steps; DELETE FROM tasks; DELETE FROM day_blocks;');
    for (const b of s.blocks || []) {
      db.run('INSERT INTO day_blocks (id, name, from_time, to_time, course_id, goal_id, elapsed_sec) VALUES (?, ?, ?, ?, ?, ?, ?);', [
        b.id, b.name, b.from, b.to, b.courseId || null, b.goalId || null, b.elapsedSec || 0,
      ]);
      for (const t of b.tasks || []) {
        db.run('INSERT INTO tasks (id, block_id, title, goal_id) VALUES (?, ?, ?, ?);', [t.id, b.id, t.title, t.goalId || null]);
        for (const m of t.micro || []) {
          db.run('INSERT INTO micro_steps (id, task_id, text, done) VALUES (?, ?, ?, ?);', [m.id, t.id, m.text, m.done ? 1 : 0]);
        }
      }
    }

    db.run('DELETE FROM course_modules; DELETE FROM courses;');
    for (const c of s.courses || []) {
      db.run('INSERT INTO courses (id, name, start_date, end_date, img, goal_id) VALUES (?, ?, ?, ?, ?, ?);', [
        c.id, c.name, c.start, c.end, c.img, c.goalId || null,
      ]);
      for (const m of c.modules || []) {
        db.run('INSERT INTO course_modules (id, course_id, title, deadline, done) VALUES (?, ?, ?, ?, ?);', [m.id, c.id, m.title, m.deadline, m.done ? 1 : 0]);
      }
    }

    db.run('DELETE FROM week_part_items; DELETE FROM week_parts;');
    (s.weekParts || []).forEach((wp: any, idx: number) => {
      db.run('INSERT INTO week_parts (id, title, bg, sort_order) VALUES (?, ?, ?, ?);', [wp.id, wp.title, wp.bg, idx]);
      for (const it of wp.items || []) {
        db.run('INSERT INTO week_part_items (id, part_id, part_idx, text, done, goal_id) VALUES (?, ?, ?, ?, ?, ?);', [
          it.id, wp.id, idx, it.text, it.done ? 1 : 0, it.goalId || null,
        ]);
      }
    });

    db.run('DELETE FROM month_sprint_items; DELETE FROM month_sprints; DELETE FROM months;');
    (s.months || []).forEach((mo: any, mIdx: number) => {
      db.run('INSERT INTO months (id, name, sort_order) VALUES (?, ?, ?);', [mo.id, mo.name, mIdx]);
      (mo.sprints || []).forEach((ms: any, idx: number) => {
        db.run('INSERT INTO month_sprints (id, month_id, title, bg, sort_order) VALUES (?, ?, ?, ?, ?);', [ms.id, mo.id, ms.title, ms.bg, idx]);
        for (const it of ms.items || []) {
          db.run('INSERT INTO month_sprint_items (id, sprint_id, sprint_idx, text, done, goal_id) VALUES (?, ?, ?, ?, ?, ?);', [
            it.id, ms.id, idx, it.text, it.done ? 1 : 0, it.goalId || null,
          ]);
        }
      });
    });

    db.run('DELETE FROM habits;');
    for (const h of s.habitList || []) {
      db.run('INSERT INTO habits (id, name, goal_id, days_json) VALUES (?, ?, ?, ?);', [
        h.id, h.name, h.goalId || null, JSON.stringify(h.days),
      ]);
    }

    db.run('DELETE FROM calendar_events;');
    Object.entries(s.calendarEvents || {}).forEach(([day, list]: [string, any]) => {
      for (const ev of list || []) {
        db.run('INSERT INTO calendar_events (id, day, text, cat) VALUES (?, ?, ?, ?);', [ev.id, Number(day), ev.text, ev.cat]);
      }
    });

    db.run('DELETE FROM leave_notes;');
    for (const n of s.leaveNotes || []) {
      db.run('INSERT INTO leave_notes (id, where_stopped, next_step, created_time) VALUES (?, ?, ?, ?);', [n.id, n.where, n.next, n.time]);
    }

    db.run('COMMIT;');
    persist();
  } catch (err) {
    db.run('ROLLBACK;');
    throw err;
  }
}
