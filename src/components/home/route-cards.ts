/**
 * HD-8 (owner, 2026-12-21: "with each milestone, we need to add a graphical representation ... in the last finish line,
 * show a reward/certification like graphics, the Name with the title AI engineer"): the pictures that stand inside the
 * road's gates, drawn on a canvas in the notebook's style (paper, ink frame, mono labels, teal marks). Example content
 * only; the stop list beside the road says the same in words.
 */

export type CardKind = "role" | "lesson" | "practise" | "interview" | "certificate";
export type CardPalette = { paper: string; ink: string; muted: string; faint: string; teal: string; tealSoft: string; code: string; codeText: string };
export type CardFonts = { sans: string; mono: string; display: string };

export const CARD_W = 1024;
export const CARD_H = 672;

const LIGHT: CardPalette = { paper: "#ffffff", ink: "#0a2226", muted: "#52666a", faint: "#e3eaea", teal: "#0e4a50", tealSoft: "#d9ebe8", code: "#071a1d", codeText: "#d4dfe0" };
const DARK: CardPalette = { paper: "#0d2a2e", ink: "#eef4f4", muted: "#a6b8ba", faint: "#1d3d42", teal: "#7fd1c7", tealSoft: "#123a3f", code: "#061416", codeText: "#d4dfe0" };
export const cardPalette = (dark: boolean) => (dark ? DARK : LIGHT);

/** Reads the page's own font stacks, so the cards use Geist and Cabinet Grotesk like the page. */
export function cardFonts(): CardFonts {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return { sans: v("--font-geist-sans", "system-ui, sans-serif"), mono: v("--font-geist-mono", "ui-monospace, monospace"), display: v("--font-cabinet", "system-ui, sans-serif") };
}

const round = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
};

/** Paints one card. `badge` is drawn separately as its own plane, so the scene can pop it in. */
export function drawCard(g: CanvasRenderingContext2D, kind: CardKind, c: CardPalette, f: CardFonts) {
  g.clearRect(0, 0, CARD_W, CARD_H);
  // The paper and its ink frame, like every figure in the notebook.
  round(g, 6, 6, CARD_W - 12, CARD_H - 12, 44);
  g.fillStyle = c.paper;
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = c.ink;
  g.stroke();
  // Faint grid paper inside.
  g.save();
  round(g, 6, 6, CARD_W - 12, CARD_H - 12, 44);
  g.clip();
  g.strokeStyle = c.faint;
  g.lineWidth = 2;
  for (let x = 48; x < CARD_W; x += 48) line(g, x, 0, x, CARD_H);
  for (let y = 48; y < CARD_H; y += 48) line(g, 0, y, CARD_W, y);
  g.restore();

  const label = { role: "01 · pick your ai role", lesson: "02 · short lessons", practise: "03 · practise", interview: "04 · mock interview", certificate: "your ai job · certificate" }[kind];
  g.fillStyle = c.teal;
  g.font = `500 34px ${f.mono}`;
  g.fillText(label, 64, 92);
  g.fillRect(64, 112, 72, 6);

  if (kind === "role") role(g, c, f);
  if (kind === "lesson") lesson(g, c, f);
  if (kind === "practise") practise(g, c, f);
  if (kind === "interview") interview(g, c, f);
  if (kind === "certificate") certificate(g, c, f);
}

function line(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
}

function role(g: CanvasRenderingContext2D, c: CardPalette, f: CardFonts) {
  const rows = [
    { name: "AI Engineer", meta: "Python · 80 lessons", on: true },
    { name: "Generative AI & LLM Engineer", meta: "Python · 65 lessons", on: false },
    { name: "MLOps Engineer", meta: "Python · 41 lessons", on: false },
  ];
  rows.forEach((r, i) => {
    const y = 160 + i * 150;
    round(g, 64, y, CARD_W - 128, 124, 28);
    g.fillStyle = r.on ? c.tealSoft : c.paper;
    g.fill();
    g.lineWidth = r.on ? 6 : 3;
    g.strokeStyle = r.on ? c.ink : c.faint;
    g.stroke();
    g.fillStyle = r.on ? c.ink : c.muted;
    g.font = `${r.on ? 700 : 500} 46px ${f.sans}`;
    g.fillText(r.name, 104, y + 58);
    g.fillStyle = c.muted;
    g.font = `400 30px ${f.mono}`;
    g.fillText(r.meta, 104, y + 100);
  });
}

function lesson(g: CanvasRenderingContext2D, c: CardPalette, f: CardFonts) {
  g.fillStyle = c.ink;
  g.font = `700 58px ${f.display}`;
  g.fillText("What is a hallucination?", 64, 210);
  g.fillStyle = c.muted;
  g.font = `400 36px ${f.sans}`;
  g.fillText("Confident text from a model that is", 64, 280);
  g.fillText("wrong or made up.", 64, 330);
  // The teal hand-drawn line under the phrase that matters.
  g.strokeStyle = c.teal;
  g.lineWidth = 7;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(64, 348);
  g.quadraticCurveTo(220, 360, 360, 346);
  g.stroke();
  // Parts done, like the lesson page.
  ["01", "02", "03", "04"].forEach((p, i) => {
    const x = 64 + i * 150;
    g.beginPath();
    g.arc(x + 22, 452, 20, 0, Math.PI * 2);
    g.fillStyle = i < 2 ? c.teal : c.paper;
    g.fill();
    g.lineWidth = 4;
    g.strokeStyle = i < 2 ? c.teal : c.muted;
    g.stroke();
    g.fillStyle = c.muted;
    g.font = `500 30px ${f.mono}`;
    g.fillText(p, x + 56, 463);
  });
  g.fillStyle = c.muted;
  g.font = `400 32px ${f.mono}`;
  g.fillText("part 2 of 4 · about 25 min", 64, 580);
}

