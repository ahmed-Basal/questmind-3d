import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { initDatabase, loadState, saveState } from './db';

let mainWindow: BrowserWindow | null = null;

async function createWindow() {
  const dataDir = app.isPackaged
    ? path.join(app.getPath('userData'), 'questmind-data')
    : path.join(process.cwd(), 'data');
  await initDatabase(dataDir);

  mainWindow = new BrowserWindow({
    width: 1320,
    height: 840,
    minWidth: 960,
    minHeight: 680,
    title: 'QuestMind 3D — ADHD Desktop OS',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.QUESTMIND_LOAD_DIST === '1' || app.isPackaged) {
    await mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  } else {
    await mainWindow.loadURL('http://localhost:5173');
  }
}

ipcMain.handle('questmind:load', () => loadState());
ipcMain.handle('questmind:save', (_event, payload: string) => {
  saveState(payload);
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
