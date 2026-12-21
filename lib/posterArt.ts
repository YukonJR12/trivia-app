import type { Film, Motif } from "@/data/films";

/**
 * Original posters, drawn in code. One bold symbol per film, the title and the year.
 * Nothing here is taken from the real posters.
 */

export const POSTER_PX = { width: 600, height: 900 };

export type PosterFonts = {
  /** CSS font-family for titles (Bodoni Moda). */
  display: string;
  /** CSS font-family for labels (Jost). */
  label: string;
};

const BLACK = "#0A0A0B";
const IVORY = "#F3EBDD";
const GOLD = "#C8A662";
const RED = "#8E1B22";

type Mood = {
  name: string;
  bg: string;
  /** Title and rules. */
  ink: string;
  /** Main symbol colour. */
  a: string;
  /** Second symbol colour. */
  b: string;
};

/** Each decade has its own mood, all from the same four colours. */
const MOODS: Record<number, Mood> = {
  1960: { name: "The Sixties", bg: IVORY, ink: BLACK, a: BLACK, b: "#A8853F" },
  1970: { name: "The Seventies", bg: GOLD, ink: BLACK, a: BLACK, b: IVORY },
  1980: { name: "The Eighties", bg: RED, ink: IVORY, a: GOLD, b: IVORY },
  1990: { name: "The Nineties", bg: "#111113", ink: GOLD, a: IVORY, b: GOLD },
  2000: { name: "The Noughties", bg: IVORY, ink: RED, a: RED, b: BLACK },
  2010: { name: "The Twenty-Tens", bg: "#111113", ink: IVORY, a: GOLD, b: IVORY },
  2020: { name: "The Twenties", bg: RED, ink: IVORY, a: IVORY, b: BLACK },
};

type Ctx = CanvasRenderingContext2D;
type Draw = (c: Ctx, m: Mood) => void;

const poly = (c: Ctx, pts: number[], fill: string) => {
  c.beginPath();
  for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
};
const disc = (c: Ctx, x: number, y: number, r: number, fill: string) => {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
};
const box = (c: Ctx, x: number, y: number, w: number, h: number, fill: string | CanvasGradient) => {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
};
const line = (c: Ctx, pts: number[], stroke: string, width: number) => {
  c.beginPath();
  for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.stroke();
};

