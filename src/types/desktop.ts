export type DesktopViewTab = 'play' | 'database' | 'repertoire' | 'editor' | 'engines';

export interface EnginePrefs {
  defaultDepth: 1 | 2 | 3;
  multiPv: 1 | 2 | 3;
}

export interface ChessCoreDesktopBridge {
  isElectron: boolean;
  platform: string;
  version?: string;
  selectUciBinary: () => Promise<{ canceled: boolean; filePath?: string; name?: string }>;
  startUciEngine: (binaryPath: string) => Promise<{ ok: boolean; error?: string }>;
  sendUciCommand: (command: string) => Promise<{ ok: boolean; error?: string }>;
  stopUciEngine: () => Promise<{ ok: boolean }>;
  onUciOutput: (callback: (line: string) => void) => () => void;
  onUciExit: (callback: (code: number | null) => void) => () => void;
}

declare global {
  interface Window {
    chessCoreDesktop?: ChessCoreDesktopBridge;
  }
}
