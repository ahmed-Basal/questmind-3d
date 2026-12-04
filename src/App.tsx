import React, { useEffect, useState } from 'react';
import { computeGoalProgress, getRankName, useQuestStore } from './store/useQuestStore';

type TabId = 'today' | 'leave' | 'week' | 'month' | 'calendar' | 'courses' | 'habits' | 'goals' | 'profile';

export default function App() {
  const store = useQuestStore();
  const [tab, setTab] = useState<TabId>('today');
  const [toast, setToast] = useState<string | null>(null);

  // Inline Edit state: { key: string, value: string, extra?: string }
  const [editing, setEditing] = useState<{ key: string; value: string; extra?: string } | null>(null);

  // Today Blocks state
  const [blkName, setBlkName] = useState('');
  const [blkFrom, setBlkFrom] = useState('10:00');
  const [blkTo, setBlkTo] = useState('12:00');
  const [blkCourse, setBlkCourse] = useState('');
  const [blkGoal, setBlkGoal] = useState('');
  const [taskInputs, setTaskInputs] = useState<Record<string, string>>({});
  const [taskGoalSelect, setTaskGoalSelect] = useState<Record<string, string>>({});
  const [microInputs, setMicroInputs] = useState<Record<string, string>>({});
  const [activeTimerBlk, setActiveTimerBlk] = useState<string | null>(null);
  const [timerSec, setTimerSec] = useState(0);

  // Week / Month / Habit state
  const [newWeekPartTitle, setNewWeekPartTitle] = useState('');
  const [weekInputs, setWeekInputs] = useState<Record<string, string>>({});
  const [weekGoalSelect, setWeekGoalSelect] = useState<Record<string, string>>({});
  const [newMonthName, setNewMonthName] = useState('');
  const [newMonthSprintTitle, setNewMonthSprintTitle] = useState('');
  const [monthInputs, setMonthInputs] = useState<Record<string, string>>({});
  const [monthGoalSelect, setMonthGoalSelect] = useState<Record<string, string>>({});
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitGoal, setNewHabitGoal] = useState('');

  // Calendar state
  const [selectedDay, setSelectedDay] = useState(4);
  const [calText, setCalText] = useState('');
  const [calCat, setCalCat] = useState<'study' | 'block' | 'boss'>('study');

  // Courses state
  const [cName, setCName] = useState('');
  const [cStart, setCStart] = useState('2026-12-04');
  const [cEnd, setCEnd] = useState('2026-12-24');
  const [cGoal, setCGoal] = useState('');
  const [modTitle, setModTitle] = useState<Record<string, string>>({});
  const [modDeadline, setModDeadline] = useState<Record<string, string>>({});

  // Leave & Goals state
  const [leaveWhere, setLeaveWhere] = useState('');
  const [leaveNext, setLeaveNext] = useState('');
  const [goalText, setGoalText] = useState('');
  const [goalType, setGoalType] = useState<'active' | 'someday'>('active');

  useEffect(() => {
    if (!activeTimerBlk) return;
    const id = setInterval(() => setTimerSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [activeTimerBlk]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const fmtSec = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const handleToggleBlockTimer = (blockId: string) => {
    if (activeTimerBlk === blockId) {
      const mins = Math.max(1, Math.round(timerSec / 60));
      store.logBlockTime(blockId, mins);
      setActiveTimerBlk(null);
      setTimerSec(0);
      notify(`Logged ${mins}m to Profile!`);
    } else {
      setActiveTimerBlk(blockId);
      setTimerSec(0);
    }
  };

  const navBtn = (id: TabId, label: string, testId: string) => (
    <button
      key={id}
      data-testid={testId}
      onClick={() => setTab(id)}
      className={`nav-btn w-full px-3 py-1.5 text-left flex items-center justify-between whitespace-nowrap ${
        tab === id ? 'active' : ''
      }`}
    >
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-3 sm:p-5">
      <div className="win-3d w-full max-w-7xl overflow-hidden flex flex-col md:flex-row" style={{ minHeight: '740px' }}>
        {/* SIDEBAR */}
        <aside className="w-full md:w-64 bg-[#d9f99d] border-b-[3px] md:border-b-0 md:border-r-[3px] border-[#0f172a] p-4 flex flex-col justify-between gap-4 shrink-0">
          <div className="space-y-4">
            <div className="card-3d p-3 bg-white flex items-center gap-3 cursor-pointer" onClick={() => setTab('profile')}>
              <img src="./assets/pet_3d.jpg" alt="3D Pet" className="w-12 h-12 rounded-xl border-2 border-[#0f172a] object-cover float-3d shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-black">Ahmed</span>
                  <span data-testid="hud-level" className="text-[10px] font-black px-1.5 py-0.5 rounded bg-[#0f172a] text-[#bef264]">
                    LVL {store.level}
                  </span>
                </div>
                <div className="h-2 bg-slate-200 border border-[#0f172a] rounded-full overflow-hidden mt-1">
                  <div className="h-full bg-[#22c55e] transition-all duration-300" style={{ width: `${(store.xp / 500) * 100}%` }} />
                </div>
                <div className="flex justify-between text-[11px] font-black mt-1 tabular-nums">
                  <span data-testid="hud-xp">{store.xp}/500</span>
                  <span data-testid="hud-coins" className="text-amber-600">{store.coins} C</span>
                </div>
              </div>
            </div>

            <nav className="flex md:flex-col gap-3 overflow-x-auto text-xs font-black">
              <div className="space-y-1">
                <div className="px-2 text-[10px] font-black text-emerald-900/60 tracking-widest uppercase">DO</div>
                {navBtn('today', 'Today Blocks & Timer', 'nav-today')}
                {navBtn('leave', 'Before I Leave', 'nav-leave')}
              </div>
              <div className="space-y-1">
                <div className="px-2 text-[10px] font-black text-emerald-900/60 tracking-widest uppercase">PLAN</div>
                {navBtn('week', 'Week (3+3+1)', 'nav-week')}
                {navBtn('month', 'Month (10+10+10)', 'nav-month')}
                {navBtn('calendar', 'Calendar', 'nav-calendar')}
              </div>
              <div className="space-y-1">
                <div className="px-2 text-[10px] font-black text-emerald-900/60 tracking-widest uppercase">GROW</div>
                {navBtn('courses', 'Courses Pro', 'nav-courses')}
                {navBtn('habits', 'Habits Heatmap', 'nav-habits')}
                {navBtn('goals', 'Goals & Someday', 'nav-goals')}
              </div>
              <div className="space-y-1">
                <div className="px-2 text-[10px] font-black text-emerald-900/60 tracking-widest uppercase">ME</div>
                {navBtn('profile', 'Profile & Hours', 'nav-profile')}
              </div>
            </nav>
          </div>

          <div className="card-3d p-3 bg-white space-y-1 text-[11px] font-black">
            <div className="text-emerald-700 uppercase">Profile Timer Hours</div>
            <div className="text-lg font-black font-mono tabular-nums">{(store.totalMins / 60).toFixed(1)} hrs</div>
          </div>
        </aside>

        {/* MAIN WORKSPACE */}
        <main className="flex-1 p-5 sm:p-7 overflow-y-auto bg-[#f8fff9] relative">
          {/* 1. TODAY BLOCKS & TIMER */}
          {tab === 'today' && (
            <section className="space-y-5">
              <div>
                <h1 className="text-2xl font-black">Today's Blocks &amp; Live Block Timer</h1>
                <p className="text-xs font-bold text-slate-600">Full CRUD on Blocks, Tasks &amp; Micro-Steps — link blocks to Goals!</p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!blkName.trim()) return;
                  store.addBlock(blkName.trim(), blkFrom, blkTo, blkCourse || undefined, blkGoal || undefined);
                  setBlkName('');
                  notify('Block built!');
                }}
                className="card-3d p-3.5 bg-[#fef9c3] grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
              >
                <input
                  data-testid="input-block-name"
                  value={blkName}
                  onChange={(e) => setBlkName(e.target.value)}
                  required
                  placeholder="Block name (e.g. React Study)..."
                  className="sm:col-span-3 px-3 py-2 rounded-xl border-2 border-[#0f172a] text-xs font-bold"
                />
                <input data-testid="input-block-from" type="time" value={blkFrom} onChange={(e) => setBlkFrom(e.target.value)} className="sm:col-span-2 px-2 py-1.5 rounded-xl border-2 border-[#0f172a] text-xs font-bold" />
                <input data-testid="input-block-to" type="time" value={blkTo} onChange={(e) => setBlkTo(e.target.value)} className="sm:col-span-2 px-2 py-1.5 rounded-xl border-2 border-[#0f172a] text-xs font-bold" />
                <select value={blkCourse} onChange={(e) => setBlkCourse(e.target.value)} className="sm:col-span-2 px-2 py-2 rounded-xl border-2 border-[#0f172a] text-xs font-bold">
                  <option value="">No Course</option>
                  {store.courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select data-testid="select-block-goal" value={blkGoal} onChange={(e) => setBlkGoal(e.target.value)} className="sm:col-span-1 px-1.5 py-2 rounded-xl border-2 border-[#0f172a] text-xs font-bold">
                  <option value="">Goal</option>
                  {store.goals.map((g) => <option key={g.id} value={g.id}>{g.text.slice(0, 14)}</option>)}
                </select>
                <button data-testid="btn-add-block" type="submit" className="sm:col-span-2 btn-3d bg-[#a3e635] px-3 py-2 text-xs font-black">
                  + Build Block
                </button>
              </form>

              <div className="space-y-4">
                {store.blocks.map((b) => {
                  const isRunning = activeTimerBlk === b.id;
                  const isEdBlk = editing?.key === `blk-${b.id}`;
                  const linkedGoal = store.goals.find((g) => g.id === b.goalId);

                  return (
                    <div key={b.id} data-testid={`block-card-${b.id}`} className="card-3d p-4 space-y-3 bg-white">
                      <div className="flex flex-wrap justify-between items-center gap-2 pb-2.5 border-b-2 border-slate-100">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-lg bg-[#d9f99d] border-2 border-[#0f172a] text-xs font-black font-mono">
                            {b.from} → {b.to}
                          </span>
                          {isEdBlk ? (
                            <span className="flex items-center gap-1.5">
                              <input
                                data-testid={`edit-input-blk-${b.id}`}
                                value={editing.value}
                                onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                                className="px-2 py-1 rounded-lg border-2 border-[#0f172a] text-xs font-bold"
                              />
                              <button
                                data-testid={`save-blk-${b.id}`}
                                onClick={() => { store.updateBlock(b.id, { name: editing.value }); setEditing(null); }}
                                className="px-2 py-1 rounded-lg bg-[#a3e635] border border-[#0f172a] text-[11px] font-black"
                              >Save</button>
                            </span>
                          ) : (
                            <h2 className="text-base font-black">{b.name}</h2>
                          )}
                          {linkedGoal && (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-sky-100 border border-[#0f172a]">
                              Goal: {linkedGoal.text.slice(0, 18)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-sm font-black px-2.5 py-1 rounded-lg bg-slate-100 border border-[#0f172a] tabular-nums">
                            {isRunning ? fmtSec(timerSec) : '00:00'}
                          </span>
                          <button
                            data-testid={`btn-timer-${b.id}`}
                            onClick={() => handleToggleBlockTimer(b.id)}
                            className={`btn-3d px-3 py-1 text-xs font-black ${isRunning ? 'bg-[#fb7185] text-white' : 'bg-[#a3e635]'}`}
                          >
                            {isRunning ? 'Stop & Log' : 'Start Block'}
                          </button>
                          <button data-testid={`edit-blk-${b.id}`} onClick={() => setEditing({ key: `blk-${b.id}`, value: b.name })} className="px-2 py-1 rounded-lg bg-white border border-[#0f172a] text-[11px] font-black">✎</button>
                          <button data-testid={`del-blk-${b.id}`} onClick={() => store.deleteBlock(b.id)} className="px-2 py-1 rounded-lg bg-[#fecdd3] border border-[#0f172a] text-[11px] font-black">×</button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {b.tasks.map((t) => {
                          const isEdTask = editing?.key === `task-${t.id}`;
                          return (
                            <div key={t.id} className="p-3 rounded-xl bg-[#f8fafc] border-2 border-[#0f172a] space-y-2">
                              <div className="flex justify-between items-center gap-2">
                                {isEdTask ? (
                                  <span className="flex items-center gap-1.5 flex-1">
                                    <input
                                      data-testid={`edit-input-task-${t.id}`}
                                      value={editing.value}
                                      onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                                      className="flex-1 px-2 py-1 rounded-lg border border-[#0f172a] text-xs font-bold"
                                    />
                                    <button data-testid={`save-task-${t.id}`} onClick={() => { store.updateTask(b.id, t.id, editing.value); setEditing(null); }} className="px-2 py-1 rounded bg-[#a3e635] border border-[#0f172a] text-[10px] font-black">Save</button>
                                  </span>
                                ) : (
                                  <span className="text-sm font-black flex items-center gap-2">
                                    <span>{t.title}</span>
                                    {t.goalId && (
                                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-sky-100 border border-[#0f172a]">
                                        {store.goals.find((g) => g.id === t.goalId)?.text.slice(0, 14) || 'Goal'}
                                      </span>
                                    )}
                                  </span>
                                )}
                                <div className="flex items-center gap-1">
                                  <button data-testid={`btn-ai-micro-${t.id}`} onClick={() => { store.generateAiMicroSteps(b.id, t.id); notify('AI added 3 Micro To-Dos!'); }} className="btn-3d bg-[#fde047] px-2.5 py-1 text-[11px] font-black">AI Micro To-Do</button>
                                  <button data-testid={`edit-task-${t.id}`} onClick={() => setEditing({ key: `task-${t.id}`, value: t.title })} className="px-1.5 py-1 rounded bg-white border border-[#0f172a] text-[10px] font-black">✎</button>
                                  <button data-testid={`del-task-${t.id}`} onClick={() => store.deleteTask(b.id, t.id)} className="px-1.5 py-1 rounded bg-[#fecdd3] border border-[#0f172a] text-[10px] font-black">×</button>
                                </div>
                              </div>
                              <div className="space-y-1 pl-1">
                                {t.micro.map((m) => (
                                  <div key={m.id} className="flex items-center justify-between gap-2">
                                    <label className={`flex items-center gap-2 text-xs font-bold cursor-pointer ${m.done ? 'line-through text-slate-400' : ''}`}>
                                      <input
                                        type="checkbox"
                                        checked={m.done}
                                        onChange={() => { store.toggleMicroStep(b.id, t.id, m.id); if (!m.done) notify('+15 Coins!'); }}
                                        className="w-4 h-4 accent-[#0f172a]"
                                      />
                                      <span>{m.text}</span>
                                    </label>
                                    <button data-testid={`del-micro-${m.id}`} onClick={() => store.deleteMicroStep(b.id, t.id, m.id)} className="text-[11px] font-black text-rose-600 px-1">×</button>
                                  </div>
                                ))}
                              </div>
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  const val = (microInputs[t.id] || '').trim();
                                  if (!val) return;
                                  store.addManualMicroStep(b.id, t.id, val);
                                  setMicroInputs((p) => ({ ...p, [t.id]: '' }));
                                }}
                                className="flex gap-1.5 pt-1"
                              >
                                <input value={microInputs[t.id] || ''} onChange={(e) => setMicroInputs((p) => ({ ...p, [t.id]: e.target.value }))} placeholder="+ Add micro-step..." className="flex-1 px-2.5 py-1 rounded-lg border border-[#0f172a] text-[11px] font-bold" />
                                <button type="submit" className="px-2.5 py-1 rounded-lg bg-white border border-[#0f172a] text-[11px] font-black">+ Step</button>
                              </form>
                            </div>
                          );
                        })}
                      </div>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const val = (taskInputs[b.id] || '').trim();
                          if (!val) return;
                          store.addTaskToBlock(b.id, val, taskGoalSelect[b.id] || undefined);
                          setTaskInputs((p) => ({ ...p, [b.id]: '' }));
                        }}
                        className="flex flex-wrap gap-2"
                      >
                        <input data-testid={`input-task-${b.id}`} value={taskInputs[b.id] || ''} onChange={(e) => setTaskInputs((p) => ({ ...p, [b.id]: e.target.value }))} placeholder="+ Add a study task to this block..." className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border-2 border-[#0f172a] text-xs font-bold" />
                        <select data-testid={`select-task-goal-${b.id}`} value={taskGoalSelect[b.id] || ''} onChange={(e) => setTaskGoalSelect((p) => ({ ...p, [b.id]: e.target.value }))} className="px-2 py-2 rounded-xl border-2 border-[#0f172a] text-xs font-bold">
                          <option value="">Link Goal</option>
                          {store.goals.map((g) => <option key={g.id} value={g.id}>{g.text.slice(0, 16)}</option>)}
                        </select>
                        <button data-testid={`btn-add-task-${b.id}`} type="submit" className="btn-3d bg-[#bef264] px-4 py-2 text-xs font-black">Add Task</button>
                      </form>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 2. BEFORE I LEAVE */}
          {tab === 'leave' && (
            <section className="space-y-5">
              <h1 className="text-2xl font-black">Before I Leave (Context Saver)</h1>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!leaveWhere.trim() || !leaveNext.trim()) return;
                  store.addLeaveNote(leaveWhere.trim(), leaveNext.trim());
                  setLeaveWhere('');
                  setLeaveNext('');
                  notify('Context saved!');
                }}
                className="card-3d p-5 bg-[#fef9c3] space-y-3"
              >
                <input data-testid="input-leave-where" value={leaveWhere} onChange={(e) => setLeaveWhere(e.target.value)} required placeholder="1. Where was I right now?" className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0f172a] text-sm font-bold" />
                <input data-testid="input-leave-next" value={leaveNext} onChange={(e) => setLeaveNext(e.target.value)} required placeholder="2. Exact first thing to do when I return..." className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0f172a] text-sm font-bold" />
                <button data-testid="btn-save-leave" type="submit" className="btn-3d bg-[#a3e635] px-5 py-2.5 text-xs font-black">Save Context Before Standing Up</button>
              </form>
              <div className="space-y-3">
                {store.leaveNotes.map((n) => (
                  <div key={n.id} className="card-3d p-4 bg-white space-y-2">
                    <div className="flex justify-between text-[11px] font-black text-slate-500">
                      <span>SAVED · {n.time}</span>
                      <button onClick={() => store.deleteLeaveNote(n.id)} className="text-rose-600">Clear</button>
                    </div>
                    <div className="text-sm font-black">Stopped at: <span className="font-bold text-slate-700">{n.where}</span></div>
                    <div className="p-2.5 rounded-xl bg-[#d9f99d] border-2 border-[#0f172a] text-xs font-black">Next: {n.next}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 3. WEEK (3+3+1) FULL CRUD */}
          {tab === 'week' && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-2xl font-black">Weekly Sprints (3 + 3 + 1)</h1>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newWeekPartTitle.trim()) return;
                    store.addWeekPart(newWeekPartTitle.trim());
                    setNewWeekPartTitle('');
                  }}
                  className="flex gap-2"
                >
                  <input data-testid="input-new-week-part" value={newWeekPartTitle} onChange={(e) => setNewWeekPartTitle(e.target.value)} placeholder="+ New Week Part..." className="px-3 py-1.5 rounded-xl border-2 border-[#0f172a] text-xs font-bold" />
                  <button data-testid="btn-add-week-part" type="submit" className="btn-3d bg-[#a3e635] px-3 py-1.5 text-xs font-black">+ Part</button>
                </form>
              </div>
              <div className="space-y-4">
                {store.weekParts.map((p) => {
                  const pct = p.items.length ? Math.round((p.items.filter((x) => x.done).length / p.items.length) * 100) : 0;
                  const isEdPart = editing?.key === `wp-${p.id}`;
                  return (
                    <div key={p.id} data-testid={`week-part-${p.id}`} className="card-3d p-4 space-y-3" style={{ background: p.bg }}>
                      <div className="flex justify-between items-center gap-2">
                        {isEdPart ? (
                          <span className="flex items-center gap-1.5 flex-1">
                            <input data-testid={`edit-input-wp-${p.id}`} value={editing.value} onChange={(e) => setEditing({ ...editing, value: e.target.value })} className="flex-1 px-2 py-1 rounded-lg border border-[#0f172a] text-xs font-bold" />
                            <button data-testid={`save-wp-${p.id}`} onClick={() => { store.updateWeekPart(p.id, editing.value); setEditing(null); }} className="px-2 py-1 rounded bg-[#a3e635] border border-[#0f172a] text-[10px] font-black">Save</button>
                          </span>
                        ) : (
                          <h2 className="text-sm font-black">{p.title}</h2>
                        )}
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-black px-2 py-0.5 bg-white border border-[#0f172a] rounded">{pct}%</span>
                          <button data-testid={`edit-wp-${p.id}`} onClick={() => setEditing({ key: `wp-${p.id}`, value: p.title })} className="px-1.5 py-0.5 rounded bg-white border border-[#0f172a] text-[10px] font-black">✎</button>
                          <button data-testid={`del-wp-${p.id}`} onClick={() => store.deleteWeekPart(p.id)} className="px-1.5 py-0.5 rounded bg-[#fecdd3] border border-[#0f172a] text-[10px] font-black">×</button>
                        </div>
                      </div>
                      <div className="h-2.5 bg-white border-2 border-[#0f172a] rounded-full overflow-hidden">
                        <div className="h-full bg-[#22c55e] striped-bar" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="space-y-1.5">
                        {p.items.map((it) => (
                          <div key={it.id} className="flex items-center justify-between bg-white/85 px-3 py-1.5 rounded-xl border border-[#0f172a]/20">
                            <label className={`flex items-center gap-2 text-xs font-bold cursor-pointer ${it.done ? 'line-through opacity-50' : ''}`}>
                              <input type="checkbox" checked={it.done} onChange={() => store.toggleWeekItem(p.id, it.id)} className="w-4 h-4 accent-[#0f172a]" />
                              <span>{it.text}</span>
                            </label>
                            <button onClick={() => store.deleteWeekItem(p.id, it.id)} className="text-xs font-black text-rose-600 px-1.5">×</button>
                          </div>
                        ))}
                      </div>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const val = (weekInputs[p.id] || '').trim();
                          if (!val) return;
                          store.addWeekItem(p.id, val, weekGoalSelect[p.id] || undefined);
                          setWeekInputs((prev) => ({ ...prev, [p.id]: '' }));
                        }}
                        className="flex flex-wrap gap-2"
                      >
                        <input data-testid={`input-week-${p.id}`} value={weekInputs[p.id] || ''} onChange={(e) => setWeekInputs((prev) => ({ ...prev, [p.id]: e.target.value }))} placeholder="+ Add goal to this part..." className="flex-1 px-3 py-1.5 rounded-xl border-2 border-[#0f172a] text-xs font-bold" />
                        <select data-testid={`select-week-goal-${p.id}`} value={weekGoalSelect[p.id] || ''} onChange={(e) => setWeekGoalSelect((prev) => ({ ...prev, [p.id]: e.target.value }))} className="px-2 py-1.5 rounded-xl border-2 border-[#0f172a] text-xs font-bold">
                          <option value="">Link Goal</option>
                          {store.goals.map((g) => <option key={g.id} value={g.id}>{g.text.slice(0, 18)}</option>)}
                        </select>
                        <button data-testid={`btn-add-week-${p.id}`} type="submit" className="btn-3d bg-white px-3.5 py-1.5 text-xs font-black">+ Add</button>
                      </form>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 4. MULTI-MONTH (10+10+10) FULL CRUD */}
          {tab === 'month' && (() => {
            const activeMonth = store.months.find((m) => m.id === store.activeMonthId) || store.months[0];
            return (
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h1 className="text-2xl font-black">Monthly Sprints (10 + 10 + 10)</h1>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newMonthName.trim()) return;
                      store.addMonth(newMonthName.trim());
                      setNewMonthName('');
                      notify('New Month added!');
                    }}
                    className="flex gap-2"
                  >
                    <input data-testid="input-new-month" value={newMonthName} onChange={(e) => setNewMonthName(e.target.value)} placeholder="+ New Month (e.g. Jan 2027)..." className="px-3 py-1.5 rounded-xl border-2 border-[#0f172a] text-xs font-bold" />
                    <button data-testid="btn-add-month" type="submit" className="btn-3d bg-[#fde047] px-3 py-1.5 text-xs font-black">+ Month</button>
                  </form>
                </div>

                {/* Month Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {store.months.map((m) => (
                      <div key={m.id} className="flex items-center gap-1">
                        <button
                          data-testid={`month-tab-${m.id}`}
                          onClick={() => store.selectMonth(m.id)}
                          className={`px-3 py-1.5 rounded-xl border-2 border-[#0f172a] text-xs font-black ${
                            m.id === activeMonth.id ? 'bg-[#0f172a] text-[#bef264]' : 'bg-white'
                          }`}
                        >
                          {m.name}
                        </button>
                        {store.months.length > 1 && (
                          <button data-testid={`del-month-${m.id}`} onClick={() => store.deleteMonth(m.id)} className="px-1.5 py-1 rounded bg-[#fecdd3] border border-[#0f172a] text-[10px] font-black">×</button>
                        )}
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newMonthSprintTitle.trim()) return;
                      store.addMonthSprint(newMonthSprintTitle.trim());
                      setNewMonthSprintTitle('');
                    }}
                    className="flex gap-2"
                  >
                    <input data-testid="input-new-month-sprint" value={newMonthSprintTitle} onChange={(e) => setNewMonthSprintTitle(e.target.value)} placeholder="+ New Sprint..." className="px-3 py-1.5 rounded-xl border-2 border-[#0f172a] text-xs font-bold" />
                    <button data-testid="btn-add-month-sprint" type="submit" className="btn-3d bg-[#a3e635] px-3 py-1.5 text-xs font-black">+ Sprint</button>
                  </form>
                </div>

                <div className="space-y-4">
                  {activeMonth.sprints.map((s) => {
                  const pct = s.items.length ? Math.round((s.items.filter((x) => x.done).length / s.items.length) * 100) : 0;
                  const isEdSprint = editing?.key === `ms-${s.id}`;
                  return (
                    <div key={s.id} data-testid={`month-sprint-${s.id}`} className="card-3d p-4 space-y-3" style={{ background: s.bg }}>
                      <div className="flex justify-between items-center gap-2">
                        {isEdSprint ? (
                          <span className="flex items-center gap-1.5 flex-1">
                            <input data-testid={`edit-input-ms-${s.id}`} value={editing.value} onChange={(e) => setEditing({ ...editing, value: e.target.value })} className="flex-1 px-2 py-1 rounded-lg border border-[#0f172a] text-xs font-bold" />
                            <button data-testid={`save-ms-${s.id}`} onClick={() => { store.updateMonthSprint(s.id, editing.value); setEditing(null); }} className="px-2 py-1 rounded bg-[#a3e635] border border-[#0f172a] text-[10px] font-black">Save</button>
                          </span>
                        ) : (
                          <h2 className="text-sm font-black">{s.title}</h2>
                        )}
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-black px-2 py-0.5 bg-white border border-[#0f172a] rounded">{pct}%</span>
                          <button data-testid={`edit-ms-${s.id}`} onClick={() => setEditing({ key: `ms-${s.id}`, value: s.title })} className="px-1.5 py-0.5 rounded bg-white border border-[#0f172a] text-[10px] font-black">✎</button>
                          <button data-testid={`del-ms-${s.id}`} onClick={() => store.deleteMonthSprint(s.id)} className="px-1.5 py-0.5 rounded bg-[#fecdd3] border border-[#0f172a] text-[10px] font-black">×</button>
                        </div>
                      </div>
                      <div className="h-2.5 bg-white border-2 border-[#0f172a] rounded-full overflow-hidden">
                        <div className="h-full bg-[#38bdf8] striped-bar" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="space-y-1.5">
                        {s.items.map((it) => (
                          <div key={it.id} className="flex items-center justify-between bg-white/85 px-3 py-1.5 rounded-xl border border-[#0f172a]/20">
                            <label className={`flex items-center gap-2 text-xs font-bold cursor-pointer ${it.done ? 'line-through opacity-50' : ''}`}>
                              <input type="checkbox" checked={it.done} onChange={() => store.toggleMonthItem(s.id, it.id)} className="w-4 h-4 accent-[#0f172a]" />
                              <span>{it.text}</span>
                            </label>
                            <button onClick={() => store.deleteMonthItem(s.id, it.id)} className="text-xs font-black text-rose-600 px-1.5">×</button>
                          </div>
                        ))}
                      </div>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const val = (monthInputs[s.id] || '').trim();
                          if (!val) return;
                          store.addMonthItem(s.id, val, monthGoalSelect[s.id] || undefined);
                          setMonthInputs((prev) => ({ ...prev, [s.id]: '' }));
                        }}
                        className="flex flex-wrap gap-2"
                      >
                        <input data-testid={`input-month-${s.id}`} value={monthInputs[s.id] || ''} onChange={(e) => setMonthInputs((prev) => ({ ...prev, [s.id]: e.target.value }))} placeholder="+ Add 10-day sprint goal..." className="flex-1 px-3 py-1.5 rounded-xl border-2 border-[#0f172a] text-xs font-bold" />
                        <select value={monthGoalSelect[s.id] || ''} onChange={(e) => setMonthGoalSelect((prev) => ({ ...prev, [s.id]: e.target.value }))} className="px-2 py-1.5 rounded-xl border-2 border-[#0f172a] text-xs font-bold">
                          <option value="">Link Goal</option>
                          {store.goals.map((g) => <option key={g.id} value={g.id}>{g.text.slice(0, 18)}</option>)}
                        </select>
                        <button data-testid={`btn-add-month-${s.id}`} type="submit" className="btn-3d bg-white px-3.5 py-1.5 text-xs font-black">+ Add</button>
                      </form>
                    </div>
                  );
                })}
              </div>
            </section>
            );
          })()}

          {/* 5. CALENDAR */}
          {tab === 'calendar' && (
            <section className="space-y-5">
              <h1 className="text-2xl font-black">December 2026 Calendar</h1>
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div className="xl:col-span-8 card-3d overflow-hidden bg-white">
                  <div className="grid grid-cols-7 bg-[#0f172a] text-[#bef264] text-center text-[11px] font-black py-2.5 tracking-wider">
                    <div>SAT</div><div>SUN</div><div>MON</div><div>TUE</div><div>WED</div><div>THU</div><div>FRI</div>
                  </div>
                  <div className="grid grid-cols-7 bg-slate-200 gap-[1.5px]">
                    {Array.from({ length: 30 }, (_, idx) => idx + 1).map((d) => {
                      const list = store.calendarEvents[d] || [];
                      const isSel = d === selectedDay;
                      const sprintBorder = d <= 10 ? 'border-t-4 border-t-[#84cc16]' : d <= 20 ? 'border-t-4 border-t-[#eab308]' : 'border-t-4 border-t-[#38bdf8]';
                      return (
                        <button
                          key={d}
                          data-testid={`cal-day-${d}`}
                          onClick={() => setSelectedDay(d)}
                          className={`min-h-[78px] p-2 ${sprintBorder} flex flex-col justify-between text-left transition ${
                            isSel ? 'bg-[#f0fdf4] ring-2 ring-inset ring-[#0f172a]' : 'bg-white hover:bg-slate-50'
                          }`}
                        >
                          <span className={`text-xs font-black ${d === 4 ? 'px-1.5 py-0.5 rounded bg-[#0f172a] text-[#bef264]' : ''}`}>{d}</span>
                          {list[0] && (
                            <div className="text-[10px] font-extrabold px-1.5 py-0.5 rounded truncate w-full bg-[#fef9c3] border border-[#0f172a]/20">
                              {list[0].text}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="xl:col-span-4 card-3d p-5 bg-white flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <h2 data-testid="cal-selected-title" className="text-xl font-black border-b-2 border-slate-100 pb-2">Dec {selectedDay}, 2026</h2>
                    <div className="space-y-2">
                      {(store.calendarEvents[selectedDay] || []).map((ev) => (
                        <div key={ev.id} className="p-2.5 rounded-xl bg-[#f8fafc] border-2 border-[#0f172a] flex justify-between items-center text-xs font-black">
                          <span>{ev.text}</span>
                          <button onClick={() => store.deleteCalendarEvent(selectedDay, ev.id)} className="text-rose-600 px-1">×</button>
                        </div>
                      ))}
                    </div>
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!calText.trim()) return;
                      store.addCalendarEvent(selectedDay, calText.trim(), calCat);
                      setCalText('');
                      notify(`Scheduled on Dec ${selectedDay}!`);
                    }}
                    className="space-y-2 pt-3 border-t-2 border-slate-100"
                  >
                    <input data-testid="input-cal-event" value={calText} onChange={(e) => setCalText(e.target.value)} required placeholder="Event title..." className="w-full px-3 py-2 rounded-xl border-2 border-[#0f172a] text-xs font-bold" />
                    <div className="flex gap-2">
                      <select value={calCat} onChange={(e) => setCalCat(e.target.value as 'study' | 'block' | 'boss')} className="flex-1 px-2 py-2 rounded-xl border-2 border-[#0f172a] text-xs font-black">
                        <option value="study">Study</option>
                        <option value="block">Block</option>
                        <option value="boss">Deadline / Boss</option>
                      </select>
                      <button data-testid="btn-add-cal-event" type="submit" className="btn-3d bg-[#a3e635] px-4 py-2 text-xs font-black">+ Add</button>
                    </div>
                  </form>
                </div>
              </div>
            </section>
          )}

          {/* 6. COURSES PRO */}
          {tab === 'courses' && (
            <section className="space-y-5">
              <h1 className="text-2xl font-black">Courses Pro (Full CRUD + Deadlines)</h1>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!cName.trim()) return;
                  store.addCourse(cName.trim(), cStart, cEnd, './assets/pet_3d.jpg', cGoal || undefined);
                  setCName('');
                  notify('Course added!');
                }}
                className="card-3d p-4 bg-[#fef9c3] grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
              >
                <div className="sm:col-span-4 space-y-1">
                  <label className="text-[11px] font-black">Course Name</label>
                  <input data-testid="input-course-name" value={cName} onChange={(e) => setCName(e.target.value)} required placeholder="e.g. Next.js Mastery" className="w-full px-3 py-2 rounded-xl border-2 border-[#0f172a] text-xs font-bold" />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[11px] font-black">Start</label>
                  <input type="date" value={cStart} onChange={(e) => setCStart(e.target.value)} className="w-full px-2 py-2 rounded-xl border-2 border-[#0f172a] text-xs font-bold" />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[11px] font-black">End</label>
                  <input type="date" value={cEnd} onChange={(e) => setCEnd(e.target.value)} className="w-full px-2 py-2 rounded-xl border-2 border-[#0f172a] text-xs font-bold" />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[11px] font-black">Link Goal</label>
                  <select value={cGoal} onChange={(e) => setCGoal(e.target.value)} className="w-full px-2 py-2 rounded-xl border-2 border-[#0f172a] text-xs font-bold">
                    <option value="">None</option>
                    {store.goals.map((g) => <option key={g.id} value={g.id}>{g.text.slice(0, 15)}</option>)}
                  </select>
                </div>
                <button data-testid="btn-add-course" type="submit" className="sm:col-span-2 btn-3d bg-[#a3e635] py-2 text-xs font-black">+ Add</button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {store.courses.map((c) => {
                  const tot = c.modules.length;
                  const dn = c.modules.filter((m) => m.done).length;
                  const pct = tot ? Math.round((dn / tot) * 100) : 0;
                  const isEdC = editing?.key === `course-${c.id}`;
                  return (
                    <div key={c.id} data-testid={`course-card-${c.id}`} className="card-3d overflow-hidden bg-white flex flex-col">
                      <div className="h-32 bg-slate-100 border-b-[2.5px] border-[#0f172a] relative">
                        <img src={c.img} alt={c.name} className="w-full h-full object-cover" />
                        <span data-testid={`course-pct-${c.id}`} className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-[#fde047] border-2 border-[#0f172a] text-xs font-black">
                          {pct}% Done
                        </span>
                        <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                          <button data-testid={`edit-course-${c.id}`} onClick={() => setEditing({ key: `course-${c.id}`, value: c.name })} className="px-2 py-1 rounded-lg bg-white border-2 border-[#0f172a] text-[10px] font-black">Edit</button>
                          <button onClick={() => store.deleteCourse(c.id)} className="px-2 py-1 rounded-lg bg-[#fecdd3] border-2 border-[#0f172a] text-[10px] font-black">Del</button>
                        </div>
                      </div>
                      <div className="p-4 space-y-3">
                        <div>
                          {isEdC ? (
                            <span className="flex gap-1.5">
                              <input value={editing.value} onChange={(e) => setEditing({ ...editing, value: e.target.value })} className="flex-1 px-2 py-1 rounded border border-[#0f172a] text-xs font-bold" />
                              <button onClick={() => { store.updateCourse(c.id, { name: editing.value }); setEditing(null); }} className="px-2 py-1 rounded bg-[#a3e635] border border-[#0f172a] text-xs font-black">Save</button>
                            </span>
                          ) : (
                            <h3 className="text-lg font-black">{c.name}</h3>
                          )}
                          <div className="text-xs font-mono text-slate-500">{c.start} → {c.end}</div>
                        </div>
                        <div className="h-4 bg-slate-100 border-2 border-[#0f172a] rounded-full overflow-hidden p-0.5">
                          <div className="h-full bg-[#22c55e] striped-bar rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="space-y-1.5">
                          {c.modules.map((m) => (
                            <div key={m.id} className="p-2 rounded-xl bg-[#f8fafc] border border-[#0f172a]/25 flex items-center justify-between gap-2">
                              <label className={`flex items-center gap-2 text-xs font-bold cursor-pointer ${m.done ? 'line-through text-slate-400' : ''}`}>
                                <input type="checkbox" checked={m.done} onChange={() => store.toggleCourseModule(c.id, m.id)} className="w-4 h-4 accent-[#0f172a]" />
                                <span>{m.title}</span>
                              </label>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-mono font-black px-1.5 py-0.5 rounded bg-[#fef9c3] border border-[#0f172a]">Due {m.deadline}</span>
                                <button onClick={() => store.deleteCourseModule(c.id, m.id)} className="text-xs font-black text-rose-600">×</button>
                              </div>
                            </div>
                          ))}
                        </div>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const t = (modTitle[c.id] || '').trim();
                            if (!t) return;
                            store.addCourseModule(c.id, t, modDeadline[c.id] || c.end);
                            setModTitle((p) => ({ ...p, [c.id]: '' }));
                          }}
                          className="flex gap-1.5 pt-2 border-t border-slate-100"
                        >
                          <input data-testid={`input-mod-${c.id}`} value={modTitle[c.id] || ''} onChange={(e) => setModTitle((p) => ({ ...p, [c.id]: e.target.value }))} placeholder="+ New module..." className="flex-1 px-2.5 py-1.5 rounded-xl border-2 border-[#0f172a] text-xs font-bold" />
                          <input type="date" value={modDeadline[c.id] || c.end} onChange={(e) => setModDeadline((p) => ({ ...p, [c.id]: e.target.value }))} className="w-32 px-2 py-1.5 rounded-xl border-2 border-[#0f172a] text-[11px] font-bold" />
                          <button data-testid={`btn-add-mod-${c.id}`} type="submit" className="btn-3d bg-[#bef264] px-3 py-1.5 text-xs font-black">+ Part</button>
                        </form>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 7. MULTI-HABITS HEATMAP */}
          {tab === 'habits' && (
            <section className="space-y-5">
              <div>
                <h1 className="text-2xl font-black">Habits Heatmap (30-Day Grids)</h1>
                <p className="text-xs font-bold text-slate-600">Add multiple habits, link them to Goals, and track 30 days: Done (+15 C) / Missed (-20 C).</p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newHabitName.trim()) return;
                  store.addHabit(newHabitName.trim(), newHabitGoal || undefined);
                  setNewHabitName('');
                  notify('Habit added!');
                }}
                className="card-3d p-3.5 bg-[#f0fdf4] flex flex-wrap gap-2"
              >
                <input data-testid="input-new-habit" value={newHabitName} onChange={(e) => setNewHabitName(e.target.value)} required placeholder="+ New habit (e.g. Drink 2L Water)..." className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border-2 border-[#0f172a] text-xs font-bold" />
                <select value={newHabitGoal} onChange={(e) => setNewHabitGoal(e.target.value)} className="px-3 py-2 rounded-xl border-2 border-[#0f172a] text-xs font-black">
                  <option value="">Link Goal</option>
                  {store.goals.map((g) => <option key={g.id} value={g.id}>{g.text.slice(0, 18)}</option>)}
                </select>
                <button data-testid="btn-add-habit" type="submit" className="btn-3d bg-[#a3e635] px-4 py-2 text-xs font-black">+ Add Habit</button>
              </form>

              <div className="space-y-4">
                {store.habitList.map((h) => (
                  <div key={h.id} data-testid={`habit-card-${h.id}`} className="card-3d p-4 bg-white space-y-3">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-black">{h.name}</h2>
                        {h.goalId && (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-sky-100 border border-[#0f172a]">
                            {store.goals.find((g) => g.id === h.goalId)?.text.slice(0, 16) || 'Goal'}
                          </span>
                        )}
                      </div>
                      <button data-testid={`del-habit-${h.id}`} onClick={() => store.deleteHabit(h.id)} className="px-2 py-1 rounded bg-[#fecdd3] border border-[#0f172a] text-[10px] font-black">Del</button>
                    </div>
                    <div className="grid grid-cols-10 gap-2 p-3 rounded-2xl bg-[#f8fafc] border-2 border-[#0f172a]">
                      {h.days.map((v, idx) => (
                        <button
                          key={idx}
                          data-testid={`habit-${h.id}-day-${idx + 1}`}
                          onClick={() => store.cycleHabitDay(h.id, idx)}
                          className={`aspect-square rounded-lg border-2 border-[#0f172a] text-xs font-black flex items-center justify-center transition ${
                            v === 1 ? 'bg-[#a3e635]' : v === 2 ? 'bg-[#fecdd3]' : 'bg-white hover:bg-slate-100'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 8. GOALS & SOMEDAY (WITH LIVE ROLLED-UP PROGRESS!) */}
          {tab === 'goals' && (
            <section className="space-y-5">
              <div>
                <h1 className="text-2xl font-black">Goals &amp; Someday (Live Connected Roll-up)</h1>
                <p className="text-xs font-bold text-slate-600">Progress auto-calculates from linked Month Sprints, Week Parts, Courses &amp; Blocks!</p>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!goalText.trim()) return;
                  store.addGoal(goalText.trim(), goalType);
                  setGoalText('');
                  notify('Goal saved!');
                }}
                className="card-3d p-3.5 bg-[#f0fdf4] flex flex-wrap gap-2"
              >
                <input data-testid="input-goal-text" value={goalText} onChange={(e) => setGoalText(e.target.value)} required placeholder="Write a big goal..." className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border-2 border-[#0f172a] text-xs font-bold" />
                <select value={goalType} onChange={(e) => setGoalType(e.target.value as 'active' | 'someday')} className="px-3 py-2 rounded-xl border-2 border-[#0f172a] text-xs font-black">
                  <option value="active">Active Goal</option>
                  <option value="someday">Postponed / Someday</option>
                </select>
                <button data-testid="btn-add-goal" type="submit" className="btn-3d bg-[#a3e635] px-4 py-2 text-xs font-black">+ Save Goal</button>
              </form>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {(['active', 'someday'] as const).map((status) => (
                  <div key={status} className={`card-3d p-4 space-y-3 ${status === 'active' ? 'bg-white' : 'bg-[#fef9c3]/60'}`}>
                    <h2 className={`text-base font-black ${status === 'active' ? 'text-emerald-800' : 'text-amber-900'}`}>
                      {status === 'active' ? 'Active Goals' : 'Postponed / Someday'}
                    </h2>
                    {store.goals.filter((g) => g.status === status).map((g) => {
                      const prog = computeGoalProgress(store, g.id);
                      const isEdG = editing?.key === `goal-${g.id}`;
                      return (
                        <div key={g.id} data-testid={`goal-card-${g.id}`} className="p-3 rounded-xl bg-white border-2 border-[#0f172a] space-y-2">
                          <div className="flex justify-between items-center gap-2 text-xs font-black">
                            {isEdG ? (
                              <span className="flex gap-1 flex-1">
                                <input value={editing.value} onChange={(e) => setEditing({ ...editing, value: e.target.value })} className="flex-1 px-2 py-1 rounded border border-[#0f172a] text-xs font-bold" />
                                <button onClick={() => { store.updateGoal(g.id, editing.value); setEditing(null); }} className="px-2 py-1 rounded bg-[#a3e635] border border-[#0f172a]">Save</button>
                              </span>
                            ) : (
                              <span>{g.text}</span>
                            )}
                            <div className="flex items-center gap-1 shrink-0">
                              <button data-testid={`btn-toggle-goal-${g.id}`} onClick={() => store.toggleGoalStatus(g.id)} className="px-2 py-1 rounded bg-[#fef9c3] border border-[#0f172a]">
                                {status === 'active' ? 'Postpone' : 'Activate'}
                              </button>
                              <button data-testid={`edit-goal-${g.id}`} onClick={() => setEditing({ key: `goal-${g.id}`, value: g.text })} className="px-1.5 py-1 rounded bg-white border border-[#0f172a]">✎</button>
                              <button data-testid={`del-goal-${g.id}`} onClick={() => store.deleteGoal(g.id)} className="px-1.5 py-1 rounded bg-[#fecdd3] border border-[#0f172a]">×</button>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px] font-black text-slate-500">
                              <span>Linked Progress ({prog.completed}/{prog.total})</span>
                              <span data-testid={`goal-pct-${g.id}`}>{prog.pct}%</span>
                            </div>
                            <div className="h-2.5 bg-slate-100 border border-[#0f172a] rounded-full overflow-hidden">
                              <div className="h-full bg-[#22c55e] striped-bar" style={{ width: `${prog.pct}%` }} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 9. PROFILE & TIMER HOURS */}
          {tab === 'profile' && (
            <section className="space-y-5">
              <h1 className="text-2xl font-black">My Profile &amp; Focus Timer Hours</h1>
              <div className="card-3d p-5 bg-[#f0fdf4] flex flex-wrap items-center gap-5">
                <img src="./assets/pet_3d.jpg" alt="Pet" className="w-24 h-24 rounded-2xl border-[3px] border-[#0f172a] object-cover float-3d" />
                <div className="flex-1 space-y-2">
                  <h2 className="text-2xl font-black">Ahmed · LVL {store.level} ({getRankName(store.level)})</h2>
                  <div className="h-3.5 bg-white border-2 border-[#0f172a] rounded-full overflow-hidden max-w-md">
                    <div className="h-full bg-[#22c55e] striped-bar" style={{ width: `${(store.xp / 500) * 100}%` }} />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="card-3d p-5 bg-[#fef9c3]">
                  <div className="text-xs font-black">TOTAL TIMER HOURS</div>
                  <div data-testid="profile-total-hours" className="text-4xl font-black font-mono mt-1">{(store.totalMins / 60).toFixed(1)}h</div>
                </div>
                <div className="card-3d p-5 bg-[#d9f99d]">
                  <div className="text-xs font-black">TODAY'S TIMER</div>
                  <div data-testid="profile-today-mins" className="text-4xl font-black font-mono mt-1">{store.todayMins}m</div>
                </div>
                <div className="card-3d p-5 bg-[#ffe4e6]">
                  <div className="text-xs font-black">THIS WEEK</div>
                  <div className="text-4xl font-black font-mono mt-1">{(store.weekMins / 60).toFixed(1)}h</div>
                </div>
              </div>
            </section>
          )}

          {toast && (
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-full bg-[#0f172a] text-[#bef264] text-xs font-black shadow-xl z-50">
              {toast}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
