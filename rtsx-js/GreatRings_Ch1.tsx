import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

type Cast = "lyrix" | "larry" | "fouad" | "fadi" | "m1" | "m2" | "m3" | "seller";
type Sp = Cast | "narr" | "lyrix+larry" | "larry+fouad" | "lyrix+fouad" | "fadi+fouad" | "all";
type G = CanvasRenderingContext2D;
type Mood = "happy" | "wow" | "scared" | "angry" | "sneaky" | "sad" | "tired" | "calm";
type Act = "idle" | "run" | "walk" | "point" | "cheer" | "panic" | "think" | "tied" | "hop" | "sad" | "bow" | "ride" | "drive" | "cool" | "wave" | "offer" | "karate";
type Cue = { t: number; dur: number; line: number; who: Sp | null; at: (i: number) => number; end: (i: number) => number; talk: (w: Cast) => boolean };
type Shot = { lead: number; tail: number; amb: string; lines: [Sp, string][]; sfx: (c: Cue) => [number, string][]; draw: (g: G, c: Cue) => void };
type Clip = { d: number; env: string; data: string };
type Style = { s: number; skin: string; hair: string; cut: string; shirt: string; pants: string; shoes: string; eye: number; beard?: boolean; stache?: boolean; glasses?: boolean; apron?: boolean; ring?: boolean };
type Pose = { c: Cast; x: number; y: number; t: number; s?: number; dir?: number; act?: Act; mood?: Mood; talk?: boolean; air?: number; hide?: boolean; glow?: number; shades?: boolean; cone?: string };

const W = 960;
const H = 540;
const GY = 478;
const INK = "#241830";
const GOLD = "#ffd54a";

const VOICES: Partial<Record<Sp, Clip[]>> = {};

let mouthLevel = 0;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => k * k * (3 - 2 * k);
const prog = (t: number, a: number, b: number) => clamp((t - a) / Math.max(0.001, b - a));
const move = (t: number, a: number, b: number, from: number, to: number) => lerp(from, to, ease(prog(t, a, b)));
const back = (k: number) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
const wave = (t: number, speed: number, amp: number) => Math.sin(t * speed) * amp;
const wrap = (v: number, size: number) => ((v % size) + size) % size;

const NAMES: Record<Sp, string> = {
  lyrix: "ليريكس", larry: "لاري", fouad: "فؤاد", fadi: "فادي", m1: "الرجل الأول", m2: "الرجل الثاني", m3: "ساري", seller: "بائع المثلجات",
  narr: "الراوي", "lyrix+larry": "ليريكس ولاري", "larry+fouad": "لاري وفؤاد", "lyrix+fouad": "ليريكس وفؤاد", "fadi+fouad": "فادي وفؤاد", all: "جميعهم"
};
const COLORS: Record<Sp, string> = {
  lyrix: "#7db4ff", larry: "#7ee2a0", fouad: "#ff8f8a", fadi: "#d9a6ff", m1: "#ffb08a", m2: "#b5c7d3", m3: "#ffa56b", seller: "#ffffff",
  narr: "#ffe08a", "lyrix+larry": "#7db4ff", "larry+fouad": "#7ee2a0", "lyrix+fouad": "#7db4ff", "fadi+fouad": "#d9a6ff", all: "#ffe08a"
};
const GROUPS: Record<string, Cast[]> = {
  "lyrix+larry": ["lyrix", "larry"], "larry+fouad": ["larry", "fouad"], "lyrix+fouad": ["lyrix", "fouad"], "fadi+fouad": ["fadi", "fouad"], all: ["lyrix", "larry", "fouad", "fadi"]
};

const STY: Record<Cast, Style> = {
  lyrix: { s: 1, skin: "#c98f62", hair: "#2b1b17", cut: "mop", shirt: "#2f6fdd", pants: "#2b2f55", shoes: "#eceff7", eye: 9, ring: true },
  larry: { s: 1.03, skin: "#f6c9a3", hair: "#f2c230", cut: "spiky", shirt: "#2fa56a", pants: "#3d3d52", shoes: "#ffffff", eye: 9 },
  fouad: { s: 0.9, skin: "#e4b48a", hair: "#3b2417", cut: "curly", shirt: "#e53935", pants: "#37474f", shoes: "#fafafa", eye: 9, glasses: true },
  fadi: { s: 0.88, skin: "#d9a273", hair: "#ffb300", cut: "cap", shirt: "#8e44ad", pants: "#546e7a", shoes: "#eeeeee", eye: 9 },
  m1: { s: 1.4, skin: "#d2976b", hair: "#2d2d2d", cut: "bald", shirt: "#5d4037", pants: "#37474f", shoes: "#212121", eye: 7, beard: true },
  m2: { s: 1.34, skin: "#c78b60", hair: "#1b1b1b", cut: "slick", shirt: "#455a64", pants: "#263238", shoes: "#212121", eye: 7, stache: true },
  m3: { s: 1.28, skin: "#e0b088", hair: "#c62828", cut: "beanie", shirt: "#bf360c", pants: "#3e2723", shoes: "#212121", eye: 7 },
  seller: { s: 1.1, skin: "#c8895b", hair: "#ffffff", cut: "chef", shirt: "#ffffff", pants: "#546e7a", shoes: "#37474f", eye: 8, stache: true, apron: true }
};

function hairdo(g: G, cut: string, c: string, t: number) {
  if (cut === "mop") {
    shape(g, c, () => {
      g.moveTo(-45, 6);
      g.quadraticCurveTo(-58, -48, -6, -50);
      g.quadraticCurveTo(10, -74 + wave(t, 5, 4), 28, -64);
      g.quadraticCurveTo(18, -56, 24, -46);
      g.quadraticCurveTo(50, -36, 44, -12);
      g.quadraticCurveTo(22, -30, -8, -24);
      g.quadraticCurveTo(-28, -22, -30, 8);
      g.closePath();
    });
  }
  if (cut === "spiky") poly(g, [-44, 4, -52, -26, -34, -24, -38, -60, -18, -42, -10, -76, 6, -46, 18, -78, 26, -44, 44, -62, 44, -30, 52, -22, 44, 6, 26, -20, -8, -26, -30, -18], c);
  if (cut === "curly") {
    oval(g, 2, -22, 43, 26, c, 0);
    for (let i = 0; i < 7; i++) oval(g, -36 + i * 12, -34 - Math.sin((i / 6) * Math.PI) * 14, 15, 15, c);
  }
  if (cut === "cap") {
    shape(g, c, () => {
      g.moveTo(-46, -12);
      g.quadraticCurveTo(-42, -68, 4, -64);
      g.quadraticCurveTo(46, -60, 48, -14);
      g.closePath();
    });
    rect(g, 22, -24, 44, 11, 5, c);
  }
  if (cut === "bald") oval(g, -6, -34, 14, 6, "rgba(255,255,255,0.35)", 0);
  if (cut === "slick") {
    shape(g, c, () => {
      g.moveTo(-44, 0);
      g.quadraticCurveTo(-50, -52, 0, -52);
      g.quadraticCurveTo(44, -52, 46, -8);
      g.quadraticCurveTo(26, -30, -10, -24);
      g.quadraticCurveTo(-30, -20, -34, 6);
      g.closePath();
    });
  }
  if (cut === "beanie") {
    shape(g, c, () => {
      g.moveTo(-47, -14);
      g.quadraticCurveTo(-46, -74, 2, -70);
      g.quadraticCurveTo(48, -66, 49, -14);
      g.closePath();
    });
    rect(g, -49, -30, 100, 17, 6, "#ffd54f");
  }
  if (cut === "chef") {
    oval(g, -22, -76, 24, 20, "#ffffff");
    oval(g, 12, -80, 26, 22, "#ffffff");
    rect(g, -44, -64, 92, 26, 8, "#ffffff");
  }
}

function cone(g: G, x: number, y: number, color: string) {
  poly(g, [x - 10, y - 26, x + 10, y - 26, x, y + 4], "#e0a85c", 3);
  curve(g, x - 6, y - 20, x, y - 12, x + 6, y - 20, "#b97c3a", 2);
  oval(g, x, y - 34, 15, 13, color, 3);
  oval(g, x - 5, y - 38, 4, 3, "rgba(255,255,255,0.6)", 0);
}

