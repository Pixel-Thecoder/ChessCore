import React, { useEffect, useState } from 'react';
import { Cpu, FolderOpen, Play, Square, Terminal } from 'lucide-react';
import type { EnginePrefs } from '../../types/desktop';

interface EngineManagerViewProps {
  enginePrefs: EnginePrefs;
  onUpdatePrefs: (prefs: EnginePrefs) => void;
}

export function EngineManagerView({ enginePrefs, onUpdatePrefs }: EngineManagerViewProps) {
  const desktopBridge = typeof window !== 'undefined' ? window.chessCoreDesktop : undefined;
  const isElectron = Boolean(desktopBridge?.isElectron);

  const [binaryPath, setBinaryPath] = useState<string>('');
  const [uciRunning, setUciRunning] = useState(false);
  const [uciCommand, setUciCommand] = useState('uci');
  const [uciLog, setUciLog] = useState<string[]>([]);
  const [uciError, setUciError] = useState<string | null>(null);

  useEffect(() => {
    if (!desktopBridge) return;
    const unsubOut = desktopBridge.onUciOutput((line) => {
      setUciLog((prev) => [...prev.slice(-60), line]);
    });
    const unsubExit = desktopBridge.onUciExit((code) => {
      setUciRunning(false);
      setUciLog((prev) => [...prev.slice(-60), `[process exited with code ${code ?? 0}]`]);
    });
    return () => {
      unsubOut();
      unsubExit();
    };
  }, [desktopBridge]);

  const handleSelectBinary = async () => {
    if (!desktopBridge) return;
    setUciError(null);
    const res = await desktopBridge.selectUciBinary();
    if (!res.canceled && res.filePath) {
      setBinaryPath(res.filePath);
    }
  };

  const handleStartUci = async () => {
    if (!desktopBridge || !binaryPath) return;
    setUciError(null);
    const res = await desktopBridge.startUciEngine(binaryPath);
    if (res.ok) {
      setUciRunning(true);
      setUciLog([`[started] ${binaryPath}`]);
      await desktopBridge.sendUciCommand('uci');
    } else {
      setUciError(res.error ?? 'Failed to launch UCI binary.');
    }
  };

  const handleStopUci = async () => {
    if (!desktopBridge) return;
    await desktopBridge.stopUciEngine();
    setUciRunning(false);
  };

  const handleSendUci = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!desktopBridge || !uciRunning || !uciCommand.trim()) return;
    await desktopBridge.sendUciCommand(uciCommand.trim());
    setUciLog((prev) => [...prev.slice(-60), `> ${uciCommand.trim()}`]);
  };

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-6 sm:px-6">
      <div className="border-b border-[#F4F4F4]/10 pb-5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#F4F4F4]">
          Engine Manager
        </h1>
        <p className="mt-1 text-sm text-[#A0A6AF]">
          Configure the built-in ChessCore engine or connect native UCI binaries such as Stockfish and Torch inside the desktop app.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Built-in ChessCore Engine */}
        <section className="rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Cpu className="h-5 w-5 text-[#70B58B]" />
              <h2 className="font-display text-lg font-semibold text-[#F4F4F4]">
                ChessCore Built-in Engine
              </h2>
            </div>
            <span className="font-mono text-xs text-[#70B58B]">Active</span>
          </div>
          <p className="mt-2 text-sm text-[#A0A6AF]">
            Zero-dependency alpha-beta search engine with piece-square evaluation and MVV-LVA move ordering. Always available offline in both desktop and browser builds.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold tracking-wide text-[#A0A6AF] uppercase">
                Default Search Depth
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {([1, 2, 3] as const).map((depth) => (
                  <button
                    key={depth}
                    type="button"
                    onClick={() => onUpdatePrefs({ ...enginePrefs, defaultDepth: depth })}
                    className={`rounded-lg border py-2 font-mono text-xs transition-colors ${
                      enginePrefs.defaultDepth === depth
                        ? 'border-[#70B58B] bg-[#70B58B]/18 font-semibold text-[#70B58B]'
                        : 'border-[#F4F4F4]/10 bg-[#20242A] text-[#A0A6AF] hover:text-[#F4F4F4]'
                    }`}
                  >
                    Depth {depth}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wide text-[#A0A6AF] uppercase">
                MultiPV Principal Variations
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {([1, 2, 3] as const).map((lines) => (
                  <button
                    key={lines}
                    type="button"
                    onClick={() => onUpdatePrefs({ ...enginePrefs, multiPv: lines })}
                    className={`rounded-lg border py-2 font-mono text-xs transition-colors ${
                      enginePrefs.multiPv === lines
                        ? 'border-[#82A9D6] bg-[#82A9D6]/18 font-semibold text-[#82A9D6]'
                        : 'border-[#F4F4F4]/10 bg-[#20242A] text-[#A0A6AF] hover:text-[#F4F4F4]'
                    }`}
                  >
                    {lines} {lines === 1 ? 'Line' : 'Lines'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Native External UCI Binary Bridge */}
        <section className="rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Terminal className="h-5 w-5 text-[#82A9D6]" />
              <h2 className="font-display text-lg font-semibold text-[#F4F4F4]">
                External UCI Engine (Desktop)
              </h2>
            </div>
            <span className="font-mono text-xs text-[#A0A6AF]">
              {isElectron ? 'Electron Bridge Ready' : 'Desktop Binary Required'}
            </span>
          </div>

          {isElectron ? (
            <div className="mt-3 space-y-4">
              <p className="text-sm text-[#A0A6AF]">
                Select any compatible native UCI engine executable (such as Stockfish or Torch) installed on your machine.
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSelectBinary}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#F4F4F4]/15 bg-[#20242A] px-3.5 py-2 text-xs font-medium text-[#F4F4F4] hover:border-[#F4F4F4]/30"
                >
                  <FolderOpen className="h-3.5 w-3.5 text-[#82A9D6]" />
                  <span>Select UCI Binary</span>
                </button>

                {!uciRunning ? (
                  <button
                    type="button"
                    disabled={!binaryPath}
                    onClick={handleStartUci}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#70B58B] px-3.5 py-2 text-xs font-semibold text-[#101214] disabled:opacity-40"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Launch UCI</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStopUci}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#E06C75] px-3.5 py-2 text-xs font-semibold text-[#101214]"
                  >
                    <Square className="h-3.5 w-3.5" />
                    <span>Stop Engine</span>
                  </button>
                )}
              </div>

              {binaryPath && (
                <p className="truncate rounded-lg border border-[#F4F4F4]/8 bg-[#101214] px-3 py-2 font-mono text-xs text-[#F4F4F4]">
                  {binaryPath}
                </p>
              )}
              {uciError && <p className="text-xs text-[#E06C75]">{uciError}</p>}

              {uciRunning && (
                <form onSubmit={handleSendUci} className="flex gap-2">
                  <input
                    type="text"
                    value={uciCommand}
                    onChange={(e) => setUciCommand(e.target.value)}
                    placeholder="Send UCI command (e.g. go depth 12)"
                    className="flex-1 rounded-lg border border-[#F4F4F4]/12 bg-[#101214] px-3 py-1.5 font-mono text-xs text-[#F4F4F4] focus:border-[#70B58B] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg border border-[#F4F4F4]/15 bg-[#20242A] px-3 py-1.5 text-xs font-medium text-[#F4F4F4]"
                  >
                    Send
                  </button>
                </form>
              )}

              <div className="h-36 overflow-y-auto rounded-lg border border-[#F4F4F4]/8 bg-[#101214] p-2.5 font-mono text-[11px] text-[#A0A6AF]">
                {uciLog.length === 0
                  ? 'Engine stdout/stderr will appear here after launch.'
                  : uciLog.map((line, i) => <div key={i}>{line}</div>)}
              </div>
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              <p className="text-sm leading-relaxed text-[#A0A6AF]">
                Web browsers cannot spawn local OS executables directly. When running the packaged{' '}
                <strong className="font-medium text-[#F4F4F4]">ChessCore Desktop</strong> application
                (Windows, macOS, or Linux), this panel lets you attach Stockfish, Torch, or any local UCI binary over native process IPC.
              </p>
              <div className="rounded-lg border border-[#F4F4F4]/8 bg-[#101214] p-3 font-mono text-xs text-[#A0A6AF]">
                Protocol: Universal Chess Interface (UCI) · stdin/stdout IPC
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
