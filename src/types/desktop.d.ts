export interface DesktopStorageConfig {
  gameRootDir: string;
  defaultDataDir: string;
  dataDir: string;
  bootDataDir: string;
  configured: boolean;
  saveFilePath: string;
  needsRestartForRuntime: boolean;
}

export interface DesktopAPI {
  isDesktop: true;
  getStorageConfig: () => Promise<DesktopStorageConfig>;
  pickFolder: () => Promise<{ canceled: boolean; selectedDir: string | null }>;
  setDataDir: (dir: string, migrateSave?: boolean) => Promise<DesktopStorageConfig>;
  openDataFolder: () => Promise<boolean>;
  relaunchApp: () => Promise<void>;
  toggleFullscreen: () => Promise<boolean>;
  readSave: () => Promise<string | null>;
  writeSave: (jsonText: string) => Promise<boolean>;
  deleteSave: () => Promise<boolean>;
  onForceFlushSave?: (cb: () => void) => () => void;
}

declare global {
  interface Window {
    desktopAPI?: DesktopAPI;
  }
}

