const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('updateAPI', {
  getUpdateInfo: () => ipcRenderer.invoke('update:getInfo'),
  downloadAsset: (kind) => ipcRenderer.invoke('update:downloadAsset', kind),
  launchInstaller: (filePath) => ipcRenderer.invoke('update:launchInstaller', filePath),
  showInFolder: (filePath) => ipcRenderer.invoke('update:showInFolder', filePath),
  openReleasePage: () => ipcRenderer.invoke('update:openReleasePage'),
  quitApp: () => ipcRenderer.invoke('update:quitApp'),
  onProgress: (cb) => {
    const handler = (_e, data) => cb(data);
    ipcRenderer.on('update:progress', handler);
    return () => ipcRenderer.removeListener('update:progress', handler);
  },
});

