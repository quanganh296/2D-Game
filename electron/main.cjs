const { app, BrowserWindow, dialog, ipcMain, shell } = require('electron');
const fs = require('node:fs');
const https = require('node:https');
const path = require('node:path');

const GITHUB_RELEASES_API = 'https://api.github.com/repos/quanganh296/2D-Game/releases/latest';
const GITHUB_RELEASES_PAGE = 'https://github.com/quanganh296/2D-Game/releases';
const UPDATE_POLL_INTERVAL_MS = 20000; // Kiểm tra bản release mới mỗi 20 giây (dùng ETag 304)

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
  const updatesDir = path.join(baseDir, 'updates');
  const subdirs = [
    baseDir,
    savesDir,
    runtimeDir,
    updatesDir,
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
  return { savesDir, runtimeDir, updatesDir };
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
let updateWindow = null;
let forceUpdateActive = false;
let pendingReleaseInfo = null;
let lastReleaseEtag = null;
let updatePollTimer = null;

function parseSemver(verStr) {
  const cleaned = String(verStr || '')
    .trim()
    .replace(/^v/i, '')
    .split('-')[0];
  const parts = cleaned.split('.').map((n) => parseInt(n, 10));
  return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
}

function isNewerVersion(candidateTag, currentVersion) {
  const a = parseSemver(candidateTag);
  const b = parseSemver(currentVersion);
  for (let i = 0; i < 3; i++) {
    if (a[i] > b[i]) return true;
    if (a[i] < b[i]) return false;
  }
  return false;
}

function fetchLatestRelease() {
  return new Promise((resolve) => {
    // Tùy chọn mô phỏng khi kiểm thử cục bộ (nếu truyền biến môi trường)
    const simVer = process.env.TINHANKY_SIMULATE_UPDATE_VERSION;
    if (simVer && isNewerVersion(simVer, app.getVersion())) {
      resolve({
        tagName: simVer.startsWith('v') ? simVer : `v${simVer}`,
        htmlUrl: GITHUB_RELEASES_PAGE,
        publishedAt: new Date().toISOString(),
        notes: 'Phiên bản thử nghiệm Force Update từ GitHub Release.',
        exeAsset: null,
        zipAsset: null,
      });
      return;
    }

    const headers = {
      'User-Agent': 'TinhAnKy-Desktop-Updater',
      Accept: 'application/vnd.github+json',
      'Cache-Control': 'no-cache',
    };
    if (lastReleaseEtag) {
      headers['If-None-Match'] = lastReleaseEtag;
    }

    const req = https.get(GITHUB_RELEASES_API, { headers, timeout: 10000 }, (res) => {
      if (res.statusCode === 304) {
        res.resume();
        resolve(null);
        return;
      }
      if (res.statusCode !== 200) {
        res.resume();
        resolve(null);
        return;
      }
      if (res.headers.etag) {
        lastReleaseEtag = res.headers.etag;
      }
      let raw = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        raw += chunk;
      });
      res.on('end', () => {
        try {
          const data = JSON.parse(raw);
          if (!data || data.draft || data.prerelease) {
            resolve(null);
            return;
          }
          const assets = Array.isArray(data.assets) ? data.assets : [];
          // Chỉ kích hoạt bắt buộc cập nhật khi file Release (.zip/.exe) đã deploy xong trên GitHub!
          if (assets.length === 0) {
            resolve(null);
            return;
          }
          const exeAsset =
            assets.find((a) => typeof a.name === 'string' && /\.exe$/i.test(a.name)) || null;
          const zipAsset =
            assets.find((a) => typeof a.name === 'string' && /\.zip$/i.test(a.name)) || null;
          if (!exeAsset && !zipAsset) {
            resolve(null);
            return;
          }
          if (!isNewerVersion(data.tag_name, app.getVersion())) {
            resolve(null);
            return;
          }
          resolve({
            tagName: data.tag_name,
            htmlUrl: data.html_url || GITHUB_RELEASES_PAGE,
            publishedAt: data.published_at || '',
            notes: data.body || '',
            exeAsset: exeAsset
              ? { name: exeAsset.name, url: exeAsset.browser_download_url, size: exeAsset.size }
              : null,
            zipAsset: zipAsset
              ? { name: zipAsset.name, url: zipAsset.browser_download_url, size: zipAsset.size }
              : null,
          });
        } catch {
          resolve(null);
        }
      });
    });

    req.on('error', () => resolve(null));
    req.on('timeout', () => {
      req.destroy();
      resolve(null);
    });
  });
}

