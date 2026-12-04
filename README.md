# QuestMind 3D — ADHD Desktop OS

A tactile **3D Acid Mint Neo-Brutalist** Windows Desktop Task Management & Focus OS built for ADHD brains.

## Features
- **Today Blocks & Live Block Timer:** Flexible time blocks (`From → To`), tasks linked to Goals, AI & manual Micro To-Do steps, and auto-logged focus hours.
- **Connected Hierarchy:** Multi-Month (`10 + 10 + 10` Sprints) ↔ Week (`3 + 3 + 1` Parts) ↔ Today Blocks ↔ Live Goal Roll-up.
- **Courses Pro:** Cover images, full CRUD for Courses & Modules with individual Deadlines, and animated progress bars.
- **Habits Heatmap:** Multiple habits with individual 30-day GitHub-style grids (`+15 C` Done / `-20 C` Missed).
- **Dedicated Calendar:** 30-day sprint-coded calendar with Day Agenda Inspector.
- **Before I Leave:** 5-second ADHD context saver.
- **Local Relational SQLite:** 14 normalized tables persisted locally in `questmind.db`.
- **Full Playwright E2E Suite:** Both browser and native Electron (`_electron.launch`) E2E tests.

## Run Locally
```bash
npm install
npm run electron:dev
```

## Build Portable Windows `.exe`
```bash
npm run dist:win
```

## Run End-to-End Tests
```bash
npm run test:e2e
npm run test:e2e:electron
```
