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

export function wrapText(text: string, max: number, measure: (s: string) => number): string[] {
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
  return lines;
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

  let y = 880;
  const measure = (s: string) => ctx.measureText(s).width;
  for (const luz of l.luces) {
    ctx.fillStyle = '#fac775';
    ctx.font = '700 34px Nunito, sans-serif';
    ctx.fillText(luz.vela === 'Amor' ? 'Vela del amor' : `Vela de la ${luz.vela.toLowerCase()}`, W / 2, y);
    y += 56;
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '500 44px Fraunces, Georgia, serif';
    for (const line of wrapText(luz.text, 900, measure).slice(0, 3)) {
      ctx.fillText(line, W / 2, y);
      y += 58;
    }
    y += 34;
  }

  if (l.purpose) {
    y += 10;
    ctx.fillStyle = 'rgba(242,169,59,0.14)';
    ctx.fillRect(90, y - 60, W - 180, 190);
    ctx.fillStyle = '#fac775';
    ctx.font = '700 34px Nunito, sans-serif';
    ctx.fillText('Nuestro propósito', W / 2, y);
    ctx.fillStyle = '#f4f1ea';
    ctx.font = '600 40px Nunito, sans-serif';
    let py = y + 58;
    for (const line of wrapText(l.purpose, 820, measure).slice(0, 2)) {
      ctx.fillText(line, W / 2, py);
      py += 52;
    }
    y += 200;
  }

  if (l.points) {
    ctx.fillStyle = '#b9b4e6';
    ctx.font = '600 36px Nunito, sans-serif';
    ctx.fillText(`${l.points} puntos en la vela de la alegría`, W / 2, Math.min(y + 40, H - 200));
  }

  ctx.fillStyle = '#dcd8ff';
  ctx.font = 'italic 500 40px Fraunces, Georgia, serif';
  ctx.fillText(l.verse, W / 2, H - 110);

  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
}