function person(g: G, p: Pose) {
  const st = STY[p.c];
  const { x, y, t, dir = 1, act = "idle", mood = "calm", talk = false, air = 0 } = p;
  const s = (p.s ?? 1) * st.s;
  if (!p.hide) shadow(g, x, y, 38 * s, air);
  g.save();
  g.translate(x, y - air);
  g.scale(s * dir, s);
  const walking = act === "walk";
  const run = act === "run" || walking;
  const cyc = t * (walking ? 7.5 : 12);
  const amp = walking ? 0.55 : 1;
  const bob = run ? Math.abs(Math.sin(cyc)) * 12 * amp : wave(t + x * 0.01, 2.6, 2);
  const lift = act === "cheer" ? Math.abs(Math.sin(t * 6)) * 26 : act === "hop" ? Math.abs(Math.sin(t * 9)) * 20 : act === "karate" ? Math.abs(Math.sin(t * 7)) * 10 : 0;
  g.translate(0, -lift);
  const lean = run ? 0.18 * amp : act === "bow" ? 0.65 : act === "panic" ? wave(t, 16, 0.08) : act === "sad" ? 0.12 : act === "tied" ? wave(t, 9, 0.05) : 0;
  const stepFoot = (ph: number): number[] => (run ? [Math.sin(cyc + ph) * 34 * amp, -Math.max(0, Math.cos(cyc + ph)) * 24 * amp] : [ph ? 17 : -17, 0]);
  const f1 = stepFoot(0);
  const f2 = stepFoot(Math.PI);
  if (act === "hop") { f2[0] = 16; f2[1] = -36; }
  if (act === "karate") { f2[0] = 36; f2[1] = -20; }
  noodle(g, -12, -55 - bob, -18 + f1[0] * 0.2, -26, f1[0], f1[1] - 8, st.pants, 12);
  noodle(g, 12, -55 - bob, 18 + f2[0] * 0.2, -26, f2[0], f2[1] - 8, st.pants, 12);
  oval(g, f1[0] + 6, f1[1] - 6, 17, 10, st.shoes);
  oval(g, f2[0] + 6, f2[1] - 6, 17, 10, st.shoes);
  g.translate(0, -52 - bob);
  g.rotate(lean);
  let l: [number, number] = [-42, -8 + wave(t, 2.6, 3)];
  let r: [number, number] = [42, -8 - wave(t, 2.6, 3)];
  if (run) { const a = Math.sin(cyc) * 28 * amp; l = [-30 - a, -30]; r = [30 + a, -30]; }
  if (act === "point") r = [74, -52];
  if (act === "cheer") { l = [-52, -106]; r = [52, -106]; }
  if (act === "panic") { l = [-54, -84 + wave(t, 22, 22)]; r = [54, -84 - wave(t, 22, 22)]; }
  if (act === "think") r = [14, -78];
  if (act === "cool") { l = [16, -40]; r = [-14, -38]; }
  if (act === "wave") r = [56, -98 + wave(t, 10, 10)];
  if (act === "tied") { l = [-30, -24]; r = [30, -24]; }
  if (act === "hop") r = [16, -34];
  if (act === "ride" || act === "drive") { l = [56, -54]; r = [60, -48]; }
  if (act === "bow") { l = [-20, -10]; r = [20, -10]; }
  if (act === "offer") l = [66, -56];
  if (act === "karate") { l = [42, -62]; r = [60, -98]; }
  noodle(g, -22, -52, l[0] * 1.1, l[1] * 0.8 - 20, l[0], l[1], st.shirt, 10);
  oval(g, l[0], l[1], 9, 9, st.skin, 3);
  if (st.ring) {
    g.strokeStyle = GOLD;
    g.lineWidth = 3.5;
    g.beginPath();
    g.arc(l[0], l[1] + 8, 5.5, 0, Math.PI * 2);
    g.stroke();
    if (p.glow) {
      const gr = g.createRadialGradient(l[0], l[1] + 8, 2, l[0], l[1] + 8, 20 + 46 * p.glow);
      gr.addColorStop(0, `rgba(255,236,140,${0.95 * p.glow})`);
      gr.addColorStop(1, "rgba(255,236,140,0)");
      g.fillStyle = gr;
      g.beginPath();
      g.arc(l[0], l[1] + 8, 20 + 46 * p.glow, 0, Math.PI * 2);
      g.fill();
    }
  }
  rect(g, -27, -66, 54, 70, 18, st.shirt);
  rect(g, -27, -12, 54, 14, 6, "#3b2f3f", 3);
  if (st.apron) rect(g, -20, -58, 40, 60, 10, "#f4f4f4", 3);
  else rect(g, -25, -70, 50, 17, 8, st.shirt, 3);
  noodle(g, 22, -52, r[0] * 1.1, r[1] * 0.8 - 20, r[0], r[1], st.shirt, 10);
  oval(g, r[0], r[1], 9, 9, st.skin, 3);
  if (p.cone) cone(g, r[0], r[1] - 2, p.cone);
  g.translate(run ? 4 : 0, -108 + wave(t, 2.6, 1.5) + (act === "sad" ? 6 : 0));
  oval(g, 0, 0, 46, 43, st.skin);
  hairdo(g, st.cut, st.hair, t);
  if (st.beard) {
    shape(g, "#2a1c16", () => {
      g.moveTo(-34, 8);
      g.quadraticCurveTo(-30, 56, 4, 52);
      g.quadraticCurveTo(40, 50, 42, 6);
      g.quadraticCurveTo(20, 26, 4, 22);
      g.quadraticCurveTo(-18, 26, -34, 8);
      g.closePath();
    }, 3);
  }
  if (p.shades) {
    rect(g, -8, -17, 54, 22, 9, "#111111", 3);
    curve(g, 0, -12, 14, -14, 26, -12, "rgba(255,255,255,0.45)", 3);
  } else {
    eyes(g, 14, -4, 14, st.eye, mood, t);
    if (st.glasses) {
      for (const sd of [-1, 1]) {
        g.strokeStyle = INK;
        g.lineWidth = 3;
        g.beginPath();
        g.arc(14 + sd * 14, -4, 13, 0, Math.PI * 2);
        g.stroke();
      }
      curve(g, 14, -4, 14, -6, 14, -4, INK, 3);
    }
  }
  mouth(g, 15, 18, 13, mood, talk, t);
  if (st.stache) curve(g, 2, 11, 15, 5, 30, 11, "#2a1c16", 8);
  oval(g, -14, 13, 7, 4, "rgba(255,90,90,0.35)", 0);
  g.restore();
}

function shape(g: G, fill: string, path: () => void, line = 4) {
  g.beginPath();
  path();
  g.fillStyle = fill;
  g.fill();
  if (line > 0) {
    g.lineWidth = line;
    g.strokeStyle = INK;
    g.lineJoin = "round";
    g.stroke();
  }
}

function oval(g: G, x: number, y: number, rx: number, ry: number, fill: string, line = 4, rot = 0) {
  shape(g, fill, () => g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2), line);
}

function rect(g: G, x: number, y: number, w: number, h: number, r: number, fill: string, line = 4) {
  shape(g, fill, () => {
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }, line);
}

function poly(g: G, pts: number[], fill: string, line = 4) {
  shape(g, fill, () => {
    g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.closePath();
  }, line);
}

function noodle(g: G, x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, color: string, width: number) {
  g.lineCap = "round";
  for (const [col, w] of [[INK, width + 7], [color, width]] as const) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x1, y1);
    g.quadraticCurveTo(cx, cy, x2, y2);
    g.stroke();
  }
}

function curve(g: G, x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, color: string, width: number) {
  g.lineCap = "round";
  g.strokeStyle = color;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(x1, y1);
  g.quadraticCurveTo(cx, cy, x2, y2);
  g.stroke();
}

function eyes(g: G, x: number, y: number, gap: number, r: number, mood: Mood, t: number) {
  const blink = Math.sin(t * 1.9 + gap) > 0.985;
  for (const side of [-1, 1]) {
    const ex = x + side * gap;
    if (blink || mood === "tired") {
      curve(g, ex - r, y, ex, y + (mood === "tired" ? -r * 0.5 : r * 0.5), ex + r, y, INK, 4);
      continue;
    }
    if (mood === "happy") {
      curve(g, ex - r, y + 3, ex, y - r, ex + r, y + 3, INK, 5);
      continue;
    }
    const big = mood === "wow" || mood === "scared" ? 1.35 : 1;
    oval(g, ex, y, r * big, r * big * 1.1, "#ffffff", 3);
    const pupil = mood === "scared" ? r * 0.26 : r * 0.58;
    const lookX = mood === "sneaky" ? r * 0.45 : r * 0.2;
    const jitter = mood === "scared" ? wave(t, 37 + side, 1.5) : 0;
    oval(g, ex + lookX + jitter, y + 1, pupil, pupil, INK, 0);
    oval(g, ex + lookX + pupil * 0.4 + jitter, y - pupil * 0.4, pupil * 0.34, pupil * 0.34, "#ffffff", 0);
    if (mood === "angry") curve(g, ex - r * 1.2, y - r * 1.9 + (side < 0 ? 0 : r), ex, y - r * 1.4, ex + r * 1.2, y - r * 1.9 + (side < 0 ? r : 0), INK, 5);
    if (mood === "sad") curve(g, ex - r * 1.1, y - r * 1.5 + (side < 0 ? r * 0.6 : 0), ex, y - r * 1.6, ex + r * 1.1, y - r * 1.5 + (side < 0 ? 0 : r * 0.6), INK, 4);
    if (mood === "sneaky") curve(g, ex - r * 1.2, y - r * 0.5, ex, y - r * 0.7, ex + r * 1.2, y - r * 0.5, INK, 5);
  }
}