function createForceUpdateWindow(releaseInfo) {
  if (updateWindow && !updateWindow.isDestroyed()) {
    updateWindow.focus();
    return;
  }
  const iconPath = path.join(__dirname, '..', 'build', 'icon.png');
  updateWindow = new BrowserWindow({
    width: 740,
    height: 620,
    minWidth: 600,
    minHeight: 520,
    resizable: true,
    title: 'Yêu Cầu Cập Nhật Phiên Bản Mới — TINH ẤN KÝ',
    backgroundColor: '#090c1a',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'update-preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  updateWindow.setMenuBarVisibility(false);
  updateWindow.loadFile(path.join(__dirname, 'force-update.html'));
  updateWindow.on('closed', () => {
    updateWindow = null;
  });
  pendingReleaseInfo = releaseInfo;
}

function triggerForceUpdate(releaseInfo) {
  if (forceUpdateActive) return;
  forceUpdateActive = true;
  pendingReleaseInfo = releaseInfo;

  if (updatePollTimer) {
    clearInterval(updatePollTimer);
    updatePollTimer = null;
  }

  // Mở tab/cửa sổ Yêu Cầu Cập Nhật trước để app không bị thoát trắng
  createForceUpdateWindow(releaseInfo);

  // Cưỡng chế lưu & tắt cửa sổ game đang mở ngay lập tức!
  if (mainWindow && !mainWindow.isDestroyed()) {
    try {
      mainWindow.webContents.send('app:forceFlushSave');
    } catch {
      // ignore if window not yet ready
    }
    const closingWin = mainWindow;
    mainWindow = null;
    setTimeout(() => {
      try {
        if (!closingWin.isDestroyed()) {
          closingWin.destroy();
        }
      } catch {
        // ignore
      }
    }, 260);
  }
}

async function checkForReleaseUpdate() {
  if (forceUpdateActive) return;
  const latest = await fetchLatestRelease();
  if (latest) {
    triggerForceUpdate(latest);
  }
}

function downloadWithRedirects(url, destPath, onProgress, hops = 0) {
  return new Promise((resolve, reject) => {
    if (hops > 6) {
      reject(new Error('Quá nhiều chuyển hướng khi tải từ GitHub.'));
      return;
    }
    const req = https.get(
      url,
      { headers: { 'User-Agent': 'TinhAnKy-Desktop-Updater' }, timeout: 25000 },
      (res) => {
        if (
          res.statusCode &&
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location
        ) {
          res.resume();
          downloadWithRedirects(res.headers.location, destPath, onProgress, hops + 1)
            .then(resolve)
            .catch(reject);
          return;
        }
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`HTTP ${res.statusCode}`));
          return;
        }
        const total = parseInt(res.headers['content-length'] || '0', 10) || 0;
        let received = 0;
        const partPath = `${destPath}.part`;
        const fileStream = fs.createWriteStream(partPath);

        res.on('data', (chunk) => {
          received += chunk.length;
          onProgress(received, total);
        });
        res.pipe(fileStream);

        fileStream.on('finish', () => {
          fileStream.close(() => {
            try {
              if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
              fs.renameSync(partPath, destPath);
              resolve(destPath);
            } catch (err) {
              reject(err);
            }
          });
        });
        fileStream.on('error', (err) => {
          try {
            if (fs.existsSync(partPath)) fs.unlinkSync(partPath);
          } catch {
            // ignore
          }
          reject(err);
        });
      }
    );
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Hết thời gian kết nối tải xuống.'));
    });
  });
}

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

ipcMain.handle('update:getInfo', () => {
  const layout = ensureDataLayout(pathConfig.dataDir);
  return {
    currentVersion: app.getVersion(),
    tagName: pendingReleaseInfo ? pendingReleaseInfo.tagName : '',
    htmlUrl: pendingReleaseInfo ? pendingReleaseInfo.htmlUrl : GITHUB_RELEASES_PAGE,
    publishedAt: pendingReleaseInfo ? pendingReleaseInfo.publishedAt : '',
    notes: pendingReleaseInfo ? pendingReleaseInfo.notes : '',
    exeAsset: pendingReleaseInfo ? pendingReleaseInfo.exeAsset : null,
    zipAsset: pendingReleaseInfo ? pendingReleaseInfo.zipAsset : null,
    updatesDir: layout.updatesDir,
  };
});

ipcMain.handle('update:downloadAsset', async (_event, kind) => {
  if (!pendingReleaseInfo) {
    return { ok: false, error: 'Không có thông tin bản phát hành.' };
  }
  const asset = kind === 'exe' ? pendingReleaseInfo.exeAsset : pendingReleaseInfo.zipAsset;
  if (!asset || !asset.url) {
    return { ok: false, error: 'Không tìm thấy file tải tương ứng.' };
  }
  const layout = ensureDataLayout(pathConfig.dataDir);
  const destPath = path.join(layout.updatesDir, asset.name);
  try {
    await downloadWithRedirects(asset.url, destPath, (received, total) => {
      if (updateWindow && !updateWindow.isDestroyed()) {
        updateWindow.webContents.send('update:progress', {
          fileName: asset.name,
          received,
          total: total || asset.size || 0,
        });
      }
    });
    return { ok: true, filePath: destPath };
  } catch (err) {
    return { ok: false, error: err && err.message ? err.message : String(err) };
  }
});

ipcMain.handle('update:launchInstaller', async (_event, filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    await shell.openPath(filePath);
    app.quit();
  }
  return true;
});

ipcMain.handle('update:showInFolder', async (_event, filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    shell.showItemInFolder(filePath);
  }
  return true;
});

ipcMain.handle('update:openReleasePage', async () => {
  const url = pendingReleaseInfo ? pendingReleaseInfo.htmlUrl : GITHUB_RELEASES_PAGE;
  await shell.openExternal(url);
  return true;
});

ipcMain.handle('update:quitApp', () => {
  app.quit();
  return true;
});

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (forceUpdateActive && updateWindow && !updateWindow.isDestroyed()) {
      if (updateWindow.isMinimized()) updateWindow.restore();
      updateWindow.focus();
      return;
    }
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    createWindow();
    checkForReleaseUpdate();
    updatePollTimer = setInterval(checkForReleaseUpdate, UPDATE_POLL_INTERVAL_MS);

    app.on('activate', () => {
      if (forceUpdateActive) {
        if (!updateWindow) createForceUpdateWindow(pendingReleaseInfo);
        return;
      }
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (updatePollTimer) {
      clearInterval(updatePollTimer);
      updatePollTimer = null;
    }
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
