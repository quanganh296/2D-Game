const { app, BrowserWindow, dialog, ipcMain, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

// ============================================================================
// 1. XÁC ĐỊNH THƯ MỤC CHỨA GAME & TUYỆT ĐỐI KHÔNG GHI DỮ LIỆU VÀO Ổ C
// ============================================================================
const GAME_ROOT_DIR = app.isPackaged
  ? process.env.PORTABLE_EXECUTABLE_DIR || path.dirname(process.execPath)
  : path.resolve(__dirname, '..');

const DEFAULT_DATA_DIR = path.join(GAME_ROOT_DIR, 'GameData');
const POINTER_FILE = path.join(GAME_ROOT_DIR, 'game-path.json');

function readPathConfig() {
  try {
    if (fs.existsSync(POINTER_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(POINTER_FILE, 'utf8'));
      if (parsed && typeof parsed.dataDir === 'string' && parsed.dataDir.trim().length > 0) {
        return {
          dataDir: path.resolve(parsed.dataDir),
          configured: Boolean(parsed.configured),
          cleanupOldDir:
            typeof parsed.cleanupOldDir === 'string' ? path.resolve(parsed.cleanupOldDir) : null,
        };
      }
    }
  } catch {
    // fallback to default beside game
  }
  return {
    dataDir: DEFAULT_DATA_DIR,
    configured: false,
    cleanupOldDir: null,
  };
}

function writePathConfig(dataDir, configured, cleanupOldDir = null) {
  const payload = {
    dataDir: path.resolve(dataDir),
    configured: Boolean(configured),
    ...(cleanupOldDir ? { cleanupOldDir: path.resolve(cleanupOldDir) } : {}),
    updatedAt: new Date().toISOString(),
  };
  fs.mkdirSync(GAME_ROOT_DIR, { recursive: true });
  fs.writeFileSync(POINTER_FILE, JSON.stringify(payload, null, 2), 'utf8');
}

function ensureDataLayout(baseDir) {
  const savesDir = path.join(baseDir, 'saves');
  const runtimeDir = path.join(baseDir, 'runtime');
  const subdirs = [
    baseDir,
    savesDir,
    runtimeDir,
    path.join(runtimeDir, 'userData'),
    path.join(runtimeDir, 'sessionData'),
    path.join(runtimeDir, 'cache'),
    path.join(runtimeDir, 'disk-cache'),
    path.join(runtimeDir, 'temp'),
    path.join(runtimeDir, 'logs'),
    path.join(runtimeDir, 'crashDumps'),
  ];
  for (const d of subdirs) {
    fs.mkdirSync(d, { recursive: true });
  }
  return { savesDir, runtimeDir };
}

let pathConfig = readPathConfig();

// Nếu lần chạy trước người dùng vừa đổi sang thư mục khác, dọn dẹp thư mục runtime cũ
if (
  pathConfig.cleanupOldDir &&
  path.resolve(pathConfig.cleanupOldDir) !== path.resolve(pathConfig.dataDir)
) {
  try {
    const oldRuntime = path.join(pathConfig.cleanupOldDir, 'runtime');
    if (fs.existsSync(oldRuntime)) {
      fs.rmSync(oldRuntime, { recursive: true, force: true });
    }
    const oldSaves = path.join(pathConfig.cleanupOldDir, 'saves');
    if (fs.existsSync(oldSaves) && fs.readdirSync(oldSaves).length === 0) {
      fs.rmdirSync(oldSaves);
    }
    if (
      fs.existsSync(pathConfig.cleanupOldDir) &&
      fs.readdirSync(pathConfig.cleanupOldDir).length === 0
    ) {
      fs.rmdirSync(pathConfig.cleanupOldDir);
    }
  } catch {
    // ignore cleanup issues
  }
  pathConfig.cleanupOldDir = null;
  writePathConfig(pathConfig.dataDir, pathConfig.configured, null);
}

const bootDataDir = pathConfig.dataDir;
const bootLayout = ensureDataLayout(bootDataDir);

// Chuyển hướng toàn bộ đường dẫn runtime/cache/temp của Electron & Chromium
// sang thư mục chứa game (hoặc thư mục người dùng đã chọn) — TUYỆT ĐỐI KHÔNG dùng ổ C!
process.env.TEMP = path.join(bootLayout.runtimeDir, 'temp');
process.env.TMP = path.join(bootLayout.runtimeDir, 'temp');

app.setPath('userData', path.join(bootLayout.runtimeDir, 'userData'));
app.setPath('sessionData', path.join(bootLayout.runtimeDir, 'sessionData'));
app.setPath('cache', path.join(bootLayout.runtimeDir, 'cache'));
app.setPath('temp', path.join(bootLayout.runtimeDir, 'temp'));
app.setPath('logs', path.join(bootLayout.runtimeDir, 'logs'));
app.setPath('crashDumps', path.join(bootLayout.runtimeDir, 'crashDumps'));

app.commandLine.appendSwitch('disk-cache-dir', path.join(bootLayout.runtimeDir, 'disk-cache'));
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');

function getSaveFilePath(dir = pathConfig.dataDir) {
  return path.join(dir, 'saves', 'save.json');
}

function getBackupFilePath(dir = pathConfig.dataDir) {
  return path.join(dir, 'saves', 'save.backup.json');
}

function getStoragePayload() {
  return {
    gameRootDir: GAME_ROOT_DIR,
    defaultDataDir: DEFAULT_DATA_DIR,
    dataDir: pathConfig.dataDir,
    bootDataDir,
    configured: pathConfig.configured,
    saveFilePath: getSaveFilePath(pathConfig.dataDir),
    needsRestartForRuntime: path.resolve(pathConfig.dataDir) !== path.resolve(bootDataDir),
  };
}

let mainWindow = null;

function createWindow() {
  const iconPath = path.join(__dirname, '..', 'build', 'icon.png');
  mainWindow = new BrowserWindow({
    width: 1380,
    height: 860,
    minWidth: 1024,
    minHeight: 680,
    title: 'TINH ẤN KÝ — Quaterine & Lục Địa Thập Nhất Nguyên Tố',
    backgroundColor: '#090c1a',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.webContents.on('before-input-event', (_event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
    }
  });

  const devUrl = process.env.ELECTRON_DEV_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

// ============================================================================
// 2. IPC HANDLERS: QUẢN LÝ ĐƯỜNG DẪN DỮ LIỆU & LƯU FILE GAME TRỰC TIẾP
// ============================================================================
ipcMain.handle('storage:getConfig', () => getStoragePayload());

ipcMain.handle('storage:pickFolder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Chọn thư mục lưu dữ liệu & file phát sinh của game TINH ẤN KÝ',
    defaultPath: fs.existsSync(pathConfig.dataDir) ? pathConfig.dataDir : GAME_ROOT_DIR,
    properties: ['openDirectory', 'createDirectory'],
    buttonLabel: 'Chọn thư mục này',
  });
  if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
    return { canceled: true, selectedDir: null };
  }
  return { canceled: false, selectedDir: path.resolve(result.filePaths[0]) };
});