function mouth(g: G, x: number, y: number, size: number, mood: Mood, talk: boolean, t: number) {
  if (talk) {
    const open = 0.1 + mouthLevel * 0.95;
    const wide = 0.75 + Math.abs(Math.sin(t * 5.1)) * 0.35;
    oval(g, x, y + open * size * 0.35, size * wide * 0.75, size * open * 0.8, "#7a1f35", 3);
    if (open > 0.5) oval(g, x, y + open * size * 0.85, size * 0.38, size * 0.2, "#ff7a90", 0);
    return;
  }
  if (mood === "wow") oval(g, x, y + 3, size * 0.45, size * 0.6, "#7a1f35", 3);
  else if (mood === "scared") curve(g, x - size, y + 4 + wave(t, 30, 2), x, y - 7, x + size, y + 4, INK, 4);
  else if (mood === "sad" || mood === "angry" || mood === "tired") curve(g, x - size * 0.8, y + 6, x, y - 5, x + size * 0.8, y + 6, INK, 4);
  else if (mood === "happy") shape(g, "#7a1f35", () => { g.moveTo(x - size, y - 3); g.quadraticCurveTo(x, y + size * 1.5, x + size, y - 3); g.closePath(); }, 3);
  else curve(g, x - size * 0.8, y, x, y + size * 0.6, x + size * 0.8, y - 2, INK, 4);
}


function shadow(g: G, x: number, y: number, rx: number, air: number) {
  const k = clamp(1 - air / 220);
  g.fillStyle = "rgba(44,27,46,0.22)";
  g.beginPath();
  g.ellipse(x, y + 3, rx * (0.4 + 0.6 * k), 9 * (0.4 + 0.6 * k), 0, 0, Math.PI * 2);
  g.fill();
}

function camera(g: G, x: number, y: number, z: number, shake = 0, t = 0) {
  g.translate(W / 2 + wave(t, 71, shake), H / 2 + wave(t, 57, shake));
  g.scale(z, z);
  g.translate(-x, -y);
}

function sky(g: G, top: string, bottom: string) {
  const grad = g.createLinearGradient(0, -100, 0, 460);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  g.fillStyle = grad;
  g.fillRect(-500, -400, W + 1000, H + 800);
}

function cloud(g: G, x: number, y: number, s: number) {
  shape(g, "#ffffff", () => {
    g.moveTo(x - 60 * s, y);
    g.bezierCurveTo(x - 70 * s, y - 34 * s, x - 24 * s, y - 40 * s, x - 18 * s, y - 24 * s);
    g.bezierCurveTo(x - 8 * s, y - 56 * s, x + 42 * s, y - 46 * s, x + 36 * s, y - 18 * s);
    g.bezierCurveTo(x + 70 * s, y - 26 * s, x + 76 * s, y + 4 * s, x + 54 * s, y);
    g.closePath();
  }, 0);
}

function ridge(g: G, base: number, amp: number, color: string, scroll: number, line = 4) {
  shape(g, color, () => {
    g.moveTo(-500, H + 300);
    for (let x = -500; x <= W + 500; x += 24) g.lineTo(x, base + Math.sin((x + scroll) / 160) * amp + Math.sin((x + scroll) / 67) * amp * 0.35);
    g.lineTo(W + 500, H + 300);
    g.closePath();
  }, line);
}


function palm(g: G, x: number, y: number, s: number, t: number) {
  const sway = wave(t + x * 0.01, 1.5, 8);
  noodle(g, x, y, x + 14 * s, y - 80 * s, x + sway, y - 160 * s, "#a8693d", 17 * s);
  for (let i = 0; i < 6; i++) {
    const a = Math.PI + (i / 5) * Math.PI;
    const tx = x + sway + Math.cos(a) * 92 * s + sway;
    const ty = y - 138 * s + Math.sin(a) * 30 * s;
    shape(g, i % 2 ? "#37b34a" : "#2a9440", () => {
      g.moveTo(x + sway, y - 160 * s);
      g.quadraticCurveTo(x + sway + Math.cos(a) * 55 * s, y - 218 * s, tx, ty);
      g.quadraticCurveTo(x + sway + Math.cos(a) * 45 * s, y - 180 * s, x + sway, y - 150 * s);
    }, 3);
  }
}

function house(g: G, x: number, y: number, w: number, h: number, color: string) {
  rect(g, x, y - h, w, h, 8, color);
  for (let i = 0; i + 30 <= w; i += 30) poly(g, [x + i, y - h, x + i + 15, y - h - 20, x + i + 30, y - h], color);
  rect(g, x + w / 2 - 20, y - 66, 40, 66, 18, "#8d4e2a");
  for (const wx of [x + 18, x + w - 48]) {
    rect(g, wx, y - h + 30, 30, 34, 8, "#5b3a52");
    curve(g, wx + 15, y - h + 31, wx + 15, y - h + 47, wx + 15, y - h + 63, "#f6d28a", 3);
  }
}


function dust(g: G, x: number, y: number, t: number, amount: number, spread = 1) {
  for (let i = 0; i < amount; i++) {
    const k = (t * 1.8 + i / amount) % 1;
    const r = (8 + (i % 3) * 7) * (1 - k * 0.7) * spread;
    g.globalAlpha = 1 - k;
    oval(g, x - k * 120 * spread - (i % 4) * 8, y - k * (20 + (i % 3) * 26) * spread, r, r, "#f3dcae", 3);
    g.globalAlpha = 1;
  }
}

function speed(g: G, t: number) {
  for (let i = 0; i < 12; i++) {
    const x = W - wrap(t * 1500 + i * 233, 1300) + 150;
    const y = 50 + ((i * 97) % 440);
    curve(g, x, y, x + 50, y, x + 100 + (i % 3) * 40, y, "rgba(255,255,255,0.7)", 3);
  }
}

function burst(g: G, x: number, y: number, k: number, color: string) {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const r1 = 30 + k * 120;
    const r2 = r1 + 50 * (1 - k);
    curve(g, x + Math.cos(a) * r1, y + Math.sin(a) * r1, x + Math.cos(a) * (r1 + r2) / 2, y + Math.sin(a) * (r1 + r2) / 2, x + Math.cos(a) * r2, y + Math.sin(a) * r2, color, 9 * (1 - k) + 2);
  }
}

function mark(g: G, x: number, y: number, k: number, text: string) {
  if (k <= 0 || k >= 1) return;
  g.save();
  g.translate(x, y);
  const s = back(clamp(k * 3));
  g.scale(s, s);
  g.rotate(wave(k, 30, 0.1));
  g.font = "900 64px Tahoma, Arial";
  g.textAlign = "center";
  g.direction = "rtl";
  g.lineWidth = 12;
  g.strokeStyle = INK;
  g.lineJoin = "round";
  g.strokeText(text, 0, 0);
  g.fillStyle = "#ffe45e";
  g.fillText(text, 0, 0);
  g.restore();
}

function stars(g: G, t: number, n: number) {
  for (let i = 0; i < n; i++) {
    const x = (i * 137) % 1000 - 20;
    const y = (i * 71) % 330;
    const r = 1.2 + (i % 3) * 0.8 + Math.abs(Math.sin(t * 2 + i)) * 0.8;
    oval(g, x, y, r, r, "#fff7d6", 0);
  }
}

function night(g: G, t: number) {
  sky(g, "#0b0a2e", "#3b2a73");
  stars(g, t, 70);
  oval(g, 760, 110, 44, 44, "#fff3c4", 0);
  oval(g, 776, 100, 40, 40, "#1c1650", 0);
  ridge(g, 380, 26, "#2a2058", 40, 0);
  ridge(g, 430, 10, "#3a2b6e", 0, 0);
  rect(g, -40, 450, 1040, 130, 0, "#4b3685", 0);
}

