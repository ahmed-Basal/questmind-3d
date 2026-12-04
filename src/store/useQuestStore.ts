import { create } from 'zustand';

export interface MicroStep {
  id: string;
  text: string;
  done: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  goalId?: string;
  micro: MicroStep[];
}

export interface DayBlock {
  id: string;
  name: string;
  from: string;
  to: string;
  courseId?: string;
  goalId?: string;
  elapsedSec: number;
  tasks: TaskItem[];
}

export interface SprintItem {
  id: string;
  text: string;
  done: boolean;
  goalId?: string;
}

export interface WeekPart {
  id: string;
  title: string;
  bg: string;
  items: SprintItem[];
}

export interface MonthSprint {
  id: string;
  title: string;
  bg: string;
  items: SprintItem[];
}

export interface MonthPlan {
  id: string;
  name: string;
  sprints: MonthSprint[];
}

export interface CourseModule {
  id: string;
  title: string;
  deadline: string;
  done: boolean;
}

export interface Course {
  id: string;
  name: string;
  start: string;
  end: string;
  img: string;
  goalId?: string;
  modules: CourseModule[];
}

export interface HabitItem {
  id: string;
  name: string;
  goalId?: string;
  days: number[];
}

export interface CalendarEvent {
  id: string;
  text: string;
  cat: 'study' | 'block' | 'boss';
}

export interface LeaveNote {
  id: string;
  where: string;
  next: string;
  time: string;
}

export interface GoalItem {
  id: string;
  text: string;
  status: 'active' | 'someday';
}

export interface QuestState {
  coins: number;
  xp: number;
  level: number;
  totalMins: number;
  todayMins: number;
  weekMins: number;
  blocks: DayBlock[];
  weekParts: WeekPart[];
  months: MonthPlan[];
  activeMonthId: string;
  calendarEvents: Record<number, CalendarEvent[]>;
  courses: Course[];
  habitList: HabitItem[];
  leaveNotes: LeaveNote[];
  goals: GoalItem[];

  addBlock: (name: string, from: string, to: string, courseId?: string, goalId?: string) => void;
  updateBlock: (blockId: string, patch: Partial<Pick<DayBlock, 'name' | 'from' | 'to' | 'goalId'>>) => void;
  deleteBlock: (blockId: string) => void;
  addTaskToBlock: (blockId: string, title: string, goalId?: string) => void;
  updateTask: (blockId: string, taskId: string, title: string) => void;
  deleteTask: (blockId: string, taskId: string) => void;
  generateAiMicroSteps: (blockId: string, taskId: string) => void;
  addManualMicroStep: (blockId: string, taskId: string, text: string) => void;
  deleteMicroStep: (blockId: string, taskId: string, stepId: string) => void;
  toggleMicroStep: (blockId: string, taskId: string, stepId: string) => void;
  logBlockTime: (blockId: string, mins: number) => void;

  addWeekPart: (title: string, bg?: string) => void;
  updateWeekPart: (partId: string, title: string) => void;
  deleteWeekPart: (partId: string) => void;
  addWeekItem: (partId: string, text: string, goalId?: string) => void;
  toggleWeekItem: (partId: string, itemId: string) => void;
  deleteWeekItem: (partId: string, itemId: string) => void;

  addMonth: (name: string) => void;
  selectMonth: (monthId: string) => void;
  deleteMonth: (monthId: string) => void;
  addMonthSprint: (title: string, bg?: string) => void;
  updateMonthSprint: (sprintId: string, title: string) => void;
  deleteMonthSprint: (sprintId: string) => void;
  addMonthItem: (sprintId: string, text: string, goalId?: string) => void;
  toggleMonthItem: (sprintId: string, itemId: string) => void;
  deleteMonthItem: (sprintId: string, itemId: string) => void;

  addCalendarEvent: (day: number, text: string, cat: 'study' | 'block' | 'boss') => void;
  deleteCalendarEvent: (day: number, eventId: string) => void;