function practise(g: CanvasRenderingContext2D, c: CardPalette, f: CardFonts) {
  round(g, 64, 150, CARD_W - 128, 300, 28);
  g.fillStyle = c.code;
  g.fill();
  const code = [
    ["def ", "grounded", "(answer, sources):"],
    ["    ", "return ", "any(s in answer"],
    ["", "", "               for s in sources)"],
  ];
  g.font = `400 36px ${f.mono}`;
  code.forEach((ln, i) => {
    let x = 100;
    const y = 220 + i * 70;
    ln.forEach((part, j) => {
      g.fillStyle = j === 1 ? "#7fd1c7" : c.codeText;
      g.fillText(part, x, y);
      x += g.measureText(part).width;
    });
  });
  round(g, 64, 492, 180, 84, 42);
  g.fillStyle = c.teal;
  g.fill();
  g.fillStyle = c.paper;
  g.font = `600 36px ${f.sans}`;
  g.fillText("▶  Run", 100, 546);
  g.fillStyle = c.muted;
  g.font = `400 32px ${f.mono}`;
  g.fillText("flashcards 12 / 20", 300, 546);
}

function interview(g: CanvasRenderingContext2D, c: CardPalette, f: CardFonts) {
  // The score ring of the sample report.
  const cx = 230;
  const cy = 370;
  g.lineWidth = 26;
  g.strokeStyle = c.faint;
  g.beginPath();
  g.arc(cx, cy, 130, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = c.teal;
  g.lineCap = "round";
  g.beginPath();
  g.arc(cx, cy, 130, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.72);
  g.stroke();
  g.fillStyle = c.ink;
  g.textAlign = "center";
  g.font = `700 92px ${f.display}`;
  g.fillText("72", cx, cy + 22);
  g.font = `400 28px ${f.mono}`;
  g.fillStyle = c.muted;
  g.fillText("out of 100", cx, cy + 66);
  g.textAlign = "left";
  g.fillStyle = c.ink;
  g.font = `700 52px ${f.sans}`;
  g.fillText("Hire", 440, 230);
  const skills = [
    ["RAG", 0.8],
    ["Evaluation", 0.7],
    ["System design", 0.62],
  ] as const;
  skills.forEach(([name, v], i) => {
    const y = 300 + i * 96;
    g.fillStyle = c.muted;
    g.font = `400 30px ${f.mono}`;
    g.fillText(name, 440, y);
    round(g, 440, y + 20, 480, 18, 9);
    g.fillStyle = c.faint;
    g.fill();
    round(g, 440, y + 20, 480 * v, 18, 9);
    g.fillStyle = c.teal;
    g.fill();
  });
}

function certificate(g: CanvasRenderingContext2D, c: CardPalette, f: CardFonts) {
  // A double ink rule inside the frame, as on a printed certificate.
  round(g, 36, 36, CARD_W - 72, CARD_H - 72, 30);
  g.lineWidth = 3;
  g.strokeStyle = c.teal;
  g.stroke();
  g.textAlign = "center";
  g.fillStyle = c.muted;
  g.font = `400 32px ${f.mono}`;
  g.fillText("this certifies that", CARD_W / 2, 220);
  g.fillStyle = c.ink;
  g.font = `800 96px ${f.display}`;
  g.fillText("Your Name", CARD_W / 2, 330);
  g.strokeStyle = c.teal;
  g.lineWidth = 7;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(CARD_W / 2 - 230, 358);
  g.quadraticCurveTo(CARD_W / 2, 374, CARD_W / 2 + 230, 356);
  g.stroke();
  g.fillStyle = c.muted;
  g.font = `400 32px ${f.mono}`;
  g.fillText("is ready for the role of", CARD_W / 2, 430);
  g.fillStyle = c.teal;
  g.font = `700 64px ${f.sans}`;
  g.fillText("AI Engineer", CARD_W / 2, 510);
  g.fillStyle = c.muted;
  g.font = `400 28px ${f.mono}`;
  g.fillText("xplaind · 2027", CARD_W / 2, 590);
  g.textAlign = "left";
}

/** The round seal on the certificate, and the tick on the chosen role: their own planes, so they can pop and turn. */
export function drawSeal(g: CanvasRenderingContext2D, c: CardPalette, tick: boolean) {
  const s = g.canvas.width;
  g.clearRect(0, 0, s, s);
  const r = s / 2;
  if (!tick) {
    // Points around the seal, like a rosette.
    g.beginPath();
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const rr = i % 2 ? r * 0.86 : r * 0.98;
      g.lineTo(r + Math.cos(a) * rr, r + Math.sin(a) * rr);
    }
    g.closePath();
    g.fillStyle = c.teal;
    g.fill();
  }
  g.beginPath();
  g.arc(r, r, r * (tick ? 0.94 : 0.72), 0, Math.PI * 2);
  g.fillStyle = c.teal;
  g.fill();
  g.lineWidth = s * 0.03;
  g.strokeStyle = c.paper;
  g.stroke();
  g.strokeStyle = c.paper;
  g.lineWidth = s * 0.08;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(r - r * 0.36, r + r * 0.02);
  g.lineTo(r - r * 0.08, r + r * 0.3);
  g.lineTo(r + r * 0.4, r - r * 0.28);
  g.stroke();
}
