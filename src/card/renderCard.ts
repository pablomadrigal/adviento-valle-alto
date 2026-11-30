import type { GameState, VelaN } from '../engine/types';
import { VELAS } from '../content/velas';

export interface CardLines {
  names: string;
  luces: { vela: string; text: string }[];
  purpose?: string;
  points?: number;
  verse: string;
  date: string;
}

export function cardLines(state: GameState, now: Date = new Date()): CardLines {
  const luces = ([1, 2, 3, 4] as VelaN[])
    .filter((n) => state.luces[n]?.trim())
    .map((n) => ({ vela: VELAS[n - 1].name, text: state.luces[n]!.trim() }));
  const v = VELAS[3].verse;
  return {
    names: `${state.names.a} y ${state.names.b}`,
    luces,
    purpose: state.purpose?.trim() || undefined,
    points: state.points > 0 ? state.points : undefined,
    verse: `“${v.text}” (${v.ref})`,
    date: new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric' }).format(now),
  };
}

export function wrapText(text: string, max: number, measure: (s: string) => number, maxLines = Infinity): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && measure(candidate) > max) {
      lines.push(line);
      line = word;
    } else line = candidate;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const cut = lines.slice(0, maxLines);
    cut[maxLines - 1] = `${cut[maxLines - 1].replace(/[\s,.;:]+$/, '')}…`;
    return cut;
  }
  return lines;
}

export interface CardItem {
  text: string;
  y: number;
  size: number;
  font: string;
  color: string;
  box?: { y: number; h: number };
}

export const CARD_TOP = 870;
export const VERSE_Y = 1810;

/**
 * Places the luces, purpose and points between CARD_TOP and the verse,
 * shrinking the type until everything fits.
 */
export function layoutCard(l: CardLines, measure: (s: string, size: number) => number): { items: CardItem[]; verseY: number; scale: number } {
  const limit = VERSE_Y - 60;
  let best: CardItem[] = [];
  let scale = 1;
  for (scale = 1; scale >= 0.5; scale = Math.round((scale - 0.05) * 100) / 100) {
    const items: CardItem[] = [];
    const sz = (n: number) => Math.round(n * scale);
    let y = CARD_TOP;
    for (const luz of l.luces) {
      items.push({ text: luz.vela === 'Amor' ? 'Vela del amor' : `Vela de la ${luz.vela.toLowerCase()}`, y, size: sz(34), font: '700 {s}px Nunito, sans-serif', color: '#fac775' });
      y += sz(54);
      for (const line of wrapText(luz.text, 900, (s) => measure(s, sz(44)), 3)) {
        items.push({ text: line, y, size: sz(44), font: '500 {s}px Fraunces, Georgia, serif', color: '#f4f1ea' });
        y += sz(56);
      }
      y += sz(30);
    }
    if (l.purpose) {
      const lines = wrapText(l.purpose, 820, (s) => measure(s, sz(40)), 3);
      const top = y - sz(50);
      const h = sz(70) + lines.length * sz(52);
      items.push({ text: 'Nuestro propósito', y: y + sz(10), size: sz(34), font: '700 {s}px Nunito, sans-serif', color: '#fac775', box: { y: top, h } });
      y += sz(66);
      for (const line of lines) {
        items.push({ text: line, y, size: sz(40), font: '600 {s}px Nunito, sans-serif', color: '#f4f1ea' });
        y += sz(52);
      }
      y = top + h + sz(50);
    }
    if (l.points) {
      items.push({ text: `${l.points} puntos en la vela de la alegría`, y, size: sz(34), font: '600 {s}px Nunito, sans-serif', color: '#b9b4e6' });
    }
    best = items;
    const bottom = Math.max(CARD_TOP, ...items.map((i) => i.y));
    if (bottom < limit) break;
  }
  return { items: best, verseY: VERSE_Y, scale };
}

const W = 1080;
const H = 1920;

function drawCorona(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.lineWidth = 34;
  ctx.strokeStyle = '#1d9e75';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 300, 46, 0, 0, Math.PI * 2);
  ctx.stroke();
  const candles = [
    { x: -230, h: 150, c: '#7f77dd' },
    { x: -90, h: 130, c: '#7f77dd' },
    { x: 90, h: 130, c: '#ed93b1' },
    { x: 230, h: 150, c: '#7f77dd' },
    { x: 0, h: 170, c: '#f4f1ea' },
  ];
  for (const k of candles) {
    const top = cy - k.h;
    ctx.fillStyle = k.c;
    ctx.fillRect(cx + k.x - 20, top, 40, k.h);
    const g = ctx.createRadialGradient(cx + k.x, top - 30, 2, cx + k.x, top - 30, 60);
    g.addColorStop(0, 'rgba(250,199,117,0.9)');
    g.addColorStop(1, 'rgba(242,169,59,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx + k.x, top - 30, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fac775';
    ctx.beginPath();
    ctx.ellipse(cx + k.x, top - 26, 14, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Draws the final card. Returns null where canvas is unavailable. */
export async function renderCard(state: GameState): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext?.('2d');
  if (!ctx) return null;
  try {
    await Promise.all(['600 76px Fraunces', '500 44px Fraunces', 'italic 500 40px Fraunces', '700 34px Nunito', '600 40px Nunito'].map((f) => document.fonts?.load(f)));
    await document.fonts?.ready;
  } catch {
    /* fonts optional */
  }
  const l = cardLines(state);

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#2a1f5c');
  bg.addColorStop(0.5, '#120d26');
  bg.addColorStop(1, '#0b0818');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 397) % W;
    const y = (i * 653) % 900;
    ctx.fillRect(x, y, 3, 3);
  }

  drawCorona(ctx, W / 2, 470);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fac775';
  ctx.font = '600 76px Fraunces, Georgia, serif';
  ctx.fillText('Encendimos la esperanza', W / 2, 640);
  ctx.fillStyle = '#f4f1ea';
  ctx.font = '600 52px Nunito, sans-serif';
  ctx.fillText(l.names, W / 2, 720);
  ctx.fillStyle = '#b9b4e6';
  ctx.font = '400 36px Nunito, sans-serif';
  ctx.fillText(`Adviento · ${l.date}`, W / 2, 776);

  const layout = layoutCard(l, (text, size) => {
    ctx.font = `500 ${size}px Fraunces, Georgia, serif`;
    return ctx.measureText(text).width;
  });
  for (const it of layout.items) {
    if (it.box) {
      ctx.fillStyle = 'rgba(242,169,59,0.14)';
      ctx.fillRect(90, it.box.y, W - 180, it.box.h);
    }
    ctx.fillStyle = it.color;
    ctx.font = it.font.replace('{s}', String(it.size));
    ctx.fillText(it.text, W / 2, it.y);
  }

  ctx.fillStyle = '#dcd8ff';
  ctx.font = 'italic 500 40px Fraunces, Georgia, serif';
  ctx.fillText(l.verse, W / 2, layout.verseY);

  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
}
