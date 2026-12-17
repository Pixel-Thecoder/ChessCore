import React, { useEffect, useState } from 'react';
import { Check, Cpu, FolderOpen, Play, Square, Terminal } from 'lucide-react';
import {
  clampEngineElo,
  ENGINE_ELO_OPTIONS,
  formatEloBadge,
  getEloTierLabel,
  MAX_CUSTOM_ELO,
  MIN_CUSTOM_ELO,
} from '../../engine/eloCalibration';
import { isLc0EnvironmentSupported } from '../../engine/lc0Service';
import type { EnginePrefs } from '../../types/desktop';

interface EngineManagerViewProps {
  enginePrefs: EnginePrefs;
  onUpdatePrefs: (prefs: EnginePrefs) => void;
}

export function EngineManagerView({ enginePrefs, onUpdatePrefs }: EngineManagerViewProps) {
  const desktopBridge = typeof window !== 'undefined' ? window.chessCoreDesktop : undefined;
  const isElectron = Boolean(desktopBridge?.isElectron);
  const lc0Supported = isLc0EnvironmentSupported();

  const [binaryPath, setBinaryPath] = useState<string>('');
  const [uciRunning, setUciRunning] = useState(false);
  const [uciCommand, setUciCommand] = useState('uci');
  const [uciLog, setUciLog] = useState<string[]>([]);
  const [uciError, setUciError] = useState<string | null>(null);
  const [eloDraft, setEloDraft] = useState<string>(String(enginePrefs.elo));

  useEffect(() => {
    setEloDraft(String(enginePrefs.elo));
  }, [enginePrefs.elo]);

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
          Stockfish 19 and Leela Chess Zero (Lc0) are built right into ChessCore automatically—no separate download required. Tune search limits or attach custom native UCI binaries on desktop.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Bundled Engines (Stockfish + Built-in) */}
        <section className="rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Cpu className="h-5 w-5 text-[#70B58B]" />
              <h2 className="font-display text-lg font-semibold text-[#F4F4F4]">
                Bundled Chess Engines
              </h2>
            </div>
            <span className="font-mono text-xs text-[#70B58B]">Pre-installed</span>
          </div>

          <div className="mt-4 space-y-2.5">
            <button
              type="button"
              onClick={() => onUpdatePrefs({ ...enginePrefs, backend: 'stockfish' })}
              className={`flex w-full items-start justify-between gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                enginePrefs.backend === 'stockfish'
                  ? 'border-[#70B58B] bg-[#70B58B]/12'
                  : 'border-[#F4F4F4]/10 bg-[#20242A] hover:border-[#F4F4F4]/25'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-semibold text-[#F4F4F4]">
                    Stockfish 19 WASM
                  </span>
                  <span className="font-mono text-[11px] text-[#70B58B]">Recommended</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#A0A6AF]">
                  Full Stockfish 19 NNUE engine running automatically inside a dedicated WebAssembly worker. Works offline with zero setup.
                </p>
              </div>
              {enginePrefs.backend === 'stockfish' && (
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#70B58B]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onUpdatePrefs({ ...enginePrefs, backend: 'lc0' })}
              className={`flex w-full items-start justify-between gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                enginePrefs.backend === 'lc0'
                  ? 'border-[#70B58B] bg-[#70B58B]/12'
                  : 'border-[#F4F4F4]/10 bg-[#20242A] hover:border-[#F4F4F4]/25'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-semibold text-[#F4F4F4]">
                    Lc0 v0.34 WASM (Leela Chess Zero)
                  </span>
                  <span className="font-mono text-[11px] text-[#82A9D6]">Neural Net</span>
                  {!lc0Supported && (
                    <span className="font-mono text-[11px] text-[#A0A6AF]">Desktop / COOP-COEP</span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#A0A6AF]">
                  Real Leela Chess Zero MCTS engine with an embedded t1-256x10 transformer neural network. Zero setup in ChessCore Desktop or isolated tabs.
                </p>
              </div>
              {enginePrefs.backend === 'lc0' && (
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#70B58B]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onUpdatePrefs({ ...enginePrefs, backend: 'builtin' })}
              className={`flex w-full items-start justify-between gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                enginePrefs.backend === 'builtin'
                  ? 'border-[#70B58B] bg-[#70B58B]/12'
                  : 'border-[#F4F4F4]/10 bg-[#20242A] hover:border-[#F4F4F4]/25'
              }`}
            >
              <div>
                <span className="font-display text-sm font-semibold text-[#F4F4F4]">
                  ChessCore Lite Engine
                </span>
                <p className="mt-1 text-xs leading-relaxed text-[#A0A6AF]">
                  Lightweight built-in alpha-beta engine ideal for casual games and instant tactical checks.
                </p>
              </div>
              {enginePrefs.backend === 'builtin' && (
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#70B58B]" />
              )}
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {enginePrefs.backend === 'stockfish' ? (
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold tracking-wide text-[#A0A6AF] uppercase">
                    Stockfish Default Search Depth
                  </label>
                  <span className="font-mono text-[11px] text-[#70B58B]">d{enginePrefs.stockfishDepth}</span>
                </div>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {([6, 10, 14, 18] as const).map((depth) => (
                    <button
                      key={depth}
                      type="button"
                      onClick={() => onUpdatePrefs({ ...enginePrefs, stockfishDepth: depth })}
                      className={`rounded-lg border py-2 font-mono text-xs transition-colors ${
                        enginePrefs.stockfishDepth === depth
                          ? 'border-[#70B58B] bg-[#70B58B]/18 font-semibold text-[#70B58B]'
                          : 'border-[#F4F4F4]/10 bg-[#20242A] text-[#A0A6AF] hover:text-[#F4F4F4]'
                      }`}
                    >
                      d{depth}
                    </button>
                  ))}
                </div>
                <div className="mt-2.5 flex items-center gap-3 rounded-lg border border-[#F4F4F4]/8 bg-[#101214] px-3 py-2">
                  <span className="text-[11px] text-[#A0A6AF]">Custom Depth</span>
                  <input
                    type="range"
                    aria-label="Custom Stockfish depth"
                    min={1}
                    max={22}
                    value={enginePrefs.stockfishDepth}
                    onChange={(e) =>
                      onUpdatePrefs({
                        ...enginePrefs,
                        stockfishDepth: Math.max(1, Math.min(22, Number(e.target.value) || 10)),
                      })
                    }
                    className="h-1.5 flex-1 cursor-pointer accent-[#70B58B]"
                  />
                  <span className="w-8 text-right font-mono text-xs text-[#F4F4F4]">
                    d{enginePrefs.stockfishDepth}
                  </span>
                </div>
              </div>
            ) : enginePrefs.backend === 'lc0' ? (
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold tracking-wide text-[#A0A6AF] uppercase">
                    Lc0 Neural Network Search Budget
                  </label>
                  <span className="font-mono text-[11px] text-[#70B58B]">{enginePrefs.lc0Nodes} nodes</span>
                </div>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {([4, 8, 16, 32] as const).map((nodes) => (
                    <button
                      key={nodes}
                      type="button"
                      onClick={() => onUpdatePrefs({ ...enginePrefs, lc0Nodes: nodes })}
                      className={`rounded-lg border py-2 font-mono text-xs transition-colors ${
                        enginePrefs.lc0Nodes === nodes
                          ? 'border-[#70B58B] bg-[#70B58B]/18 font-semibold text-[#70B58B]'
                          : 'border-[#F4F4F4]/10 bg-[#20242A] text-[#A0A6AF] hover:text-[#F4F4F4]'
                      }`}
                    >
                      {nodes} nodes
                    </button>
                  ))}
                </div>
                <div className="mt-2.5 flex items-center gap-3 rounded-lg border border-[#F4F4F4]/8 bg-[#101214] px-3 py-2">
                  <span className="text-[11px] text-[#A0A6AF]">Custom Nodes</span>
                  <input
                    type="range"
                    aria-label="Custom Lc0 search nodes"
                    min={1}
                    max={64}
                    value={enginePrefs.lc0Nodes}
                    onChange={(e) =>
                      onUpdatePrefs({
                        ...enginePrefs,
                        lc0Nodes: Math.max(1, Math.min(64, Number(e.target.value) || 8)),
                      })
                    }
                    className="h-1.5 flex-1 cursor-pointer accent-[#70B58B]"
                  />
                  <span className="w-10 text-right font-mono text-xs text-[#F4F4F4]">
                    {enginePrefs.lc0Nodes}n
                  </span>
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold tracking-wide text-[#A0A6AF] uppercase">
                  Lite Engine Default Depth
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {([1, 2, 3] as const).map((depth) => (
                    <button
                      key={depth}
                      type="button"
                      onClick={() => onUpdatePrefs({ ...enginePrefs, builtinDepth: depth })}
                      className={`rounded-lg border py-2 font-mono text-xs transition-colors ${
                        enginePrefs.builtinDepth === depth
                          ? 'border-[#70B58B] bg-[#70B58B]/18 font-semibold text-[#70B58B]'
                          : 'border-[#F4F4F4]/10 bg-[#20242A] text-[#A0A6AF] hover:text-[#F4F4F4]'
                      }`}
                    >
                      Depth {depth}
                    </button>
                  ))}
                </div>
              </div>
            )}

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

            <div>
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-semibold tracking-wide text-[#A0A6AF] uppercase">
                  Opponent Power / Elo Rating (vs Engine)
                </label>
                <span className="font-mono text-[11px] text-[#70B58B]">
                  {formatEloBadge(enginePrefs.elo)} · {getEloTierLabel(enginePrefs.elo)}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                {ENGINE_ELO_OPTIONS.map((opt) => (
                  <button
                    key={opt.elo}
                    type="button"
                    onClick={() => onUpdatePrefs({ ...enginePrefs, elo: opt.elo })}
                    className={`rounded-lg border py-1.5 font-mono text-xs transition-colors ${
                      enginePrefs.elo === opt.elo
                        ? 'border-[#70B58B] bg-[#70B58B]/18 font-semibold text-[#70B58B]'
                        : 'border-[#F4F4F4]/10 bg-[#20242A] text-[#A0A6AF] hover:text-[#F4F4F4]'
                    }`}
                    title={opt.label}
                  >
                    {opt.shortLabel}
                  </button>
                ))}
              </div>
              <div className="mt-2.5 flex items-center gap-3 rounded-lg border border-[#F4F4F4]/8 bg-[#101214] px-3 py-2">
                <label htmlFor="manager-custom-elo" className="shrink-0 text-[11px] text-[#A0A6AF]">
                  Custom Elo
                </label>
                <input
                  id="manager-custom-elo"
                  type="range"
                  min={MIN_CUSTOM_ELO}
                  max={MAX_CUSTOM_ELO}
                  step={25}
                  value={enginePrefs.elo}
                  onChange={(e) =>
                    onUpdatePrefs({ ...enginePrefs, elo: clampEngineElo(e.target.value) })
                  }
                  className="h-1.5 flex-1 cursor-pointer accent-[#70B58B]"
                />
                <input
                  type="number"
                  aria-label="Custom Elo rating"
                  min={MIN_CUSTOM_ELO}
                  max={MAX_CUSTOM_ELO}
                  step={25}
                  value={eloDraft}
                  onChange={(e) => {
                    const nextStr = e.target.value;
                    setEloDraft(nextStr);
                    const val = Number(nextStr);
                    if (Number.isFinite(val) && val >= MIN_CUSTOM_ELO && val <= MAX_CUSTOM_ELO) {
                      onUpdatePrefs({ ...enginePrefs, elo: clampEngineElo(val) });
                    }
                  }}
                  onBlur={() => {
                    const clamped = clampEngineElo(eloDraft, enginePrefs.elo);
                    setEloDraft(String(clamped));
                    onUpdatePrefs({ ...enginePrefs, elo: clamped });
                  }}
                  className="w-20 rounded-md border border-[#F4F4F4]/15 bg-[#181B20] px-2 py-1 text-center font-mono text-xs text-[#F4F4F4] focus:border-[#70B58B] focus:outline-none"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-[#A0A6AF]">
                Dial in any custom Elo from 400 to 3200 (Max) plus custom search depth/nodes. Analysis board always evaluates at full strength.
              </p>
            </div>
          </div>
        </section>

        {/* Native External UCI Binary Bridge */}
        <section className="rounded-xl border border-[#F4F4F4]/10 bg-[#181B20] p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Terminal className="h-5 w-5 text-[#82A9D6]" />
              <h2 className="font-display text-lg font-semibold text-[#F4F4F4]">
                Custom Native UCI Binary (Optional)
              </h2>
            </div>
            <span className="font-mono text-xs text-[#A0A6AF]">
              {isElectron ? 'Desktop IPC Ready' : 'Desktop App Only'}
            </span>
          </div>

          {isElectron ? (
            <div className="mt-3 space-y-4">
              <p className="text-sm text-[#A0A6AF]">
                Stockfish is already active by default. If you want to test an external native engine binary (such as Torch or a custom Stockfish NNUE build), select it below.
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
                Stockfish 19 WASM runs automatically in any browser with zero setup, and Lc0 v0.34 WASM runs natively inside the packaged{' '}
                <strong className="font-medium text-[#F4F4F4]">ChessCore Desktop</strong> application
                (Windows, macOS, Linux) or cross-origin isolated browser tabs. On desktop you can also attach external native UCI binaries such as Torch or GPU-accelerated Lc0 builds.
              </p>
              <div className="rounded-lg border border-[#F4F4F4]/8 bg-[#101214] p-3 font-mono text-xs text-[#A0A6AF]">
                Active Engine:{' '}
                {enginePrefs.backend === 'stockfish'
                  ? 'Stockfish 19 WASM (Built-in)'
                  : enginePrefs.backend === 'lc0'
                    ? lc0Supported
                      ? 'Lc0 v0.34 WASM (Built-in)'
                      : 'Lc0 v0.34 (Fallback to Stockfish 19 — no SharedArrayBuffer)'
                    : 'ChessCore Lite Engine'}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
