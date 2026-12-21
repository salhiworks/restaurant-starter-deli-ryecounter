// The now-serving sign: a black enamel box with a red dot-matrix display, like the one over
// every deli counter. It shows only what the engine says (the pickup time, when ordering opens,
// an order's code); the words printed on its housing are real text, and the lit characters
// are said again in words for screen readers. Drawing only: no animation, no blinking.
import type { ReactNode } from 'react';

/** 5 × 7 dot characters, top row first ('#' lit). Anything missing is drawn as a space. */
const GLYPHS: Record<string, string> = {
  A: '.###.#...##...#######...##...##...#', B: '####.#...##...#####.#...##...#####.', C: '.###.#...##....#....#....#...#.###.',
  D: '###..#..#.#...##...##...##..#.###..', E: '######....#....####.#....#....#####', F: '######....#....####.#....#....#....',
  G: '.###.#...##....#.####...##...#.####', H: '#...##...##...#######...##...##...#', I: '.###...#....#....#....#....#...###.',
  J: '..###...#....#....#....#.#..#..##..', K: '#...##..#.#.#..##...#.#..#..#.#...#', L: '#....#....#....#....#....#....#####',
  M: '#...###.###.#.##.#.##...##...##...#', N: '#...##...###..##.#.##..###...##...#', O: '.###.#...##...##...##...##...#.###.',
  P: '####.#...##...#####.#....#....#....', Q: '.###.#...##...##...##.#.##..#..##.#', R: '####.#...##...#####.#.#..#..#.#...#',
  S: '.#####....#.....###.....#....#####.', T: '#####..#....#....#....#....#....#..', U: '#...##...##...##...##...##...#.###.',
  V: '#...##...##...##...##...#.#.#...#..', W: '#...##...##...##.#.##.#.##.#.#.#.#.', X: '#...##...#.#.#...#...#.#.#...##...#',
  Y: '#...##...#.#.#...#....#....#....#..', Z: '#####....#...#...#...#...#....#####',
  0: '.###.#...##..###.#.###..##...#.###.', 1: '..#...##....#....#....#....#...###.', 2: '.###.#...#....#...#...#...#...#####',
  3: '#####...#...#.....#.....##...#.###.', 4: '...#...##..#.#.#..#.#####...#....#.', 5: '######....####.....#....##...#.###.',
  6: '..##..#...#....####.#...##...#.###.', 7: '#####....#...#...#...#....#....#...', 8: '.###.#...##...#.###.#...##...#.###.',
  9: '.###.#...##...#.####....#...#..##..',
  ':': '......##...##........##...##.......', '-': '................###................', '.': '..........................##...##..',
  '/': '.........#...#...#...#...#.........', '#': '.#.#.#####.#.#..#.#.#####.#.#......',
};

const PITCH = 10; // one dot cell, in SVG units
const R = 3.6; // dot radius
const GAP = 1; // empty columns between characters

function dotPath(cells: [number, number][]) {
  // One path for many dots: each a circle drawn as two arcs.
  return cells.map(([x, y]) => {
    const cx = x * PITCH + PITCH / 2, cy = y * PITCH + PITCH / 2;
    return `M${cx - R} ${cy}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0`;
  }).join('');
}

/** The lit characters, drawn as dots. `cells` pads the display to a fixed number of characters. */
export function Led({ text, cells = 0, dim = false }: { text: string; cells?: number; dim?: boolean }) {
  const chars = text.toUpperCase().split('');
  const count = Math.max(chars.length, cells);
  const lead = Math.floor((count - chars.length) / 2);
  const cols = count * (5 + GAP) - GAP;
  const on: [number, number][] = [];
  const off: [number, number][] = [];
  for (let i = 0; i < count; i++) {
    const glyph = GLYPHS[chars[i - lead] ?? ' '] ?? '';
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 5; x++) (glyph[y * 5 + x] === '#' ? on : off).push([i * (5 + GAP) + x, y]);
    }
  }
  return (
    <svg className={`led${dim ? ' is-dim' : ''}`} viewBox={`0 0 ${cols * PITCH} ${7 * PITCH}`} style={{ ['--cols' as string]: cols }} data-text={text.toUpperCase()} aria-hidden="true" focusable="false">
      <path className="led-off" d={dotPath(off)} />
      <path className="led-on" d={dotPath(on)} />
    </svg>
  );
}

/**
 * The sign: words printed on the housing (`label`), the lit display (`text`), and the same
 * display said in words (`spoken`). `lit` marks the moment the sign is calling you (ready).
 */
export function Sign({ label, text, spoken, cells, dim = false, lit = false, className = '', children }: {
  label: string; text: string; spoken: string; cells?: number; dim?: boolean; lit?: boolean; className?: string; children?: ReactNode;
}) {
  return (
    <div className={`sign${lit ? ' is-lit' : ''}${dim ? ' is-dim' : ''}${className ? ` ${className}` : ''}`}>
      <p className="sign-label">{label}</p>
      <p className="sign-face">
        <Led text={text} cells={cells} dim={dim} />
        <span className="sr-only sign-text">{spoken}</span>
      </p>
      {children}
    </div>
  );
}
