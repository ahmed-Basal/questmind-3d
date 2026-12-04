import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('questmindAPI', {
  loadState: (): Promise<string | null> => ipcRenderer.invoke('questmind:load'),
  saveState: (payload: string): Promise<void> => ipcRenderer.invoke('questmind:save', payload),
});
