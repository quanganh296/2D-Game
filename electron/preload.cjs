const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopAPI', {
  isDesktop: true,
  getStorageConfig: () => ipcRenderer.invoke('storage:getConfig'),
  pickFolder: () => ipcRenderer.invoke('storage:pickFolder'),
  setDataDir: (dir, migrateSave = true) =>
    ipcRenderer.invoke('storage:setDataDir', dir, migrateSave),
  openDataFolder: () => ipcRenderer.invoke('storage:openFolder'),
  relaunchApp: () => ipcRenderer.invoke('app:relaunch'),
  toggleFullscreen: () => ipcRenderer.invoke('app:toggleFullscreen'),
  readSave: () => ipcRenderer.invoke('save:read'),
  writeSave: (jsonText) => ipcRenderer.invoke('save:write', jsonText),
  deleteSave: () => ipcRenderer.invoke('save:delete'),
  onForceFlushSave: (callback) => {
    const listener = () => callback();
    ipcRenderer.on('app:forceFlushSave', listener);
    return () => ipcRenderer.removeListener('app:forceFlushSave', listener);
  },
});