  addCourse: (name: string, start: string, end: string, img: string, goalId?: string) => void;
  updateCourse: (courseId: string, patch: Partial<Pick<Course, 'name' | 'start' | 'end' | 'goalId'>>) => void;
  deleteCourse: (courseId: string) => void;
  addCourseModule: (courseId: string, title: string, deadline: string) => void;
  toggleCourseModule: (courseId: string, modId: string) => void;
  deleteCourseModule: (courseId: string, modId: string) => void;

  addHabit: (name: string, goalId?: string) => void;
  deleteHabit: (habitId: string) => void;
  cycleHabitDay: (habitId: string, dayIdx: number) => void;

  addLeaveNote: (where: string, next: string) => void;
  deleteLeaveNote: (id: string) => void;
  addGoal: (text: string, status: 'active' | 'someday') => void;
  updateGoal: (id: string, text: string) => void;
  deleteGoal: (id: string) => void;
  toggleGoalStatus: (id: string) => void;
}

const STORAGE_KEY = 'questmind_v2_state';

const defaultData = {
  coins: 140,
  xp: 340,
  level: 4,
  totalMins: 1110,
  todayMins: 75,
  weekMins: 552,
  blocks: [
    {
      id: 'b-1',
      name: 'Block 1 — React Hooks Study',
      from: '10:00',
      to: '12:00',
      courseId: 'c-1',
      goalId: 'g-1',
      elapsedSec: 0,
      tasks: [
        {
          id: 't-1',
          title: 'Watch Lesson 1 & 2 (useState)',
          goalId: 'g-1',
          micro: [
            { id: 'm-1', text: 'Open VS Code & course video', done: false },
            { id: 'm-2', text: 'Code counter example (5m)', done: false },
          ],
        },
      ],
    },
  ],
  weekParts: [
    { id: 'wp-1', title: 'PART 1 · FIRST 3 DAYS (Sat – Mon)', bg: '#f0fdf4', items: [{ id: 'wi-1', text: 'React Setup & Lesson 1', done: true, goalId: 'g-1' }] },
    { id: 'wp-2', title: 'PART 2 · NEXT 3 DAYS (Tue – Thu) · NOW', bg: '#fef9c3', items: [{ id: 'wi-2', text: "Build Today's Blocks", done: false, goalId: 'g-1' }] },
    { id: 'wp-3', title: 'PART 3 · 1 DAY (Friday Reset)', bg: '#ffe4e6', items: [{ id: 'wi-3', text: 'Weekly Review + Gaming', done: false }] },
  ],
  months: [
    {
      id: 'mo-1',
      name: 'December 2026',
      sprints: [
        { id: 'ms-1', title: 'SPRINT 1 · DAYS 1–10', bg: '#f0fdf4', items: [{ id: 'mi-1', text: 'Learn React Basics', done: true, goalId: 'g-1' }] },
        { id: 'ms-2', title: 'SPRINT 2 · DAYS 11–20 (NOW)', bg: '#fef9c3', items: [{ id: 'mi-2', text: 'Build Desktop App', done: false, goalId: 'g-1' }] },
        { id: 'ms-3', title: 'SPRINT 3 · DAYS 21–30', bg: '#ffffff', items: [{ id: 'mi-3', text: 'Ship v1.0', done: false }] },
      ],
    },
  ],
  activeMonthId: 'mo-1',
  calendarEvents: {
    4: [{ id: 'ce-1', text: 'React Hooks Block', cat: 'study' as const }],
    20: [{ id: 'ce-2', text: 'React Course Deadline', cat: 'boss' as const }],
  },
  courses: [
    {
      id: 'c-1',
      name: 'React + TypeScript Mastery',
      start: '2026-12-01',
      end: '2026-12-20',
      img: './assets/pet_3d.jpg',
      goalId: 'g-1',
      modules: [
        { id: 'cm-1', title: 'Module 1: Components & Props', deadline: '2026-12-06', done: true },
        { id: 'cm-2', title: 'Module 2: Hooks (useState & useEffect)', deadline: '2026-12-12', done: false },
      ],
    },
  ],
  habitList: [
    {
      id: 'h-1',
      name: 'Code React 30 mins daily',
      goalId: 'g-1',
      days: [1, 1, 1, 2, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
  ],
  leaveNotes: [
    { id: 'ln-1', where: 'Finished setting up Block Timer', next: 'Add my first React module', time: '10:30 AM' },
  ],
  goals: [
    { id: 'g-1', text: 'Build & ship my personal ADHD Desktop App', status: 'active' as const },
    { id: 'g-2', text: 'Learn Blender 3D modeling', status: 'someday' as const },
  ],
};

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultData, ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return defaultData;
}

function persistState(state: QuestState) {
  const snapshot = {
    coins: state.coins, xp: state.xp, level: state.level,
    totalMins: state.totalMins, todayMins: state.todayMins, weekMins: state.weekMins,
    blocks: state.blocks, weekParts: state.weekParts,
    months: state.months, activeMonthId: state.activeMonthId,
    calendarEvents: state.calendarEvents, courses: state.courses,
    habitList: state.habitList, leaveNotes: state.leaveNotes, goals: state.goals,
  };
  const json = JSON.stringify(snapshot);
  try {
    localStorage.setItem(STORAGE_KEY, json);
    const api = (window as unknown as { questmindAPI?: { saveState: (s: string) => void } }).questmindAPI;
    if (api) api.saveState(json);
  } catch { /* ignore */ }
}

export function getRankName(level: number): string {
  if (level <= 3) return 'Novice';
  if (level <= 7) return 'Focus Scout';
  if (level <= 12) return 'Time Knight';
  if (level <= 19) return 'Deep Wizard';
  return 'ADHD Legend';
}

export function computeGoalProgress(state: QuestState, goalId: string): { completed: number; total: number; pct: number } {
  let total = 0;
  let completed = 0;

  state.months.forEach((mo) =>
    mo.sprints.forEach((s) =>
      s.items.forEach((it) => { if (it.goalId === goalId) { total += 1; if (it.done) completed += 1; } })
    )
  );
  state.weekParts.forEach((w) =>
    w.items.forEach((it) => { if (it.goalId === goalId) { total += 1; if (it.done) completed += 1; } })
  );
  state.courses.forEach((c) => {
    if (c.goalId === goalId) c.modules.forEach((m) => { total += 1; if (m.done) completed += 1; });
  });
  state.blocks.forEach((b) => {
    b.tasks.forEach((t) => {
      if (t.goalId === goalId || b.goalId === goalId) {
        t.micro.forEach((m) => { total += 1; if (m.done) completed += 1; });
      }
    });
  });

  return { completed, total, pct: total ? Math.round((completed / total) * 100) : 0 };
}

export const useQuestStore = create<QuestState>((set, get) => {
  const initial = loadInitial();

  const api = (window as unknown as { questmindAPI?: { loadState: () => Promise<string | null> } }).questmindAPI;
  if (api) {
    api.loadState().then((raw) => {
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          set((s) => ({
            ...s,
            ...parsed,
            months: parsed.months && parsed.months.length ? parsed.months : s.months,
            habitList: parsed.habitList && parsed.habitList.length ? parsed.habitList : s.habitList,
          }));
        } catch { /* ignore */ }
      } else {
        persistState(get());
      }
    });
  }

  const updateAndSave = (updater: (s: QuestState) => Partial<QuestState>) => {
    set((s) => {
      const next = { ...s, ...updater(s) };
      persistState(next);
      return next;
    });
  };

  const award = (s: QuestState, addCoins: number, addXp: number) => {
    let xp = s.xp + addXp;
    let level = s.level;
    while (xp >= 500) { xp -= 500; level += 1; }
    return { coins: Math.max(0, s.coins + addCoins), xp, level };
  };

  return {
    ...initial,

    addBlock: (name, from, to, courseId, goalId) =>
      updateAndSave((s) => ({ blocks: [...s.blocks, { id: 'b-' + Date.now(), name, from, to, courseId, goalId, elapsedSec: 0, tasks: [] }] })),
    updateBlock: (blockId, patch) =>
      updateAndSave((s) => ({ blocks: s.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b)) })),
    deleteBlock: (blockId) =>
      updateAndSave((s) => ({ blocks: s.blocks.filter((b) => b.id !== blockId) })),
    addTaskToBlock: (blockId, title, goalId) =>
      updateAndSave((s) => ({
        blocks: s.blocks.map((b) => (b.id === blockId ? { ...b, tasks: [...b.tasks, { id: 't-' + Date.now(), title, goalId, micro: [] }] } : b)),
      })),
    updateTask: (blockId, taskId, title) =>
      updateAndSave((s) => ({
        blocks: s.blocks.map((b) => (b.id === blockId ? { ...b, tasks: b.tasks.map((t) => (t.id === taskId ? { ...t, title } : t)) } : b)),
      })),
    deleteTask: (blockId, taskId) =>
      updateAndSave((s) => ({ blocks: s.blocks.map((b) => (b.id === blockId ? { ...b, tasks: b.tasks.filter((t) => t.id !== taskId) } : b)) })),
    generateAiMicroSteps: (blockId, taskId) =>
      updateAndSave((s) => ({
        blocks: s.blocks.map((b) =>
          b.id === blockId
            ? {
                ...b,
                tasks: b.tasks.map((t) =>
                  t.id === taskId
                    ? {
                        ...t,
                        micro: [
                          ...t.micro,
                          { id: 'm-' + Date.now() + '1', text: `Open workspace for "${t.title.slice(0, 18)}" (2m)`, done: false },
                          { id: 'm-' + Date.now() + '2', text: 'Complete first 10-min core chunk', done: false },
                          { id: 'm-' + Date.now() + '3', text: 'Quick recap & check off (+15 C)', done: false },
                        ],
                      }
                    : t
                ),
              }
            : b
        ),
      })),
    addManualMicroStep: (blockId, taskId, text) =>
      updateAndSave((s) => ({
        blocks: s.blocks.map((b) =>
          b.id === blockId ? { ...b, tasks: b.tasks.map((t) => (t.id === taskId ? { ...t, micro: [...t.micro, { id: 'm-' + Date.now(), text, done: false }] } : t)) } : b
        ),
      })),
    deleteMicroStep: (blockId, taskId, stepId) =>
      updateAndSave((s) => ({
        blocks: s.blocks.map((b) =>
          b.id === blockId ? { ...b, tasks: b.tasks.map((t) => (t.id === taskId ? { ...t, micro: t.micro.filter((m) => m.id !== stepId) } : t)) } : b
        ),
      })),
    toggleMicroStep: (blockId, taskId, stepId) =>
      updateAndSave((s) => {
        let earned = false;
        const blocks = s.blocks.map((b) =>
          b.id === blockId
            ? {
                ...b,
                tasks: b.tasks.map((t) =>
                  t.id === taskId
                    ? { ...t, micro: t.micro.map((m) => (m.id === stepId ? (() => { if (!m.done) earned = true; return { ...m, done: !m.done }; })() : m)) }
                    : t
                ),
              }
            : b
        );
        return { blocks, ...(earned ? award(s, 15, 25) : {}) };
      }),
    logBlockTime: (_blockId, mins) =>
      updateAndSave((s) => ({ todayMins: s.todayMins + mins, totalMins: s.totalMins + mins, weekMins: s.weekMins + mins, ...award(s, 15, 25) })),

    addWeekPart: (title, bg = '#f0fdf4') =>
      updateAndSave((s) => ({ weekParts: [...s.weekParts, { id: 'wp-' + Date.now(), title, bg, items: [] }] })),
    updateWeekPart: (partId, title) =>
      updateAndSave((s) => ({ weekParts: s.weekParts.map((p) => (p.id === partId ? { ...p, title } : p)) })),
    deleteWeekPart: (partId) =>
      updateAndSave((s) => ({ weekParts: s.weekParts.filter((p) => p.id !== partId) })),
    addWeekItem: (partId, text, goalId) =>
      updateAndSave((s) => ({ weekParts: s.weekParts.map((p) => (p.id === partId ? { ...p, items: [...p.items, { id: 'wi-' + Date.now(), text, done: false, goalId }] } : p)) })),
    toggleWeekItem: (partId, itemId) =>
      updateAndSave((s) => ({ weekParts: s.weekParts.map((p) => (p.id === partId ? { ...p, items: p.items.map((it) => (it.id === itemId ? { ...it, done: !it.done } : it)) } : p)) })),
    deleteWeekItem: (partId, itemId) =>
      updateAndSave((s) => ({ weekParts: s.weekParts.map((p) => (p.id === partId ? { ...p, items: p.items.filter((it) => it.id !== itemId) } : p)) })),

    addMonth: (name) =>
      updateAndSave((s) => {
        const id = 'mo-' + Date.now();
        const newMo: MonthPlan = {
          id,
          name,
          sprints: [
            { id: `ms-${Date.now()}-1`, title: 'SPRINT 1 · DAYS 1–10', bg: '#f0fdf4', items: [] },
            { id: `ms-${Date.now()}-2`, title: 'SPRINT 2 · DAYS 11–20', bg: '#fef9c3', items: [] },
            { id: `ms-${Date.now()}-3`, title: 'SPRINT 3 · DAYS 21–30', bg: '#ffffff', items: [] },
          ],
        };
        return { months: [...s.months, newMo], activeMonthId: id };
      }),
    selectMonth: (monthId) => updateAndSave(() => ({ activeMonthId: monthId })),
    deleteMonth: (monthId) =>
      updateAndSave((s) => {
        if (s.months.length <= 1) return {};
        const rest = s.months.filter((m) => m.id !== monthId);
        return { months: rest, activeMonthId: rest[0].id };
      }),
    addMonthSprint: (title, bg = '#fef9c3') =>
      updateAndSave((s) => ({
        months: s.months.map((m) => (m.id === s.activeMonthId ? { ...m, sprints: [...m.sprints, { id: 'ms-' + Date.now(), title, bg, items: [] }] } : m)),
      })),
    updateMonthSprint: (sprintId, title) =>
      updateAndSave((s) => ({
        months: s.months.map((m) => (m.id === s.activeMonthId ? { ...m, sprints: m.sprints.map((sp) => (sp.id === sprintId ? { ...sp, title } : sp)) } : m)),
      })),
    deleteMonthSprint: (sprintId) =>
      updateAndSave((s) => ({
        months: s.months.map((m) => (m.id === s.activeMonthId ? { ...m, sprints: m.sprints.filter((sp) => sp.id !== sprintId) } : m)),
      })),
    addMonthItem: (sprintId, text, goalId) =>
      updateAndSave((s) => ({
        months: s.months.map((m) =>
          m.id === s.activeMonthId
            ? { ...m, sprints: m.sprints.map((sp) => (sp.id === sprintId ? { ...sp, items: [...sp.items, { id: 'mi-' + Date.now(), text, done: false, goalId }] } : sp)) }
            : m
        ),
      })),
    toggleMonthItem: (sprintId, itemId) =>
      updateAndSave((s) => ({
        months: s.months.map((m) =>
          m.id === s.activeMonthId
            ? { ...m, sprints: m.sprints.map((sp) => (sp.id === sprintId ? { ...sp, items: sp.items.map((it) => (it.id === itemId ? { ...it, done: !it.done } : it)) } : sp)) }
            : m
        ),
      })),
    deleteMonthItem: (sprintId, itemId) =>
      updateAndSave((s) => ({
        months: s.months.map((m) =>
          m.id === s.activeMonthId
            ? { ...m, sprints: m.sprints.map((sp) => (sp.id === sprintId ? { ...sp, items: sp.items.filter((it) => it.id !== itemId) } : sp)) }
            : m
        ),
      })),

    addCalendarEvent: (day, text, cat) =>
      updateAndSave((s) => ({ calendarEvents: { ...s.calendarEvents, [day]: [...(s.calendarEvents[day] || []), { id: 'ce-' + Date.now(), text, cat }] } })),
    deleteCalendarEvent: (day, eventId) =>
      updateAndSave((s) => ({ calendarEvents: { ...s.calendarEvents, [day]: (s.calendarEvents[day] || []).filter((e) => e.id !== eventId) } })),

    addCourse: (name, start, end, img, goalId) =>
      updateAndSave((s) => ({ courses: [{ id: 'c-' + Date.now(), name, start, end, img: img || './assets/pet_3d.jpg', goalId, modules: [] }, ...s.courses] })),
    updateCourse: (courseId, patch) =>
      updateAndSave((s) => ({ courses: s.courses.map((c) => (c.id === courseId ? { ...c, ...patch } : c)) })),
    deleteCourse: (courseId) =>
      updateAndSave((s) => ({ courses: s.courses.filter((c) => c.id !== courseId) })),
    addCourseModule: (courseId, title, deadline) =>
      updateAndSave((s) => ({ courses: s.courses.map((c) => (c.id === courseId ? { ...c, modules: [...c.modules, { id: 'cm-' + Date.now(), title, deadline, done: false }] } : c)) })),
    toggleCourseModule: (courseId, modId) =>
      updateAndSave((s) => {
        let earned = false;
        const courses = s.courses.map((c) =>
          c.id === courseId
            ? { ...c, modules: c.modules.map((m) => (m.id === modId ? (() => { if (!m.done) earned = true; return { ...m, done: !m.done }; })() : m)) }
            : c
        );
        return { courses, ...(earned ? { ...award(s, 25, 40), todayMins: s.todayMins + 30, totalMins: s.totalMins + 30, weekMins: s.weekMins + 30 } : {}) };
      }),
    deleteCourseModule: (courseId, modId) =>
      updateAndSave((s) => ({ courses: s.courses.map((c) => (c.id === courseId ? { ...c, modules: c.modules.filter((m) => m.id !== modId) } : c)) })),

    addHabit: (name, goalId) =>
      updateAndSave((s) => ({ habitList: [...s.habitList, { id: 'h-' + Date.now(), name, goalId, days: Array(30).fill(0) }] })),
    deleteHabit: (habitId) =>
      updateAndSave((s) => ({ habitList: s.habitList.filter((h) => h.id !== habitId) })),
    cycleHabitDay: (habitId, dayIdx) =>
      updateAndSave((s) => {
        let deltaC = 0; let deltaX = 0;
        const habitList = s.habitList.map((h) => {
          if (h.id !== habitId) return h;
          const nextVal = (h.days[dayIdx] + 1) % 3;
          if (nextVal === 1) { deltaC = 15; deltaX = 20; }
          if (nextVal === 2) { deltaC = -20; }
          return { ...h, days: h.days.map((v, i) => (i === dayIdx ? nextVal : v)) };
        });
        return { habitList, ...(deltaC || deltaX ? award(s, deltaC, deltaX) : {}) };
      }),

    addLeaveNote: (where, next) =>
      updateAndSave((s) => ({ leaveNotes: [{ id: 'ln-' + Date.now(), where, next, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }, ...s.leaveNotes] })),
    deleteLeaveNote: (id) =>
      updateAndSave((s) => ({ leaveNotes: s.leaveNotes.filter((n) => n.id !== id) })),

    addGoal: (text, status) =>
      updateAndSave((s) => ({ goals: [{ id: 'g-' + Date.now(), text, status }, ...s.goals] })),
    updateGoal: (id, text) =>
      updateAndSave((s) => ({ goals: s.goals.map((g) => (g.id === id ? { ...g, text } : g)) })),
    deleteGoal: (id) =>
      updateAndSave((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),
    toggleGoalStatus: (id) =>
      updateAndSave((s) => ({ goals: s.goals.map((g) => (g.id === id ? { ...g, status: g.status === 'active' ? 'someday' : 'active' } : g)) })),
  };
});
