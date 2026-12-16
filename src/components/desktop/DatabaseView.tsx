import React, { useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { Download, FileUp, Play, RotateCcw, Search, Trash2, Upload } from 'lucide-react';
import type { SavedGameRecord } from '../../engine/openingsAndGames';

interface DatabaseViewProps {
  games: SavedGameRecord[];
  onImportGame: (game: SavedGameRecord) => void;
  onDeleteGame: (id: string) => void;
  onResetSamples: () => void;
  onOpenInAnalysis: (game: SavedGameRecord) => void;
}

type ResultFilter = 'all' | '1-0' | '1/2-1/2' | '0-1';

export function DatabaseView({
  games,
  onImportGame,
  onDeleteGame,
  onResetSamples,
  onOpenInAnalysis,
}: DatabaseViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [resultFilter, setResultFilter] = useState<ResultFilter>('all');
  const [showImport, setShowImport] = useState(false);
  const [pgnInput, setPgnInput] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return games.filter((g) => {
      if (resultFilter !== 'all' && g.result !== resultFilter) return false;
      if (!q) return true;
      return (
        g.white.toLowerCase().includes(q) ||
        g.black.toLowerCase().includes(q) ||
        g.event.toLowerCase().includes(q) ||
        g.eco.toLowerCase().includes(q)
      );
    });
  }, [games, searchQuery, resultFilter]);

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = pgnInput.trim();
    if (!trimmed) {
      setImportError('Paste a valid PGN game or select a .pgn file.');
      return;
    }

    try {
      const parser = new Chess();
      parser.loadPgn(trimmed);
      const headers = parser.getHeaders();
      const rawResult = headers.Result;
      const result: SavedGameRecord['result'] =
        rawResult === '1-0' || rawResult === '0-1' || rawResult === '1/2-1/2' ? rawResult : '*';

      onImportGame({
        id: `pgn-${Date.now()}`,
        white: headers.White || 'White Player',
        black: headers.Black || 'Black Player',
        event: headers.Event || 'Imported PGN',
        date: headers.Date || new Date().toISOString().slice(0, 10).replace(/-/g, '.'),
        eco: headers.ECO || 'A00',
        result,
        pgn: parser.pgn(),
      });

      setPgnInput('');
      setImportError(null);
      setShowImport(false);
    } catch {
      setImportError('Unable to parse PGN. Ensure moves use standard algebraic notation.');
    }
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setPgnInput(text);
    setImportError(null);
  };

  const handleDownloadGame = (game: SavedGameRecord) => {
    const blob = new Blob([game.pgn], { type: 'application/x-chess-pgn;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${game.white.replace(/\s+/g, '_')}-vs-${game.black.replace(/\s+/g, '_')}.pgn`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F4F4F4]/10 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#F4F4F4]">
            Local PGN Database
          </h1>
          <p className="mt-1 text-sm text-[#A0A6AF]">
            Search, import, export, and analyze PGN games stored offline in your browser workspace.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onResetSamples}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#F4F4F4]/12 bg-[#181B20] px-3.5 py-2 text-xs font-medium text-[#A0A6AF] transition-colors hover:border-[#F4F4F4]/25 hover:text-[#F4F4F4]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restore Samples</span>
          </button>
          <button
            type="button"
            onClick={() => setShowImport((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#70B58B] px-4 py-2 text-xs font-semibold text-[#101214] transition-colors hover:bg-[#82C49B]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import PGN</span>
          </button>
        </div>
      </div>

      {showImport && (
        <form
          onSubmit={handleImportSubmit}
          className="mt-5 rounded-xl border border-[#70B58B]/35 bg-[#181B20] p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-[#F4F4F4]">Import PGN Game</h2>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#F4F4F4]/15 bg-[#20242A] px-3 py-1.5 text-xs font-medium text-[#F4F4F4] hover:border-[#F4F4F4]/30">
              <FileUp className="h-3.5 w-3.5 text-[#82A9D6]" />
              <span>Choose .pgn File</span>
              <input type="file" accept=".pgn,.txt" onChange={handleFilePick} className="sr-only" />
            </label>
          </div>
          <textarea
            rows={5}
            value={pgnInput}
            onChange={(e) => {
              setPgnInput(e.target.value);
              setImportError(null);
            }}
            placeholder='[Event "Casual Game"]&#10;[White "Player A"]&#10;[Black "Player B"]&#10;&#10;1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 1-0'
            className="mt-3 w-full rounded-lg border border-[#F4F4F4]/12 bg-[#101214] p-3 font-mono text-xs text-[#F4F4F4] placeholder-[#A0A6AF]/50 focus:border-[#70B58B] focus:outline-none"
          />
          {importError && <p className="mt-2 text-xs text-[#E06C75]">{importError}</p>}
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowImport(false)}
              className="rounded-lg border border-[#F4F4F4]/12 bg-[#20242A] px-3.5 py-1.5 text-xs font-medium text-[#A0A6AF]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#70B58B] px-4 py-1.5 text-xs font-semibold text-[#101214] hover:bg-[#82C49B]"
            >
              Save to Database
            </button>
          </div>
        </form>
      )}

      {/* Filters Bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[240px] flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#A0A6AF]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search players, event, or ECO…"
            className="w-full rounded-lg border border-[#F4F4F4]/12 bg-[#181B20] py-2 pr-3 pl-9 text-sm text-[#F4F4F4] placeholder-[#A0A6AF] focus:border-[#70B58B] focus:outline-none"
          />
        </div>

        <div className="inline-flex rounded-lg border border-[#F4F4F4]/10 bg-[#181B20] p-0.5">
          {(['all', '1-0', '1/2-1/2', '0-1'] as ResultFilter[]).map((res) => (
            <button
              key={res}
              type="button"
              onClick={() => setResultFilter(res)}
              className={`rounded-md px-3 py-1.5 font-mono text-xs transition-colors ${
                resultFilter === res
                  ? 'bg-[#20242A] font-semibold text-[#F4F4F4]'
                  : 'text-[#A0A6AF] hover:text-[#F4F4F4]'
              }`}
            >
              {res === 'all' ? 'All Results' : res}
            </button>
          ))}
        </div>
      </div>

      {/* Games Table */}
      <div className="mt-5 overflow-hidden rounded-xl border border-[#F4F4F4]/10 bg-[#181B20]">
        {filteredGames.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-[#A0A6AF]">
            No PGN games match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#F4F4F4]/10 bg-[#101214]/60 text-xs font-semibold tracking-wide text-[#A0A6AF] uppercase">
                  <th className="px-4 py-3">White vs Black</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">ECO</th>
                  <th className="px-4 py-3">Result</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F4F4]/8">
                {filteredGames.map((game) => (
                  <tr key={game.id} className="transition-colors hover:bg-[#20242A]/60">
                    <td className="px-4 py-3 font-medium text-[#F4F4F4]">
                      {game.white} <span className="text-[#A0A6AF]">vs</span> {game.black}
                    </td>
                    <td className="px-4 py-3 text-[#A0A6AF]">{game.event}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#82A9D6]">{game.eco}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#F4F4F4] tabular-nums">
                      {game.result}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#A0A6AF] tabular-nums">
                      {game.date}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenInAnalysis(game)}
                          className="inline-flex items-center gap-1 rounded-md bg-[#70B58B] px-2.5 py-1.5 text-xs font-semibold text-[#101214] transition-colors hover:bg-[#82C49B]"
                        >
                          <Play className="h-3 w-3" />
                          <span>Open in Analysis</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Download PGN for ${game.white} vs ${game.black}`}
                          onClick={() => handleDownloadGame(game)}
                          className="rounded-md border border-[#F4F4F4]/12 bg-[#20242A] p-1.5 text-[#A0A6AF] hover:text-[#F4F4F4]"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${game.white} vs ${game.black}`}
                          onClick={() => onDeleteGame(game.id)}
                          className="rounded-md border border-[#F4F4F4]/12 bg-[#20242A] p-1.5 text-[#A0A6AF] hover:border-[#E06C75]/50 hover:text-[#E06C75]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
