export interface SavedGameRecord {
  id: string;
  white: string;
  black: string;
  event: string;
  date: string;
  eco: string;
  result: '1-0' | '0-1' | '1/2-1/2' | '*';
  pgn: string;
}

export interface OpeningLine {
  eco: string;
  name: string;
  side: 'White' | 'Black';
  moves: string[];
  description: string;
  stats: { whiteWin: number; draw: number; blackWin: number };
}

export const SAMPLE_GAMES: SavedGameRecord[] = [
  {
    id: 'sample-ruy-lopez',
    white: 'Paul Morphy',
    black: 'Adolf Anderssen',
    event: 'Casual Match, Paris',
    date: '1858.12.22',
    eco: 'C84',
    result: '1-0',
    pgn: `[Event "Casual Match, Paris"]
[Site "Paris FRA"]
[Date "1858.12.22"]
[White "Paul Morphy"]
[Black "Adolf Anderssen"]
[Result "1-0"]
[ECO "C84"]

1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. d4 exd4 7. e5 Ne4 8. Nxd4 O-O 9. Nf5 d5 10. Bxc6 bxc6 11. Nxe7+ Qxe7 12. Re1 Qh4 13. Be3 f6 14. f3 Ng5 15. Bxg5 Qxg5 16. e6 Re8 17. Qd4 Bxe6 18. Nc3 Bh3 19. Qf2 1-0`,
  },
  {
    id: 'sample-opera-game',
    white: 'Paul Morphy',
    black: 'Duke Karl / Count Isouard',
    event: 'Paris Opera House',
    date: '1858.11.02',
    eco: 'C41',
    result: '1-0',
    pgn: `[Event "Paris Opera House"]
[Site "Paris FRA"]
[Date "1858.11.02"]
[White "Paul Morphy"]
[Black "Duke Karl / Count Isouard"]
[Result "1-0"]
[ECO "C41"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`,
  },
  {
    id: 'sample-sicilian-najdorf',
    white: 'Garry Kasparov',
    black: 'Veselin Topalov',
    event: 'Wijk aan Zee',
    date: '1999.01.20',
    eco: 'B07',
    result: '1-0',
    pgn: `[Event "Wijk aan Zee"]
[Site "Wijk aan Zee NED"]
[Date "1999.01.20"]
[White "Garry Kasparov"]
[Black "Veselin Topalov"]
[Result "1-0"]
[ECO "B07"]

1. e4 d6 2. d4 Nf6 3. Nc3 g6 4. Be3 Bg7 5. Qd2 c6 6. f3 b5 7. Nge2 Nbd7 8. Bh6 Bxh6 9. Qxh6 Bb7 10. a3 e5 11. O-O-O Qe7 12. Kb1 a6 13. Nc1 O-O-O 14. Nb3 exd4 15. Rxd4 c5 16. Rd1 Nb6 17. g3 Kb8 18. Na5 Ba8 19. Bh3 d5 20. Qf4+ Ka7 21. Rhe1 d4 22. Nd5 Nbxd5 23. exd5 Qd6 24. Rxd4 cxd4 25. Re7+ Kb6 26. Qxd4+ Kxa5 27. b4+ Ka4 28. Qc3 Qxd5 29. Ra7 Bb7 30. Rxb7 Qc4 31. Qxf6 Kxa3 32. Qxa6+ Kxb4 33. c3+ Kxc3 34. Qa1+ Kd2 35. Qb2+ Kd1 36. Bf1 Rd2 37. Rd7 Rxd7 38. Bxc4 bxc4 39. Qxh8 Rd3 40. Qa8 c3 41. Qa4+ Ke1 42. f4 f5 43. Kc1 Rd2 44. Qa7 1-0`,
  },
  {
    id: 'sample-qgd-classical',
    white: 'Jose Raul Capablanca',
    black: 'Alexander Alekhine',
    event: 'World Championship Match',
    date: '1927.10.05',
    eco: 'D63',
    result: '1/2-1/2',
    pgn: `[Event "World Championship Match"]
[Site "Buenos Aires ARG"]
[Date "1927.10.05"]
[White "Jose Raul Capablanca"]
[Black "Alexander Alekhine"]
[Result "1/2-1/2"]
[ECO "D63"]

1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Nbd7 5. e3 Be7 6. Nf3 O-O 7. Rc1 c6 8. Bd3 dxc4 9. Bxc4 Nd5 10. Bxe7 Qxe7 11. O-O Nxc3 12. Rxc3 e5 13. dxe5 Nxe5 14. Nxe5 Qxe5 15. f4 Qe7 1/2-1/2`,
  },
];