function pool(g: G, scroll: number, t: number) {
  sky(g, "#2a1f6b", "#ff9a6b");
  stars(g, t, 26);
  oval(g, 160, 300, 70, 70, "#ffe9a3", 0);
  ridge(g, 340, 34, "#8a4b86", scroll * 0.3, 0);
  ridge(g, 392, 12, "#c97a73", scroll * 0.55, 0);
  const px = 560 - scroll * 0.8;
  oval(g, px, 408, 260, 42, "#e8b87a", 4);
  oval(g, px, 410, 220, 32, "#3ec1e8", 4);
  oval(g, px - 60 + wave(t, 2, 6), 406, 50, 7, "rgba(255,255,255,0.45)", 0);
  oval(g, px + 70 + wave(t, 2.4, 6), 414, 40, 5, "rgba(255,255,255,0.35)", 0);
  palm(g, px - 250, 400, 1.15, t);
  palm(g, px + 250, 404, 1, t);
  for (let i = 0; i < 12; i++) {
    const x = wrap(i * 123 - scroll, 1200) - 120;
    oval(g, x, 490 + ((i * 29) % 40), 14 + (i % 3) * 5, 7, "#b98558", 3);
  }
  rect(g, -40, 500, 1040, 80, 0, "#e6b97a", 0);
}

function town(g: G, t: number) {
  sky(g, "#4a2f86", "#ffb08a");
  stars(g, t, 20);
  rect(g, -20, 300, 360, 220, 0, "#c9748c");
  rect(g, 700, 280, 300, 240, 0, "#b2637f");
  for (let i = 0; i < 5; i++) {
    rect(g, 20 + i * 62, 330, 36, 46, 4, "#ffe27a", 3);
    rect(g, 730 + (i % 3) * 80, 310 + Math.floor(i / 3) * 70, 40, 50, 4, "#ffe27a", 3);
  }
  rect(g, -40, 470, 1040, 100, 0, "#7d6a8c", 0);
  for (let i = 0; i < 9; i++) rect(g, i * 120 - 20, 520, 60, 8, 3, "#e9dff2", 0);
}

function shop(g: G, t: number) {
  sky(g, "#4a2f86", "#ffb08a");
  rect(g, -20, 130, 1000, 380, 0, "#ffe0ec");
  rect(g, -20, 130, 1000, 70, 0, "#ff5d8f");
  for (let i = 0; i < 9; i++) poly(g, [i * 110 - 20, 200, i * 110 + 35, 200, i * 110 + 7, 232], i % 2 ? "#ffffff" : "#ff8fb3", 3);
  g.font = "900 40px Tahoma, Arial";
  g.textAlign = "center";
  g.direction = "rtl";
  g.fillStyle = "#ffffff";
  g.strokeStyle = INK;
  g.lineWidth = 7;
  g.strokeText("مثلجات الفرح", 480, 178);
  g.fillText("مثلجات الفرح", 480, 178);
  rect(g, 520, 300, 400, 130, 14, "#ffffff");
  const cols = ["#ff6b8b", "#ffd23f", "#8de27a", "#7ad7ff", "#d9a6ff", "#ffa66b"];
  for (let i = 0; i < 6; i++) {
    const x = 570 + (i % 3) * 120;
    const y = 335 + Math.floor(i / 3) * 52;
    oval(g, x, y, 42, 22, cols[i], 4);
    oval(g, x - 10, y - 6, 14, 5, "rgba(255,255,255,0.55)", 0);
  }
  rect(g, 500, 420, 440, 70, 8, "#b86a8a");
  rect(g, -40, 490, 1040, 90, 0, "#8a6fa0", 0);
}

function car(g: G, x: number, y: number, dir: number, t: number, spin: number) {
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  shadow(g, 0, 0, 120, 0);
  rect(g, -110, -64, 220, 44, 14, "#e8453c");
  rect(g, -54, -112, 120, 52, 14, "#e8453c");
  rect(g, -40, -102, 44, 36, 6, "#bfe9ff", 3);
  rect(g, 14, -102, 40, 36, 6, "#bfe9ff", 3);
  oval(g, 104, -42, 10, 8, "#ffe45e", 3);
  for (const wx of [-62, 68]) {
    oval(g, wx, -18, 28, 28, "#2b2b36");
    oval(g, wx, -18, 12, 12, "#c9c9d6", 3);
    g.save();
    g.translate(wx, -18);
    g.rotate(spin);
    g.fillStyle = INK;
    g.fillRect(-2, -12, 4, 24);
    g.restore();
  }
  g.restore();
}

function bike(g: G, x: number, y: number, dir: number, t: number, spin: number) {
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  for (const wx of [-42, 44]) {
    oval(g, wx, -26, 26, 26, "rgba(0,0,0,0)", 7);
    oval(g, wx, -26, 5, 5, "#c9c9d6", 3);
    g.save();
    g.translate(wx, -26);
    g.rotate(spin);
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-24, 0);
    g.lineTo(24, 0);
    g.moveTo(0, -24);
    g.lineTo(0, 24);
    g.stroke();
    g.restore();
  }
  shape(g, "#3b7bff", () => { g.moveTo(-42, -26); g.lineTo(-16, -62); g.lineTo(30, -62); g.lineTo(44, -26); g.lineTo(10, -34); g.lineTo(-16, -30); g.closePath(); });
  rect(g, -26, -76, 40, 14, 6, "#222232");
  curve(g, 30, -62, 42, -84, 54, -84, INK, 6);
  g.restore();
}

function rope(g: G, a: [number, number], b: [number, number], sag: number) {
  curve(g, a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag, b[0], b[1], "#d9a45a", 6);
}

function ringGlow(g: G, x: number, y: number, k: number) {
  if (k <= 0) return;
  const r = 30 + 150 * k;
  const gr = g.createRadialGradient(x, y, 4, x, y, r);
  gr.addColorStop(0, `rgba(255,240,150,${0.9 * (1 - k * 0.5)})`);
  gr.addColorStop(1, "rgba(255,240,150,0)");
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}

const P = (g: G, c: Cue, who: Cast, x: number, y: number, o: Partial<Pose> = {}) => person(g, { c: who, x, y, t: c.t, talk: c.talk(who), ...o });