ipcMain.handle('storage:setDataDir', async (_event, targetDir, migrateSave = true) => {
  const resolved = path.resolve(targetDir || DEFAULT_DATA_DIR);
  const previousDir = pathConfig.dataDir;
  const oldSave = getSaveFilePath(previousDir);
  const oldBackup = getBackupFilePath(previousDir);

  ensureDataLayout(resolved);

  const newSave = getSaveFilePath(resolved);
  const newBackup = getBackupFilePath(resolved);
  const changed = path.resolve(resolved) !== path.resolve(previousDir);

  if (migrateSave && changed) {
    try {
      if (fs.existsSync(oldSave) && !fs.existsSync(newSave)) {
        fs.copyFileSync(oldSave, newSave);
      }
      if (fs.existsSync(oldBackup) && !fs.existsSync(newBackup)) {
        fs.copyFileSync(oldBackup, newBackup);
      }
    } catch {
      // ignore copy error
    }
  }

  pathConfig = {
    dataDir: resolved,
    configured: true,
    cleanupOldDir: changed ? previousDir : null,
  };
  writePathConfig(resolved, true, changed ? previousDir : null);

  return getStoragePayload();
});

ipcMain.handle('storage:openFolder', async () => {
  ensureDataLayout(pathConfig.dataDir);
  await shell.openPath(pathConfig.dataDir);
  return true;
});

ipcMain.handle('app:relaunch', () => {
  app.relaunch();
  app.exit(0);
});

ipcMain.handle('app:toggleFullscreen', () => {
  if (!mainWindow) return false;
  const next = !mainWindow.isFullScreen();
  mainWindow.setFullScreen(next);
  return next;
});

ipcMain.handle('save:read', () => {
  const mainFile = getSaveFilePath();
  const backupFile = getBackupFilePath();
  for (const candidate of [mainFile, backupFile]) {
    try {
      if (fs.existsSync(candidate)) {
        return fs.readFileSync(candidate, 'utf8');
      }
    } catch {
      // try backup
    }
  }
  return null;
});

ipcMain.handle('save:write', (_event, jsonText) => {
  ensureDataLayout(pathConfig.dataDir);
  const mainFile = getSaveFilePath();
  const backupFile = getBackupFilePath();
  const tmpFile = `${mainFile}.tmp`;

  fs.writeFileSync(tmpFile, String(jsonText), 'utf8');
  if (fs.existsSync(mainFile)) {
    try {
      fs.copyFileSync(mainFile, backupFile);
    } catch {
      // ignore backup copy issue
    }
  }
  fs.renameSync(tmpFile, mainFile);
  return true;
});

ipcMain.handle('save:delete', () => {
  for (const file of [getSaveFilePath(), getBackupFilePath()]) {
    try {
      if (fs.existsSync(file)) fs.unlinkSync(file);
    } catch {
      // ignore
    }
  }
  return true;
});

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
