export type PieceChar = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P' | 'k' | 'q' | 'r' | 'b' | 'n' | 'p';

export interface BoardSquare {
  square: string;
  file: number;
  rank: number;
  isLight: boolean;
  piece: PieceChar | null;
}

export interface EnginePvLine {
  rank: 1 | 2 | 3;
  evalLabel: string;
  depth: number;
  moves: string;
}

export interface PreviewPly {
  ply: number;
  moveLabel: string;
  fen: string;
  lastMove?: [string, string];
  evalCp: number;
  evalLabel: string;
  depth: number;
  nodesLabel: string;
  pvLines: EnginePvLine[];
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export function parseFenBoard(fen: string): BoardSquare[] {
  const placement = fen.split(' ')[0] ?? '';
  const ranks = placement.split('/');
  if (ranks.length !== 8) {
    throw new Error(`Invalid FEN rank count: ${ranks.length}`);
  }

  const squares: BoardSquare[] = [];
  for (let rankIdx = 0; rankIdx < 8; rankIdx += 1) {
    const rankStr = ranks[rankIdx];
    const boardRank = 8 - rankIdx;
    let fileIdx = 0;

    for (const ch of rankStr) {
      if (ch >= '1' && ch <= '8') {
        const emptyCount = Number(ch);
        for (let k = 0; k < emptyCount; k += 1) {
          if (fileIdx >= 8) throw new Error(`FEN rank overflow at rank ${boardRank}`);
          squares.push({
            square: `${FILES[fileIdx]}${boardRank}`,
            file: fileIdx,
            rank: boardRank,
            isLight: (fileIdx + boardRank) % 2 === 1,
            piece: null,
          });
          fileIdx += 1;
        }
      } else {
        if (fileIdx >= 8) throw new Error(`FEN rank overflow at rank ${boardRank}`);
        squares.push({
          square: `${FILES[fileIdx]}${boardRank}`,
          file: fileIdx,
          rank: boardRank,
          isLight: (fileIdx + boardRank) % 2 === 1,
          piece: ch as PieceChar,
        });
        fileIdx += 1;
      }
    }

    if (fileIdx !== 8) {
      throw new Error(`FEN rank width mismatch at rank ${boardRank}: got ${fileIdx}`);
    }
  }

  return squares;
}

export function getEvalBarWhitePercent(evalCp: number, mateIn?: number): number {
  if (typeof mateIn === 'number' && mateIn !== 0) {
    return mateIn > 0 ? 96 : 4;
  }
  const clamped = Math.max(-800, Math.min(800, evalCp));
  const pct = 50 + (clamped / 800) * 44;
  return Math.round(pct * 10) / 10;
}

export const PREVIEW_SEQUENCE: PreviewPly[] = [
  {
    ply: 0,
    moveLabel: 'Start',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    evalCp: 22,
    evalLabel: '+0.22',
    depth: 26,
    nodesLabel: '18.4M',
    pvLines: [
      { rank: 1, evalLabel: '+0.22', depth: 26, moves: '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6' },
      { rank: 2, evalLabel: '+0.19', depth: 25, moves: '1. d4 Nf6 2. c4 e6 3. Nf3 d5 4. Nc3 Be7' },
      { rank: 3, evalLabel: '+0.14', depth: 25, moves: '1. c4 e5 2. Nc3 Nf6 3. Nf3 Nc6 4. g3' },
    ],
  },
  {
    ply: 1,
    moveLabel: '1. e4',
    fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
    lastMove: ['e2', 'e4'],
    evalCp: 24,
    evalLabel: '+0.24',
    depth: 27,
    nodesLabel: '21.2M',
    pvLines: [
      { rank: 1, evalLabel: '+0.24', depth: 27, moves: '1... e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6' },
      { rank: 2, evalLabel: '+0.27', depth: 26, moves: '1... c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6' },
      { rank: 3, evalLabel: '+0.31', depth: 26, moves: '1... e6 2. d4 d5 3. Nc3 Bb4 4. e5 c5' },
    ],
  },
  {
    ply: 2,
    moveLabel: '1... e5',
    fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
    lastMove: ['e7', 'e5'],
    evalCp: 26,
    evalLabel: '+0.26',
    depth: 27,
    nodesLabel: '22.8M',
    pvLines: [
      { rank: 1, evalLabel: '+0.26', depth: 27, moves: '2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O' },
      { rank: 2, evalLabel: '+0.12', depth: 26, moves: '2. Bc4 Nf6 3. d3 Nc6 4. Nf3 Bc5 5. O-O' },
      { rank: 3, evalLabel: '+0.04', depth: 26, moves: '2. Nc3 Nf6 3. f4 d5 4. fxe5 Nxe4' },
    ],
  },
  {
    ply: 3,
    moveLabel: '2. Nf3',
    fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',
    lastMove: ['g1', 'f3'],
    evalCp: 25,
    evalLabel: '+0.25',
    depth: 28,
    nodesLabel: '24.6M',
    pvLines: [
      { rank: 1, evalLabel: '+0.25', depth: 28, moves: '2... Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7' },
      { rank: 2, evalLabel: '+0.32', depth: 27, moves: '2... Nf6 3. Nxe5 d6 4. Nf3 Nxe4 5. d4' },
      { rank: 3, evalLabel: '+0.61', depth: 27, moves: '2... d6 3. d4 exd4 4. Nxd4 Nf6 5. Nc3' },
    ],
  },
  {
    ply: 4,
    moveLabel: '2... Nc6',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
    lastMove: ['b8', 'c6'],
    evalCp: 28,
    evalLabel: '+0.28',
    depth: 28,
    nodesLabel: '26.1M',
    pvLines: [
      { rank: 1, evalLabel: '+0.28', depth: 28, moves: '3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1' },
      { rank: 2, evalLabel: '+0.21', depth: 27, moves: '3. Bc4 Bc5 4. c3 Nf6 5. d3 d6 6. O-O' },
      { rank: 3, evalLabel: '+0.18', depth: 27, moves: '3. d4 exd4 4. Nxd4 Bc5 5. Be3 Qf6' },
    ],
  },
  {
    ply: 5,
    moveLabel: '3. Bb5',
    fen: 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    lastMove: ['f1', 'b5'],
    evalCp: 29,
    evalLabel: '+0.29',
    depth: 29,
    nodesLabel: '28.9M',
    pvLines: [
      { rank: 1, evalLabel: '+0.29', depth: 29, moves: '3... a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5' },
      { rank: 2, evalLabel: '+0.24', depth: 28, moves: '3... Nf6 4. O-O Nxe4 5. d4 Nd6 6. Bxc6' },
      { rank: 3, evalLabel: '+0.42', depth: 28, moves: '3... Bc5 4. c3 Nf6 5. d4 exd4 6. e5' },
    ],
  },
  {
    ply: 6,
    moveLabel: '3... a6',
    fen: 'r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4',
    lastMove: ['a7', 'a6'],
    evalCp: 31,
    evalLabel: '+0.31',
    depth: 29,
    nodesLabel: '30.5M',
    pvLines: [
      { rank: 1, evalLabel: '+0.31', depth: 29, moves: '4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3' },
      { rank: 2, evalLabel: '+0.15', depth: 28, moves: '4. Bxc6 dxc6 5. O-O f6 6. d4 exd4' },
      { rank: 3, evalLabel: '-0.12', depth: 27, moves: '4. Bc4 Nf6 5. d3 Bc5 6. O-O d6' },
    ],
  },
  {
    ply: 7,
    moveLabel: '4. Ba4',
    fen: 'r1bqkbnr/1ppp1ppp/p1n5/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 1 4',
    lastMove: ['b5', 'a4'],
    evalCp: 30,
    evalLabel: '+0.30',
    depth: 30,
    nodesLabel: '33.7M',
    pvLines: [
      { rank: 1, evalLabel: '+0.30', depth: 30, moves: '4... Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 O-O' },
      { rank: 2, evalLabel: '+0.41', depth: 29, moves: '4... d6 5. O-O Bd7 6. c3 g6 7. d4' },
      { rank: 3, evalLabel: '+0.48', depth: 29, moves: '4... b5 5. Bb3 Na5 6. O-O d6 7. d4' },
    ],
  },
  {
    ply: 8,
    moveLabel: '4... Nf6',
    fen: 'r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 5',
    lastMove: ['g8', 'f6'],
    evalCp: 33,
    evalLabel: '+0.33',
    depth: 31,
    nodesLabel: '37.2M',
    pvLines: [
      { rank: 1, evalLabel: '+0.33', depth: 31, moves: '5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O' },
      { rank: 2, evalLabel: '+0.19', depth: 30, moves: '5. d3 b5 6. Bb3 Be7 7. a4 Bb7 8. O-O' },
      { rank: 3, evalLabel: '+0.14', depth: 30, moves: '5. Qe2 b5 6. Bb3 Be7 7. c3 O-O 8. d4' },
    ],
  },
  {
    ply: 9,
    moveLabel: '5. O-O',
    fen: 'r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 3 5',
    lastMove: ['e1', 'g1'],
    evalCp: 34,
    evalLabel: '+0.34',
    depth: 31,
    nodesLabel: '39.4M',
    pvLines: [
      { rank: 1, evalLabel: '+0.34', depth: 31, moves: '5... Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O' },
      { rank: 2, evalLabel: '+0.27', depth: 30, moves: '5... Nxe4 6. d4 b5 7. Bb3 d5 8. dxe5' },
      { rank: 3, evalLabel: '+0.44', depth: 30, moves: '5... b5 6. Bb3 Bb7 7. d3 Be7 8. Nc3' },
    ],
  },
  {
    ply: 10,
    moveLabel: '5... Be7',
    fen: 'r1bqk2r/1pppbppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1 w kq - 4 6',
    lastMove: ['f8', 'e7'],
    evalCp: 35,
    evalLabel: '+0.35',
    depth: 32,
    nodesLabel: '42.0M',
    pvLines: [
      { rank: 1, evalLabel: '+0.35', depth: 32, moves: '6. Re1 b5 7. Bb3 d6 8. c3 O-O 9. h3 Na5' },
      { rank: 2, evalLabel: '+0.24', depth: 31, moves: '6. d3 b5 7. Bb3 d6 8. a4 Bd7 9. Nc3' },
      { rank: 3, evalLabel: '+0.18', depth: 31, moves: '6. Bxc6 dxc6 7. d3 Nd7 8. Nbd2 O-O' },
    ],
  },
];