const SHOTS: Shot[] = [
  {
    lead: 0.8, tail: 0.6, amb: "night",
    lines: [["lyrix", "أنا لا أريد أن أبقى وحيداً… أحتاج إلى فريق."], ["lyrix", "فريق حقيقي، مثل الأبطال في الأفلام!"]],
    sfx: (c) => [[c.at(1) + 0.5, "sparkle"]],
    draw: (g, c) => {
      g.save();
      camera(g, 480, 330, move(c.t, 0, c.dur, 1, 1.35), 0, c.t);
      night(g, c.t);
      P(g, c, "lyrix", 480, GY, { act: "think", mood: c.t < c.at(1) ? "sad" : "happy", glow: 0.5 + wave(c.t, 4, 0.4) });
      g.restore();
    }
  },
  {
    lead: 0.6, tail: 0.7, amb: "desert",
    lines: [["lyrix", "سأذهب إلى بركة تواس… لعلّي أجد أطفالاً أبطالاً هناك."]],
    sfx: (c) => [0.4, 0.8, 1.2, 1.6, 2, 2.4, 2.8, 3.2, 3.6, 4].map((t) => [t, "step"] as [number, string]),
    draw: (g, c) => {
      const sc = c.t * 90;
      pool(g, sc, c.t);
      P(g, c, "lyrix", 300, GY + 6, { act: "walk", mood: "calm" });
    }
  },
  {
    lead: 0.5, tail: 0.5, amb: "desert",
    lines: [["lyrix", "ما هذا؟! ثلاثة رجال يطاردون ولداً!"]],
    sfx: (c) => [[0.4, "gasp"], [0.6, "step"], [0.9, "step"], [1.2, "step"], [1.5, "step"], [1.8, "step"], [2.1, "step"], [2.4, "step"]],
    draw: (g, c) => {
      pool(g, 0, c.t);
      const fx = move(c.t, 0.2, 3, -120, 1100);
      P(g, c, "lyrix", 190, GY + 6, { act: "idle", mood: "wow", dir: 1 });
      P(g, c, "fouad", fx, GY + 14, { act: "run", mood: "scared" });
      P(g, c, "m1", fx - 210, GY + 8, { act: "run", mood: "angry" });
      P(g, c, "m2", fx - 300, GY + 6, { act: "run", mood: "angry" });
      P(g, c, "m3", fx - 390, GY + 10, { act: "run", mood: "angry" });
      dust(g, fx - 230, GY + 20, c.t, 6, 0.8);
    }
  },
  {
    lead: 0.5, tail: 0.6, amb: "desert",
    lines: [["lyrix", "أيها السادة! هل تساعدونني في رفع هذا الحديد؟"], ["m1", "حديد؟! تعال هنا أيها الولد المزعج!"]],
    sfx: (c) => [[c.at(1), "honk"], [c.at(1) + 0.7, "whoosh"]],
    draw: (g, c) => {
      pool(g, 0, c.t);
      rect(g, 140, 440, 150, 20, 6, "#9aa6b5");
      rect(g, 150, 420, 130, 20, 6, "#b6c1cf");
      const k = prog(c.t, c.at(1) + 0.3, c.dur);
      const lx = lerp(280, -80, ease(k));
      P(g, c, "lyrix", lx, GY + 8, { act: k > 0 ? "run" : "offer", mood: k > 0 ? "scared" : "happy" });
      P(g, c, "m1", lerp(560, 200, ease(k)), GY + 8, { act: k > 0 ? "run" : "idle", mood: "angry" });
      P(g, c, "m2", lerp(690, 330, ease(k)), GY + 6, { act: k > 0 ? "run" : "idle", mood: "angry" });
      P(g, c, "m3", lerp(820, 460, ease(k)), GY + 10, { act: k > 0 ? "run" : "idle", mood: "angry" });
    }
  },
  {
    lead: 0.5, tail: 0.7, amb: "desert",
    lines: [["larry", "لا تقلق يا صديقي… البطل وصل!"], ["lyrix", "من أنت؟"], ["larry", "ساعدني وأعطني خاتماً مثل خاتمك، وأنا معك!"]],
    sfx: (c) => [[0, "engine"], [0.9, "skid"], [c.at(2), "ding"]],
    draw: (g, c) => {
      pool(g, 0, c.t);
      const bx = move(c.t, 0, 0.9, 1150, 700);
      const sp = c.t * 20;
      P(g, c, "larry", bx, GY - 24, { act: "ride", mood: "happy", dir: -1 });
      bike(g, bx, GY + 20, -1, c.t, sp);
      P(g, c, "lyrix", 300, GY + 6, { act: c.t > c.at(2) ? "point" : "idle", mood: "wow", glow: c.t > c.at(2) ? 0.6 : 0 });
    }
  },
  {
    lead: 0.5, tail: 0.6, amb: "desert",
    lines: [["lyrix", "الخطة: أنا أقود السيارة والحبل مربوط بها."], ["larry", "وأنا أشغلهم بالدراجة، مثل مشهد في فيلم!"], ["lyrix+larry", "لنبدأ الإنقاذ!"]],
    sfx: (c) => [[c.at(2), "pop"], [c.at(2) + 0.2, "honk"]],
    draw: (g, c) => {
      g.save();
      camera(g, 480, 340, 1 + 0.06 * prog(c.t, 0, c.dur), 0, c.t);
      pool(g, 0, c.t);
      car(g, 260, GY + 36, 1, c.t, 0);
      P(g, c, "lyrix", 260, GY - 16, { act: "drive", mood: c.t > c.at(2) ? "happy" : "calm", talk: c.talk("lyrix") });
      car(g, 260, GY + 36, 1, c.t, 0);
      P(g, c, "larry", 700, GY - 24, { act: c.t > c.at(1) ? "cool" : "idle", mood: "sneaky", dir: -1 });
      bike(g, 700, GY + 20, -1, c.t, 0);
      rope(g, [300, GY - 10], [640, GY - 20], 40);
      g.restore();
    }
  },
  {
    lead: 0.4, tail: 0.9, amb: "desert",
    lines: [["m2", "ما هذا الحبل؟! لقد أفلتنا بالفعل!"]],
    sfx: (c) => [[0, "engine"], [0.2, "whoosh"], [1.4, "crack"], [1.6, "thud"], [c.at(0), "gasp"]],
    draw: (g, c) => {
      const k = prog(c.t, 0, 1.6);
      g.save();
      camera(g, 480, 330, 1, c.t > 1.5 && c.t < 1.9 ? 6 : 0, c.t);
      pool(g, c.t * 380, c.t);
      speed(g, c.t);
      const cx = lerp(160, 600, ease(k));
      const bx = lerp(520, 140, ease(k));
      const sp = c.t * 30;
      P(g, c, "m1", 480 + wave(c.t, 8, 10), GY + 10, { act: k < 1 ? "run" : "tied", mood: "scared" });
      P(g, c, "m2", 600 + wave(c.t, 9, 10), GY + 8, { act: k < 1 ? "run" : "tied", mood: "scared" });
      P(g, c, "m3", 720 + wave(c.t, 10, 10), GY + 12, { act: k < 1 ? "run" : "tied", mood: "scared" });
      P(g, c, "lyrix", cx, GY - 16, { act: "drive", mood: "happy" });
      car(g, cx, GY + 36, 1, c.t, sp);
      P(g, c, "larry", bx, GY - 24, { act: "ride", mood: "happy", dir: -1 });
      bike(g, bx, GY + 20, -1, c.t, sp);
      g.restore();
    }
  },
  {
    lead: 0.5, tail: 0.7, amb: "desert",
    lines: [["fouad", "شكراً لكم… كنت قد كسرت نافذتهم بالكرة."], ["fouad", "ظنوا أنني أسرق، فهربت منهم."], ["larry", "إذاً لنذهب جميعاً ونعتذر لهم."]],
    sfx: (c) => [[c.at(0) - 0.1, "pop"]],
    draw: (g, c) => {
      pool(g, 0, c.t);
      P(g, c, "m1", 780, GY + 20, { act: "tied", mood: "angry" });
      P(g, c, "m2", 860, GY + 14, { act: "tied", mood: "angry" });
      P(g, c, "m3", 930, GY + 22, { act: "tied", mood: "angry" });
      for (const x of [780, 860, 930]) {
        for (let i = 0; i < 3; i++) curve(g, x - 36, GY - 80 + i * 22, x, GY - 70 + i * 22, x + 36, GY - 80 + i * 22, "#d9a45a", 6);
      }
      P(g, c, "fouad", 320, GY + 12, { act: c.talk("fouad") ? "idle" : "bow", mood: "sad" });
      P(g, c, "lyrix", 170, GY + 6, { act: "idle", mood: "calm", dir: 1 });
      P(g, c, "larry", 470, GY + 8, { act: "cool", mood: "happy", dir: -1 });
    }
  },
  {
    lead: 0.5, tail: 0.8, amb: "desert",
    lines: [["fouad", "نعتذر منكم، كان سوء فهم."], ["m1", "أزيلوا الحبال عنا!"], ["m3", "أنتم! توقفوا! ارجعوا!"]],
    sfx: (c) => [[c.at(1), "pop"], [c.at(2), "pop"]],
    draw: (g, c) => {
      g.save();
      camera(g, 480, 320, 1, 0, c.t);
      pool(g, 0, c.t);
      for (const [cast, x] of [["m1", 640], ["m2", 740], ["m3", 840]] as [Cast, number][]) {
        P(g, c, cast, x, GY + 14, { act: "tied", mood: "angry", talk: c.talk(cast) });
        for (let i = 0; i < 3; i++) curve(g, x - 36, GY - 80 + i * 22, x, GY - 70 + i * 22, x + 36, GY - 80 + i * 22, "#d9a45a", 6);
      }
      const k = prog(c.t, c.at(1), c.dur);
      const o = ease(k) * 340;
      P(g, c, "fouad", 330 - o, GY + 12, { act: k > 0 ? "walk" : "bow", mood: "calm", dir: -1 });
      P(g, c, "larry", 260 - o, GY + 8, { act: k > 0 ? "walk" : "idle", mood: "happy", dir: -1 });
      P(g, c, "lyrix", 190 - o, GY + 6, { act: k > 0 ? "walk" : "idle", mood: "happy", dir: -1 });
      g.restore();
    }
  },
  {
    lead: 0.5, tail: 0.8, amb: "night",
    lines: [["lyrix", "أنا ليريكس."], ["larry", "وأنا لاري."], ["fouad", "وأنا فؤاد."], ["lyrix", "سنكون فريق أبطال المستقبل!"], ["larry", "ولا تقلدني! أنا من قلت ذلك أولاً."], ["lyrix+fouad", "ههههه!"]],
    sfx: (c) => [[c.at(3), "sparkle"], [c.at(5), "pop"]],
    draw: (g, c) => {
      night(g, c.t);
      const k = c.t > c.at(3);
      P(g, c, "lyrix", 270, GY, { act: k ? "cheer" : "idle", mood: "happy", glow: k ? 0.7 : 0 });
      P(g, c, "larry", 480, GY + 6, { act: c.t > c.at(4) ? "point" : "cool", mood: c.t > c.at(4) ? "angry" : "happy" });
      P(g, c, "fouad", 690, GY + 8, { act: c.t > c.at(5) ? "hop" : "idle", mood: "happy", talk: c.talk("fouad") });
      if (k) burst(g, 480, 260, prog(c.t, c.at(3), c.at(3) + 1.2), "#ffe45e");
    }
  },
  {
    lead: 0.5, tail: 0.6, amb: "town",
    lines: [["larry", "اسم الفريق يجب أن يكون مضحكاً… ما رأيكم بـ«الدجاجات السبع»؟"], ["fouad", "لا، شكراً."], ["lyrix", "لنأخذ مثلجات أولاً، وسنفكر في الاسم."]],
    sfx: (c) => [[c.at(1), "pop"], [c.at(2), "ding"]],
    draw: (g, c) => {
      town(g, c.t);
      const x0 = move(c.t, 0, 1, -100, 0);
      P(g, c, "lyrix", 220 + x0, GY + 8, { act: "walk", mood: "happy" });
      P(g, c, "larry", 380 + x0, GY + 12, { act: "walk", mood: "happy" });
      P(g, c, "fouad", 540 + x0, GY + 14, { act: "walk", mood: c.t > c.at(1) ? "tired" : "calm" });
    }
  },
  {
    lead: 0.5, tail: 0.7, amb: "town",
    lines: [["larry", "أريد مثلجات الفراولة!"], ["fouad", "وأنا المانجو."], ["lyrix", "وأنا العلكة. هل يكفي هذا؟"], ["seller", "ثلاثون ريالاً بالضبط."]],
    sfx: (c) => [[c.at(3), "coins"], [c.at(3) + 0.4, "coins"]],
    draw: (g, c) => {
      shop(g, c.t);
      P(g, c, "seller", 700, GY - 12, { act: "idle", mood: "happy", talk: c.talk("seller") });
      rect(g, 500, 420, 440, 70, 8, "#b86a8a");
      P(g, c, "lyrix", 160, GY + 6, { act: c.t > c.at(3) ? "offer" : "idle", mood: "calm" });
      P(g, c, "larry", 300, GY + 10, { act: "idle", mood: "happy", dir: 1 });
      P(g, c, "fouad", 430, GY + 12, { act: "idle", mood: "happy", dir: 1 });
    }
  },
  {
    lead: 0.5, tail: 0.8, amb: "town",
    lines: [["fadi", "عندي عشرة ريالات فقط… أريد مثلجات الفانيلا."], ["seller", "لا تكفي يا ولد."], ["lyrix", "أنا أدفع عنه."], ["fadi", "شكراً! هل أستطيع الانضمام إليكم؟"]],
    sfx: (c) => [[c.at(1), "pop"], [c.at(2), "coins"], [c.at(3), "ding"]],
    draw: (g, c) => {
      shop(g, c.t);
      P(g, c, "seller", 700, GY - 12, { act: "idle", mood: c.t > c.at(2) ? "happy" : "calm", talk: c.talk("seller") });
      rect(g, 500, 420, 440, 70, 8, "#b86a8a");
      const sad = c.t < c.at(2);
      P(g, c, "fadi", 430, GY + 14, { act: sad ? "sad" : "hop", mood: sad ? "sad" : "happy", dir: 1, cone: c.t > c.at(2) ? "#ffffff" : undefined });
      P(g, c, "lyrix", 270, GY + 6, { act: c.t > c.at(2) ? "offer" : "idle", mood: "happy", glow: c.t > c.at(2) ? 0.5 : 0, cone: "#ff9fe0" });
      P(g, c, "larry", 150, GY + 10, { act: "cool", mood: "happy", cone: "#ff6b8b" });
    }
  },
  {
    lead: 0.5, tail: 0.9, amb: "town",
    lines: [["fadi", "وما اسم الفريق؟"], ["lyrix", "ليس لدينا اسم بعد… لكن لكل واحد منا خاتم يميّزه."], ["all", "رائع!"]],
    sfx: (c) => [[c.at(1) + 0.8, "sparkle"], [c.at(2), "pop"]],
    draw: (g, c) => {
      g.save();
      camera(g, 480, 330, 1 + 0.08 * prog(c.t, 0, c.dur), 0, c.t);
      shop(g, c.t);
      const k = prog(c.t, c.at(1) + 0.6, c.at(1) + 1.8);
      P(g, c, "lyrix", 240, GY + 6, { act: "point", mood: "happy", glow: k });
      P(g, c, "larry", 400, GY + 10, { act: c.t > c.at(2) ? "cheer" : "idle", mood: "happy" });
      P(g, c, "fouad", 540, GY + 12, { act: c.t > c.at(2) ? "cheer" : "idle", mood: "happy" });
      P(g, c, "fadi", 680, GY + 14, { act: c.t > c.at(2) ? "cheer" : "idle", mood: "wow" });
      ringGlow(g, 240 + 60, GY - 70, k * (1 - 0.3 * k));
      g.restore();
    }
  },
  {
    lead: 0.5, tail: 1.2, amb: "night",
    lines: [["lyrix", "ألا تريدون أن نعود إلى المنزل؟ كما أننا أيتام!"], ["all", "أجل!"]],
    sfx: (c) => [[c.at(1), "pop"], ...[1.5, 1.9, 2.3, 2.7, 3.1, 3.5].map((t) => [t, "step"] as [number, string])],
    draw: (g, c) => {
      night(g, c.t);
      const k = prog(c.t, c.at(1) + 0.4, c.dur - 0.4);
      const o = ease(k) * 700;
      const a: Act = k > 0 ? "walk" : c.t > c.at(1) ? "cheer" : "idle";
      P(g, c, "lyrix", 320 + o, GY, { act: a, mood: "happy" });
      P(g, c, "larry", 420 + o, GY + 6, { act: a, mood: "happy" });
      P(g, c, "fouad", 510 + o, GY + 8, { act: a, mood: "happy" });
      P(g, c, "fadi", 590 + o, GY + 10, { act: a, mood: "happy" });
      const e = prog(c.t, c.dur - 1.6, c.dur - 0.4);
      if (e > 0) {
        g.fillStyle = `rgba(11,10,46,${0.85 * e})`;
        g.fillRect(0, 0, W, H);
        g.globalAlpha = e;
        g.font = "bold 44px Tahoma, Arial";
        g.textAlign = "center";
        g.direction = "rtl";
        g.fillStyle = GOLD;
        g.fillText("نهاية الفصل الأول", 480, 280);
        g.globalAlpha = 1;
      }
    }
  }
];