/** Symbols are drawn in a square from -1 to 1, y pointing down. */
const SYMBOLS: Record<Motif, Draw> = {
  // Dr. No: a sun over a calm sea.
  sun: (c, m) => {
    disc(c, 0, -0.25, 0.55, m.b);
    box(c, -1, 0.4, 2, 0.09, m.a);
    box(c, -0.78, 0.6, 1.56, 0.09, m.a);
    box(c, -0.5, 0.8, 1, 0.09, m.a);
  },
  // From Russia with Love: an onion dome.
  dome: (c, m) => {
    c.beginPath();
    c.moveTo(0, -1);
    c.bezierCurveTo(0.1, -0.6, 0.78, -0.35, 0.62, 0.15);
    c.bezierCurveTo(0.52, 0.4, 0.3, 0.45, 0.3, 0.55);
    c.lineTo(-0.3, 0.55);
    c.bezierCurveTo(-0.3, 0.45, -0.52, 0.4, -0.62, 0.15);
    c.bezierCurveTo(-0.78, -0.35, -0.1, -0.6, 0, -1);
    c.fillStyle = m.a;
    c.fill();
    box(c, -0.42, 0.6, 0.84, 0.1, m.b);
    box(c, -0.3, 0.75, 0.6, 0.22, m.a);
  },
  // Goldfinger: a gold bar.
  bar: (c, m) => {
    poly(c, [-0.95, 0.5, 0.95, 0.5, 0.68, -0.08, -0.68, -0.08], m.b);
    c.globalAlpha = 0.6;
    poly(c, [-0.68, -0.08, 0.68, -0.08, 0.5, -0.42, -0.5, -0.42], m.b);
    c.globalAlpha = 1;
    line(c, [-0.3, 0.22, 0.3, 0.22], m.bg, 0.07);
  },
  // Thunderball: a bolt.
  bolt: (c, m) => {
    poly(c, [0.2, -1, -0.55, 0.12, -0.05, 0.12, -0.3, 1, 0.58, -0.22, 0.06, -0.22, 0.45, -1], m.a);
    line(c, [-0.9, 0.9, -0.5, 0.9], m.b, 0.06);
    line(c, [0.1, 0.9, 0.9, 0.9], m.b, 0.06);
  },
  // You Only Live Twice: two lives, overlapping.
  twin: (c, m) => {
    disc(c, -0.32, 0, 0.56, m.a);
    c.globalAlpha = 0.9;
    disc(c, 0.32, 0, 0.56, m.b);
    c.globalAlpha = 1;
  },
  // On Her Majesty's Secret Service: a crown.
  crown: (c, m) => {
    poly(c, [-0.8, 0.5, 0.8, 0.5, 0.9, -0.4, 0.45, 0.05, 0, -0.62, -0.45, 0.05, -0.9, -0.4], m.a);
    box(c, -0.8, 0.6, 1.6, 0.15, m.b);
    disc(c, -0.9, -0.48, 0.09, m.b);
    disc(c, 0.9, -0.48, 0.09, m.b);
    disc(c, 0, -0.72, 0.1, m.b);
  },
  // Diamonds Are Forever: a cut diamond.
  diamond: (c, m) => {
    poly(c, [-0.55, -0.6, 0.55, -0.6, 0.95, -0.2, 0, 0.9, -0.95, -0.2], m.a);
    line(c, [-0.95, -0.2, 0.95, -0.2], m.b, 0.035);
    line(c, [-0.3, -0.6, -0.45, -0.2, 0, 0.9], m.b, 0.035);
    line(c, [0.3, -0.6, 0.45, -0.2, 0, 0.9], m.b, 0.035);
  },
  // Live and Let Die: a flame.
  flame: (c, m) => {
    const flame = (fill: string) => {
      c.beginPath();
      c.moveTo(0, -1);
      c.bezierCurveTo(0.2, -0.5, 0.7, -0.2, 0.6, 0.35);
      c.bezierCurveTo(0.55, 0.8, 0.2, 1, 0, 1);
      c.bezierCurveTo(-0.2, 1, -0.55, 0.8, -0.6, 0.35);
      c.bezierCurveTo(-0.7, -0.1, -0.25, -0.3, 0, -1);
      c.fillStyle = fill;
      c.fill();
    };
    flame(m.a);
    c.save();
    c.translate(0, 0.5);
    c.scale(0.45, 0.45);
    flame(m.b);
    c.restore();
  },
  // The Man with the Golden Gun: a single bullet.
  bullet: (c, m) => {
    c.beginPath();
    c.moveTo(-0.32, 0.55);
    c.lineTo(-0.32, -0.3);
    c.bezierCurveTo(-0.32, -0.75, -0.1, -1, 0, -1);
    c.bezierCurveTo(0.1, -1, 0.32, -0.75, 0.32, -0.3);
    c.lineTo(0.32, 0.55);
    c.closePath();
    c.fillStyle = m.a;
    c.fill();
    box(c, -0.38, 0.62, 0.76, 0.2, m.b);
    box(c, -0.32, 0.88, 0.64, 0.09, m.a);
  },
  // The Spy Who Loved Me: a heart.
  heart: (c, m) => {
    c.beginPath();
    c.moveTo(0, 0.8);
    c.bezierCurveTo(-1.3, -0.1, -0.75, -1.05, 0, -0.45);
    c.bezierCurveTo(0.75, -1.05, 1.3, -0.1, 0, 0.8);
    c.fillStyle = m.a;
    c.fill();
    line(c, [-0.6, 0.98, 0.6, 0.98], m.b, 0.05);
  },
  // Moonraker: a body in orbit.
  orbit: (c, m) => {
    disc(c, 0, 0, 0.5, m.a);
    c.beginPath();
    c.ellipse(0, 0, 1, 0.32, -0.4, 0, Math.PI * 2);
    c.strokeStyle = m.b;
    c.lineWidth = 0.06;
    c.stroke();
    disc(c, 0.8, -0.44, 0.1, m.b);
  },
  // For Your Eyes Only: a keyhole.
  keyhole: (c, m) => {
    disc(c, 0, 0, 0.95, m.a);
    disc(c, 0, -0.22, 0.27, m.bg);
    poly(c, [-0.14, -0.08, 0.14, -0.08, 0.3, 0.6, -0.3, 0.6], m.bg);
  },
  // Octopussy: eight arms.
  arms: (c, m) => {
    for (let i = 0; i < 8; i++) {
      const x = -0.42 + i * 0.12;
      c.beginPath();
      c.moveTo(x, 0);
      c.quadraticCurveTo(x * 2.3, 0.5, x * 2.6 + (i % 2 ? 0.12 : -0.12), 0.98);
      c.strokeStyle = m.a;
      c.lineWidth = 0.09;
      c.lineCap = "round";
      c.stroke();
    }
    disc(c, 0, -0.3, 0.48, m.a);
    disc(c, -0.17, -0.3, 0.06, m.b);
    disc(c, 0.17, -0.3, 0.06, m.b);
  },
  // A View to a Kill: a tall tower.
  tower: (c, m) => {
    line(c, [-0.6, 1, 0, -1, 0.6, 1], m.a, 0.13);
    box(c, -0.26, 0.1, 0.52, 0.1, m.b);
    box(c, -0.42, 0.56, 0.84, 0.1, m.b);
  },
  // The Living Daylights: first light.
  rays: (c, m) => {
    for (let i = 0; i < 7; i++) {
      const t = Math.PI + (i * Math.PI) / 6;
      line(
        c,
        [Math.cos(t) * 0.62, 0.6 + Math.sin(t) * 0.62, Math.cos(t) * 1.1, 0.6 + Math.sin(t) * 1.1],
        m.b,
        0.08,
      );
    }
    c.beginPath();
    c.arc(0, 0.6, 0.45, Math.PI, 0);
    c.fillStyle = m.a;
    c.fill();
    box(c, -1, 0.62, 2, 0.07, m.a);
  },
  // Licence to Kill: an official seal.
  seal: (c, m) => {
    const pts: number[] = [];
    for (let i = 0; i < 32; i++) {
      const r = i % 2 ? 0.8 : 0.96;
      const t = (i * Math.PI) / 16;
      pts.push(Math.cos(t) * r, Math.sin(t) * r);
    }
    poly(c, pts, m.a);
    disc(c, 0, 0, 0.58, m.b);
    const star: number[] = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.17 : 0.42;
      const t = -Math.PI / 2 + (i * Math.PI) / 5;
      star.push(Math.cos(t) * r, Math.sin(t) * r);
    }
    poly(c, star, m.bg);
  },
  // GoldenEye: an eye with a golden iris.
  eye: (c, m) => {
    c.beginPath();
    c.moveTo(-1, 0);
    c.quadraticCurveTo(0, -0.9, 1, 0);
    c.quadraticCurveTo(0, 0.9, -1, 0);
    c.fillStyle = m.a;
    c.fill();
    disc(c, 0, 0, 0.4, m.b);
    disc(c, 0, 0, 0.16, m.bg);
  },
  // Tomorrow Never Dies: tomorrow's front page.
  news: (c, m) => {
    box(c, -0.72, -0.92, 1.44, 1.84, m.a);
    box(c, -0.58, -0.76, 1.16, 0.24, m.bg);
    box(c, -0.58, -0.4, 0.5, 0.5, m.b);
    for (let i = 0; i < 3; i++) box(c, 0.02, -0.4 + i * 0.2, 0.56, 0.08, m.bg);
    for (let i = 0; i < 3; i++) box(c, -0.58, 0.26 + i * 0.2, i === 2 ? 0.8 : 1.16, 0.08, m.bg);
  },
  // The World Is Not Enough: the globe.
  globe: (c, m) => {
    c.strokeStyle = m.a;
    c.lineWidth = 0.07;
    c.beginPath();
    c.arc(0, 0, 0.92, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.ellipse(0, 0, 0.42, 0.92, 0, 0, Math.PI * 2);
    c.stroke();
    line(c, [-0.92, 0, 0.92, 0], m.a, 0.07);
    line(c, [-0.8, -0.46, 0.8, -0.46], m.b, 0.05);
    line(c, [-0.8, 0.46, 0.8, 0.46], m.b, 0.05);
  },
  // Die Another Day: a shard of ice.
  shard: (c, m) => {
    poly(c, [0, -1, 0.46, -0.45, 0.46, 0.45, 0, 1, -0.46, 0.45, -0.46, -0.45], m.a);
    line(c, [0, -1, 0, 1], m.bg, 0.035);
    line(c, [-0.46, -0.45, 0, -0.08, 0.46, -0.45], m.bg, 0.035);
    line(c, [-0.46, 0.45, 0, 0.08, 0.46, 0.45], m.bg, 0.035);
  },
  // Casino Royale: a playing card.
  card: (c, m) => {
    c.save();
    c.rotate(-0.12);
    box(c, -0.6, -0.92, 1.2, 1.84, m.a);
    c.beginPath();
    c.moveTo(0, -0.5);
    c.bezierCurveTo(0.62, -0.05, 0.56, 0.36, 0.25, 0.36);
    c.bezierCurveTo(0.1, 0.36, 0.03, 0.26, 0, 0.14);
    c.bezierCurveTo(-0.03, 0.26, -0.1, 0.36, -0.25, 0.36);
    c.bezierCurveTo(-0.56, 0.36, -0.62, -0.05, 0, -0.5);
    c.fillStyle = m.bg;
    c.fill();
    poly(c, [0, 0.1, 0.15, 0.56, -0.15, 0.56], m.bg);
    disc(c, -0.44, -0.76, 0.06, m.bg);
    disc(c, 0.44, 0.76, 0.06, m.bg);
    c.restore();
  },
  // Quantum of Solace: a single drop.
  drop: (c, m) => {
    c.beginPath();
    c.moveTo(0, -1);
    c.bezierCurveTo(0.15, -0.5, 0.7, 0, 0.7, 0.32);
    c.arc(0, 0.32, 0.7, 0, Math.PI);
    c.bezierCurveTo(-0.7, 0, -0.15, -0.5, 0, -1);
    c.fillStyle = m.a;
    c.fill();
    c.beginPath();
    c.arc(0, 0.32, 0.46, Math.PI * 0.6, Math.PI * 0.95);
    c.strokeStyle = m.bg;
    c.lineWidth = 0.07;
    c.lineCap = "round";
    c.stroke();
  },
  // Skyfall: something falling from the sky.
  meteor: (c, m) => {
    line(c, [-0.9, -0.95, 0.2, 0.3], m.b, 0.1);
    line(c, [-0.5, -1, 0.42, 0.12], m.b, 0.05);
    line(c, [-1, -0.55, 0.08, 0.5], m.b, 0.05);
    disc(c, 0.4, 0.5, 0.34, m.a);
  },
  // Spectre: a mask.
  mask: (c, m) => {
    c.beginPath();
    c.moveTo(-1, -0.25);
    c.bezierCurveTo(-0.5, -0.62, -0.2, -0.36, 0, -0.2);
    c.bezierCurveTo(0.2, -0.36, 0.5, -0.62, 1, -0.25);
    c.bezierCurveTo(1, 0.32, 0.5, 0.52, 0.15, 0.2);
    c.quadraticCurveTo(0, 0.06, -0.15, 0.2);
    c.bezierCurveTo(-0.5, 0.52, -1, 0.32, -1, -0.25);
    c.fillStyle = m.a;
    c.fill();
    for (const x of [-0.5, 0.5]) {
      c.beginPath();
      c.ellipse(x, -0.08, 0.22, 0.11, 0, 0, Math.PI * 2);
      c.fillStyle = m.bg;
      c.fill();
    }
  },
  // No Time to Die: a clock near midnight.
  clock: (c, m) => {
    disc(c, 0, 0, 0.92, m.a);
    for (let i = 0; i < 12; i++) {
      const t = (i * Math.PI) / 6;
      line(
        c,
        [Math.cos(t) * 0.7, Math.sin(t) * 0.7, Math.cos(t) * 0.8, Math.sin(t) * 0.8],
        m.bg,
        i % 3 ? 0.03 : 0.07,
      );
    }
    line(c, [0, 0, -0.1, -0.6], m.b, 0.08);
    line(c, [0, 0, -0.28, -0.3], m.b, 0.08);
    disc(c, 0, 0, 0.07, m.b);
  },
};