export const OPENING_REPERTOIRE_LINES: OpeningLine[] = [
  {
    eco: 'C84',
    name: 'Ruy Lopez — Closed Defense',
    side: 'White',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7'],
    description: 'Classical Spanish battle for central control with d4 or Re1 preparation.',
    stats: { whiteWin: 41, draw: 36, blackWin: 23 },
  },
  {
    eco: 'C50',
    name: 'Italian Game — Giuoco Piano',
    side: 'White',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3'],
    description: 'Flexible positional structure targeting central d4 expansion.',
    stats: { whiteWin: 39, draw: 35, blackWin: 26 },
  },
  {
    eco: 'D37',
    name: 'Queen’s Gambit Declined',
    side: 'White',
    moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Nf3', 'Be7', 'Bf4'],
    description: 'Solid 1. d4 repertoire pressing on the queenside and c-file.',
    stats: { whiteWin: 38, draw: 41, blackWin: 21 },
  },
  {
    eco: 'B90',
    name: 'Sicilian Defense — Najdorf',
    side: 'Black',
    moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6'],
    description: 'Dynamic asymmetrical counterattack controlling b5 and preparing ...e5 or ...e6.',
    stats: { whiteWin: 35, draw: 33, blackWin: 32 },
  },
  {
    eco: 'C02',
    name: 'French Defense — Advance',
    side: 'Black',
    moves: ['e4', 'e6', 'd4', 'd5', 'e5', 'c5', 'c3', 'Nc6', 'Nf3', 'Qb6'],
    description: 'Immediate counter-pressure against White’s d4 base.',
    stats: { whiteWin: 34, draw: 32, blackWin: 34 },
  },
  {
    eco: 'E60',
    name: 'King’s Indian Defense',
    side: 'Black',
    moves: ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6', 'Nf3', 'O-O'],
    description: 'Hypermodern setup yielding space before striking with ...e5 or ...c5.',
    stats: { whiteWin: 37, draw: 29, blackWin: 34 },
  },
];

export function detectOpeningName(sanHistory: string[]): { eco: string; name: string } {
  const joined = sanHistory.join(' ');
  let bestMatch: OpeningLine | null = null;
  let bestLen = 0;

  for (const line of OPENING_REPERTOIRE_LINES) {
    const prefix = line.moves.slice(0, Math.min(line.moves.length, sanHistory.length)).join(' ');
    if (prefix && joined.startsWith(prefix) && line.moves.length >= bestLen) {
      const matchedCount = line.moves.filter((m, idx) => sanHistory[idx] === m).length;
      if (matchedCount >= 2 && matchedCount > bestLen) {
        bestLen = matchedCount;
        bestMatch = line;
      }
    }
  }

  if (bestMatch) {
    return { eco: bestMatch.eco, name: bestMatch.name };
  }
  if (sanHistory[0] === 'e4') return { eco: 'B00', name: 'King’s Pawn Opening' };
  if (sanHistory[0] === 'd4') return { eco: 'A40', name: 'Queen’s Pawn Opening' };
  if (sanHistory[0] === 'c4') return { eco: 'A10', name: 'English Opening' };
  if (sanHistory[0] === 'Nf3') return { eco: 'A04', name: 'Réti Opening' };
  return { eco: 'A00', name: 'Starting Position' };
}