const TITLE = 3.4;
const used: Partial<Record<Sp, number>> = {};
const guess = (text: string) => Math.max(1.5, text.length * 0.072 + 0.5);

const TIMED = SHOTS.map((shot) => {
  let acc = shot.lead;
  const clips = shot.lines.map(([who]) => {
    const n = used[who] ?? 0;
    used[who] = n + 1;
    return n;
  });
  const spans = shot.lines.map(([who, text], n) => {
    const a = acc;
    const b = a + (VOICES[who]?.[clips[n]]?.d ?? guess(text));
    acc = b + 0.3;
    return [a, b] as [number, number];
  });
  return { shot, spans, clips, dur: acc + shot.tail };
});

const TOTAL = TITLE + TIMED.reduce((a, s) => a + s.dur, 0);

function locate(time: number) {
  let t = Math.max(0, time - TITLE);
  let i = 0;
  while (i < TIMED.length - 1 && t >= TIMED[i].dur) {
    t -= TIMED[i].dur;
    i++;
  }
  const { shot, spans, clips, dur } = TIMED[i];
  const line = spans.findIndex(([a, b]) => t >= a && t < b);
  const cue: Cue = {
    t,
    dur,
    line,
    who: line >= 0 ? shot.lines[line][0] : null,
    at: (n) => spans[n][0],
    end: (n) => spans[n][1],
    talk: (w) => {
      if (line < 0) return false;
      const s = shot.lines[line][0];
      return s === w || (GROUPS[s]?.includes(w) ?? false);
    }
  };
  const voice = line >= 0 ? { key: `${i}-${line}`, who: shot.lines[line][0], index: clips[line], offset: t - spans[line][0] } : null;
  return { i, shot, cue, line, voice };
}