type SpacedCtx = Ctx & { letterSpacing?: string };

function spaced(c: Ctx, text: string, x: number, y: number, align: CanvasTextAlign) {
  c.textAlign = align;
  // letterSpacing is not in every browser; the poster still reads without it.
  (c as SpacedCtx).letterSpacing = "5px";
  c.fillText(text.toUpperCase(), x, y);
  (c as SpacedCtx).letterSpacing = "0px";
}

function wrap(c: Ctx, words: string[], max: number): string[] {
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (current && c.measureText(next).width > max) {
      lines.push(current);
      current = word;
    } else current = next;
  }
  lines.push(current);
  return lines;
}

export function drawPoster(
  canvas: HTMLCanvasElement,
  film: Film,
  index: number,
  total: number,
  fonts: PosterFonts,
) {
  const { width: w, height: h } = POSTER_PX;
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d");
  if (!c) return;
  const m = MOODS[Math.floor(film.year / 10) * 10] ?? MOODS[1960];
  const pad = 54;

  box(c, 0, 0, w, h, m.bg);
  // A little depth, like ink on board.
  const shade = c.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, "rgba(255,255,255,0.05)");
  shade.addColorStop(1, "rgba(0,0,0,0.16)");
  box(c, 0, 0, w, h, shade);

  c.strokeStyle = m.ink;
  c.globalAlpha = 0.6;
  c.lineWidth = 2;
  c.strokeRect(24, 24, w - 48, h - 48);
  c.globalAlpha = 1;

  // Top line: decade and number in the series.
  c.fillStyle = m.ink;
  c.textBaseline = "alphabetic";
  c.font = `500 19px ${fonts.label}`;
  spaced(c, m.name, pad, 78, "left");
  spaced(c, `No. ${String(index + 1).padStart(2, "0")}`, w - pad + 5, 78, "right");
  box(c, pad, 98, w - pad * 2, 2, m.ink);

  // The symbol.
  c.save();
  c.translate(w / 2, 318);
  c.scale(150, 150);
  SYMBOLS[film.motif](c, m);
  c.restore();
  c.globalAlpha = 1;

  // Title: as large as fits.
  const words = film.title.toUpperCase().split(" ");
  const max = w - pad * 2;
  let size = 96;
  let lines: string[] = [];
  for (const candidate of [96, 86, 76, 68, 60, 52, 46]) {
    size = candidate;
    c.font = `700 ${size}px ${fonts.display}`;
    lines = wrap(c, words, max);
    const fits = lines.every((l) => c.measureText(l).width <= max);
    if (fits && lines.length <= (size >= 76 ? 3 : 4)) break;
  }
  c.fillStyle = m.ink;
  c.textAlign = "left";
  const leading = size * 0.98;
  const bottom = 768;
  lines.forEach((text, i) => c.fillText(text, pad, bottom - (lines.length - 1 - i) * leading));

  // Bottom line: year and place in the set.
  box(c, pad, 800, w - pad * 2, 2, m.ink);
  c.font = `italic 500 46px ${fonts.display}`;
  c.textAlign = "left";
  c.fillText(String(film.year), pad, 852);
  c.font = `500 19px ${fonts.label}`;
  spaced(c, `${String(index + 1).padStart(2, "0")} of ${total}`, w - pad + 5, 848, "right");
}