function render(g: G, time: number) {
  g.save();
  if (time < TITLE) {
    sky(g, "#0b0a2e", "#5b3fd1");
    stars(g, time, 80);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + time * 0.2;
      poly(g, [480, 250, 480 + Math.cos(a) * 800, 250 + Math.sin(a) * 800, 480 + Math.cos(a + 0.14) * 800, 250 + Math.sin(a + 0.14) * 800], "rgba(255,230,140,0.1)", 0);
    }
    const pop = back(prog(time, 0.1, 1));
    g.save();
    g.translate(480, 230);
    g.scale(pop, pop);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 110;
      oval(g, x, wave(time + i, 3, 8), 42, 42, "rgba(0,0,0,0)", 12);
      g.strokeStyle = [GOLD, "#7db4ff", "#7ee2a0", "#ff8f8a"][i];
      g.lineWidth = 12;
      g.beginPath();
      g.arc(x, wave(time + i, 3, 8), 40, 0, Math.PI * 2);
      g.stroke();
      ringGlow(g, x, wave(time + i, 3, 8), (time * 0.6 + i * 0.25) % 1 * 0.4);
    }
    g.restore();
    g.font = "900 70px Tahoma, Arial";
    g.textAlign = "center";
    g.direction = "rtl";
    g.lineWidth = 12;
    g.strokeStyle = INK;
    g.lineJoin = "round";
    g.strokeText("الخواتم العظمى", 480, 400);
    g.fillStyle = GOLD;
    g.fillText("الخواتم العظمى", 480, 400);
    g.font = "bold 30px Tahoma, Arial";
    g.fillStyle = "#ffffff";
    g.fillText("الفصل الأول: إلتقاء الأبطال", 480, 454);
    g.restore();
    return;
  }
  const { shot, cue, voice } = locate(time);
  const clip = voice ? VOICES[voice.who]?.[voice.index] : undefined;
  mouthLevel = voice ? (clip ? Number(clip.env[Math.floor(voice.offset * 20)] ?? 0) / 9 : 0.15 + Math.abs(Math.sin(time * 13)) * 0.7) : 0;
  shot.draw(g, cue);
  g.restore();
  const edge = Math.min(cue.t, cue.dur - cue.t);
  if (edge < 0.3) {
    const r = (edge / 0.3) * 600;
    g.fillStyle = INK;
    g.beginPath();
    g.rect(0, 0, W, H);
    g.arc(W / 2, H / 2, Math.max(0.1, r), 0, Math.PI * 2, true);
    g.fill();
  }
}

class Sound {
  ctx: AudioContext | null = null;
  out: GainNode | null = null;
  noise: AudioBuffer | null = null;
  amb: AudioBufferSourceNode | null = null;
  ambGain: GainNode | null = null;
  kind = "";
  next = 0;
  muted = false;
  master: GainNode | null = null;
  clips = new Map<string, AudioBuffer>();
  voice: { key: string; src: AudioBufferSourceNode; at: number; offset: number } | null = null;

  load() {
    const c = this.ctx;
    if (!c) return;
    (Object.keys(VOICES) as Sp[]).forEach((who) => {
      VOICES[who]?.forEach((clip, n) => {
        const bin = atob(clip.data);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        c.decodeAudioData(bytes.buffer, (buf) => this.clips.set(`${who}${n}`, buf), () => undefined);
      });
    });
  }

  speak(v: { key: string; who: Sp; index: number; offset: number } | null) {
    const c = this.ctx;
    if (!c || !this.master || !this.out) return;
    this.out.gain.setTargetAtTime(v ? 0.45 : 0.8, c.currentTime, 0.08);
    if (!v) {
      this.hush();
      return;
    }
    if (this.voice?.key === v.key && Math.abs(this.voice.offset + c.currentTime - this.voice.at - v.offset) < 0.3) return;
    this.hush();
    const buf = this.clips.get(`${v.who}${v.index}`);
    if (!buf || v.offset >= buf.duration) return;
    const src = c.createBufferSource();
    src.buffer = buf;
    src.connect(this.master);
    src.start(0, v.offset);
    this.voice = { key: v.key, src, at: c.currentTime, offset: v.offset };
  }

  hush() {
    this.voice?.src.stop();
    this.voice = null;
  }

  start() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(this.ctx.destination);
      this.out = this.ctx.createGain();
      this.out.gain.value = 0.8;
      this.out.connect(this.master);
      this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.load();
    }
    void this.ctx.resume();
  }

  mute(m: boolean) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 1;
  }

  hiss(type: BiquadFilterType, f0: number, f1: number, dur: number, vol: number, delay = 0) {
    const c = this.ctx;
    if (!c || !this.out || !this.noise) return;
    const t = c.currentTime + delay;
    const src = c.createBufferSource();
    const f = c.createBiquadFilter();
    const v = c.createGain();
    src.buffer = this.noise;
    src.loop = true;
    f.type = type;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    v.gain.setValueAtTime(0.001, t);
    v.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.05, dur / 4));
    v.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f).connect(v).connect(this.out);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  tone(f0: number, f1: number, dur: number, vol: number, delay = 0) {
    const c = this.ctx;
    if (!c || !this.out) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const v = c.createGain();
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    v.gain.setValueAtTime(0.001, t);
    v.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    v.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(v).connect(this.out);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  play(n: string) {
    if (n === "step") this.hiss("lowpass", 600, 150, 0.09, 0.16);
    if (n === "thud") { this.tone(130, 40, 0.3, 0.5); this.hiss("lowpass", 500, 80, 0.25, 0.4); }
    if (n === "rumble") { this.hiss("lowpass", 190, 60, 1.7, 0.9); this.tone(58, 36, 1.4, 0.25); }
    if (n === "crack") for (let i = 0; i < 5; i++) this.hiss("highpass", 1800, 900, 0.06, 0.35, i * 0.06);
    if (n === "whoosh") this.hiss("bandpass", 250, 1800, 0.7, 0.55);
    if (n === "boing") { this.tone(150, 520, 0.16, 0.25); this.tone(520, 240, 0.2, 0.18, 0.15); }
    if (n === "pop") this.tone(300, 900, 0.08, 0.35);
    if (n === "chomp") { this.hiss("bandpass", 900, 300, 0.12, 0.6); this.hiss("bandpass", 1300, 500, 0.1, 0.45, 0.15); }
    if (n === "chop") { this.hiss("highpass", 4000, 800, 0.18, 0.4); this.tone(200, 70, 0.2, 0.4, 0.1); }
    if (n === "engine") { this.tone(70, 190, 1.2, 0.28); this.hiss("lowpass", 400, 200, 1.2, 0.3); }
    if (n === "honk") { this.tone(420, 420, 0.28, 0.25); this.tone(530, 530, 0.28, 0.22); }
    if (n === "skid") this.hiss("highpass", 3200, 1400, 0.6, 0.32);
    if (n === "ding") { this.tone(1320, 1320, 0.45, 0.22); this.tone(1760, 1760, 0.6, 0.16, 0.12); }
    if (n === "sparkle") for (let i = 0; i < 6; i++) this.tone(1200 + i * 280, 1500 + i * 280, 0.18, 0.14, i * 0.07);
    if (n === "coins") for (let i = 0; i < 3; i++) this.tone(2400 + i * 300, 2400 + i * 300, 0.07, 0.16, i * 0.07);
    if (n === "gasp") this.hiss("bandpass", 500, 1200, 0.25, 0.25);
    if (n === "paper") for (let i = 0; i < 3; i++) this.hiss("highpass", 3200, 2000, 0.1, 0.14, i * 0.12);
  }

  ambient(kind: string) {
    const c = this.ctx;
    if (!c || !this.out || !this.noise) return;
    if (kind !== this.kind) {
      this.stopAmbient();
      this.kind = kind;
      const src = c.createBufferSource();
      const f = c.createBiquadFilter();
      const v = c.createGain();
      src.buffer = this.noise;
      src.loop = true;
      f.type = "lowpass";
      f.frequency.value = kind === "desert" ? 700 : kind === "town" ? 500 : 350;
      v.gain.value = kind === "desert" ? 0.12 : kind === "town" ? 0.05 : 0.035;
      src.connect(f).connect(v).connect(this.out);
      src.start();
      this.amb = src;
      this.ambGain = v;
    }
    if (c.currentTime > this.next) {
      this.next = c.currentTime + 1.6 + Math.random() * 2.5;
      if (kind === "village") for (let i = 0; i < 3; i++) this.tone(2500 + Math.random() * 700, 3500, 0.07, 0.03, i * 0.11);
      if (kind === "town") this.hiss("bandpass", 500, 400, 0.4, 0.05);
      if (kind === "night") for (let i = 0; i < 5; i++) this.tone(4200, 4200, 0.03, 0.02, i * 0.06);
    }
  }

  stopAmbient() {
    this.amb?.stop();
    this.ambGain?.disconnect();
    this.amb = null;
    this.ambGain = null;
    this.kind = "";
  }
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const CSS = `
.rf-app{min-height:100vh;display:flex;flex-direction:column;justify-content:center;background:#1c1236;color:#fff;font-family:Tahoma,"Segoe UI",Arial,sans-serif}
.rf-app *{box-sizing:border-box}
.rf-app button{font:inherit;border:0;border-radius:12px;padding:9px 14px;background:#4a3590;color:#fff;cursor:pointer}
.rf-screen{display:flex;flex-direction:column;justify-content:center;gap:10px;width:100%;max-width:1100px;margin:0 auto;padding:10px}
.rf-title{margin:0;text-align:center;font-size:20px;color:#ffe45e}
.rf-stage{position:relative;width:100%;max-width:calc((100vh - 140px) * 16 / 9);min-width:280px;margin:0 auto;border-radius:16px;overflow:hidden;background:#000;aspect-ratio:16/9;container-type:inline-size}
.rf-stage canvas{display:block;width:100%;height:100%}
.rf-sub{position:absolute;left:0;right:0;bottom:2%;display:flex;justify-content:center;padding:0 3%;text-align:center;pointer-events:none}
.rf-sub p{margin:0;font-size:13px;font-size:clamp(11px,2.7cqw,30px);line-height:1.55;background:rgba(20,10,35,.78);padding:.2em .8em;border-radius:.6em}
.rf-cover{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(20,10,35,.5)}
.rf-app .rf-cover button{background:#ffb300;color:#2c1b2e;font-weight:bold;font-size:18px;padding:12px 26px}
.rf-app button.rf-fs{position:absolute;top:8px;left:8px;display:flex;padding:7px;background:rgba(20,10,35,.65);z-index:2}
.rf-controls{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;font-size:13px}
.rf-controls input{flex:1;min-width:140px;accent-color:#ffb300}
.rf-app.rf-full{position:fixed;inset:0;z-index:9999;min-height:0;background:#000;overflow:hidden}
.rf-full .rf-screen{position:absolute;top:0;left:0;width:100vw;height:100vh;height:100dvh;max-width:none;padding:0;align-items:center}
.rf-full .rf-stage{width:min(100vw,calc(100vh * 16 / 9));width:min(100vw,calc(100dvh * 16 / 9));max-width:none;min-width:0;border-radius:0;flex:none}
.rf-full .rf-controls{position:absolute;left:0;right:0;bottom:0;padding:8px 14px;background:rgba(20,10,35,.84);flex-wrap:nowrap}
.rf-full.rf-show .rf-sub{bottom:64px}
@media (orientation:portrait){
.rf-full .rf-screen{width:100vh;width:100dvh;height:100vw;transform-origin:top left;transform:translateX(100vw) rotate(90deg)}
.rf-full .rf-stage{width:min(100vh,calc(100vw * 16 / 9));width:min(100dvh,calc(100vw * 16 / 9))}
}
`;

export function GreatRingsChapter1() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const sound = useRef(new Sound());
  const time = useRef(0);
  const playingRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [isFull, setIsFull] = useState(false);
  const [show, setShow] = useState(true);
  const [touched, setTouched] = useState(0);
  const [ui, setUi] = useState({ t: 0, who: null as Sp | null, text: "", ended: false });

  const setPlay = (v: boolean) => {
    playingRef.current = v;
    setPlaying(v);
  };

  useEffect(() => {
    const s = sound.current;
    let raf = 0;
    let last = performance.now();
    let prevShot = -1;
    let prevT = 0;
    let sig = "";
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (playingRef.current) time.current = Math.min(TOTAL, time.current + dt);
      const t = time.current;
      const ended = t >= TOTAL;
      const g = canvas.current?.getContext("2d");
      if (g) {
        g.setTransform(1.5, 0, 0, 1.5, 0, 0);
        render(g, started ? t : 2.4);
      }
      let who: Sp | null = null;
      let text = "";
      if (t >= TITLE) {
        const { i, shot, cue, line, voice } = locate(t);
        if (line >= 0) [who, text] = shot.lines[line];
        if (playingRef.current && !ended) {
          s.ambient(shot.amb);
          s.speak(voice);
          const from = i === prevShot && cue.t - prevT < 0.5 && cue.t >= prevT ? prevT : cue.t - dt;
          shot.sfx(cue).forEach(([at, name]) => {
            if (at > from && at <= cue.t) s.play(name);
          });
        }
        prevShot = i;
        prevT = cue.t;
      }
      if (!playingRef.current || ended) {
        s.stopAmbient();
        s.hush();
      }
      if (t < TITLE) s.hush();
      if (ended && playingRef.current) setPlay(false);
      const next = `${Math.floor(t * 4)}|${text}|${ended}`;
      if (next !== sig) {
        sig = next;
        setUi({ t, who, text, ended });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      s.stopAmbient();
      s.hush();
    };
  }, [started]);

  useEffect(() => {
    const hidden = () => {
      if (document.hidden) setPlay(false);
    };
    const change = () => {
      if (!document.fullscreenElement) setIsFull(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFull(false);
    };
    document.addEventListener("visibilitychange", hidden);
    document.addEventListener("fullscreenchange", change);
    window.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("visibilitychange", hidden);
      document.removeEventListener("fullscreenchange", change);
      window.removeEventListener("keydown", key);
    };
  }, []);

  useEffect(() => {
    if (!isFull || !playing || !show) return;
    const timer = window.setTimeout(() => setShow(false), 3000);
    return () => window.clearTimeout(timer);
  }, [isFull, playing, show, touched]);

  const toggle = () => {
    sound.current.start();
    if (time.current >= TOTAL) time.current = 0;
    setStarted(true);
    setPlay(!playingRef.current);
  };

  const toggleFull = async () => {
    if (isFull) {
      setIsFull(false);
      setShow(true);
      if (document.fullscreenElement) void document.exitFullscreen();
      return;
    }
    setIsFull(true);
    setShow(true);
    try {
      await root.current?.requestFullscreen?.();
      const orientation = screen.orientation as unknown as { lock?: (o: string) => Promise<void> };
      await orientation?.lock?.("landscape");
    } catch {
      return;
    }
  };

  const seek = (v: number) => {
    time.current = Math.max(0, Math.min(TOTAL, v));
    setStarted(true);
  };

  const visible = !isFull || show || !playing;

  return (
    <div className={`rf-app${isFull ? " rf-full" : ""}${visible ? " rf-show" : ""}`} ref={root} dir="rtl">
      <style>{CSS}</style>
      <div className="rf-screen">
        {!isFull && <h1 className="rf-title">الخواتم العظمى</h1>}
        <div className="rf-stage" onClick={() => (isFull && playing ? setShow(!show) : toggle())}>
          <canvas ref={canvas} width={W * 1.5} height={H * 1.5} />
          {started && ui.text && ui.who && (
            <div className="rf-sub">
              <p>
                <b style={{ color: COLORS[ui.who] }}>{NAMES[ui.who]}: </b>
                {ui.text}
              </p>
            </div>
          )}
          {!playing && (
            <div className="rf-cover">
              <button>{ui.ended ? "إعادة الحلقة" : started ? "▶ أكمل" : "▶ شغّل الحلقة"}</button>
            </div>
          )}
          {visible && (
            <button className="rf-fs" aria-label="ملء الشاشة" onClick={(e) => { e.stopPropagation(); void toggleFull(); }}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d={isFull ? "M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6" : "M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6"} />
              </svg>
            </button>
          )}
        </div>
        {visible && (
          <div className="rf-controls" dir="ltr" onPointerDown={() => setTouched((v) => v + 1)}>
            <button onClick={toggle} aria-label="تشغيل">{playing ? "❚❚" : "▶"}</button>
            <button onClick={() => seek(time.current - 10)}>-10</button>
            <input type="range" min={0} max={TOTAL} step="any" value={ui.t} onChange={(e) => seek(Number(e.target.value))} />
            <button onClick={() => seek(time.current + 10)}>+10</button>
            <span>{fmt(ui.t)} / {fmt(TOTAL)}</span>
            <button onClick={() => { sound.current.mute(!muted); setMuted(!muted); }}>{muted ? "🔇" : "🔊"}</button>
          </div>
        )}
      </div>
    </div>
  );
}


createRoot(document.getElementById("root")!).render(<GreatRingsChapter1 />);
