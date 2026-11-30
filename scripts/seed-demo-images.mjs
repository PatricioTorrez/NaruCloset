#!/usr/bin/env node
/**
 * Fotos de PRUEBA para los productos de seed-demo: ilustraciones de estudio (silueta de la prenda
 * en su color exacto, fondo cálido, sombra y textura de tela), una por color de cada producto.
 *   node --env-file=.env.local scripts/seed-demo-images.mjs            → sube a Storage y registra
 *   node --env-file=.env.local scripts/seed-demo-images.mjs --preview <carpeta>  → solo genera archivos locales
 * Solo toca productos con variantes "DEMO-". Omite los colores que ya tienen foto.
 * Usa sharp (ya instalado como dependencia de Next.js) y la clave secret (solo terminal).
 */
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { createClient } from '@supabase/supabase-js';

const BUCKET = 'product-images';
const W = 1200;
const H = 1500;
const CX = 600;

// ───────────────────────── Color ─────────────────────────
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (hex, target, t) => toHex(rgb(hex).map((v, i) => v + (target[i] - v) * t));
const lum = (hex) => { const [r, g, b] = rgb(hex); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };

// ───────────────────────── Siluetas ─────────────────────────
// Prenda superior: hombros en y=330, mitad de ancho hw, largo len, mangas short|long|puff|none.
function top({ hw = 190, len = 800, sleeve = 'short', neck = 'crew', flare = 0, neckW = 85 }) {
  const sy = 330;
  const ny = sy - 30;
  const hem = sy + len;
  const armY = sy + (sleeve === 'none' ? 230 : sleeve === 'long' ? 240 : 210);
  // Puntos de la manga derecha, de hombro a axila; la izquierda es su espejo en orden inverso.
  const pts = {
    none: [['L', hw - 10, sy + 20], ['Q', hw - 30, sy + 150, hw, armY]],
    long: [['L', hw, sy], ['L', hw + 150, sy + 640], ['L', hw + 60, sy + 660], ['L', hw, armY]],
    puff: [['L', hw, sy], ['Q', hw + 210, sy + 20, hw + 150, sy + 250], ['L', hw + 40, sy + 250], ['L', hw, armY]],
    short: [['L', hw, sy], ['L', hw + 170, sy + 110], ['L', hw + 110, sy + 250], ['L', hw, armY]],
  }[sleeve];
  const seg = (p, s) => p[0] === 'Q' ? `Q ${CX + s * p[1]} ${p[2]} ${CX + s * p[3]} ${p[4]}` : `L ${CX + s * p[1]} ${p[2]}`;
  const right = pts.map((p) => seg(p, 1));
  // Espejo inverso: se recorre de la axila al hombro.
  const ends = [[hw, armY], ...pts.slice(0, -1).map((p) => p[0] === 'Q' ? [p[3], p[4]] : [p[1], p[2]]).reverse(), [neckW, ny]];
  const left = [];
  const rev = [...pts].reverse();
  for (let i = 0; i < rev.length; i++) {
    const p = rev[i];
    const to = ends[i + 1];
    left.push(p[0] === 'Q' ? `Q ${CX - p[1]} ${p[2]} ${CX - to[0]} ${to[1]}` : `L ${CX - to[0]} ${to[1]}`);
  }
  const neckLine = neck === 'v' ? `L ${CX} ${sy + 170} L ${CX + neckW} ${ny}` : `Q ${CX} ${sy + 70} ${CX + neckW} ${ny}`;
  return [`M ${CX - neckW} ${ny}`, neckLine, ...right, `L ${CX + hw + flare} ${hem}`,
    `Q ${CX} ${hem + 25} ${CX - hw - flare} ${hem}`, `L ${CX - hw} ${armY}`, ...left, 'Z'].join(' ');
}

// Puño de manga larga a la altura y, sobre los bordes reales de la manga.
function cuffs(hw, y, sw = 10) {
  const outer = hw + 150 * ((y - 330) / 640);
  const inner = hw + 60 * ((y - 570) / 420);
  return [-1, 1].map((s) => `<path d="M ${CX + s * (outer - 4)} ${y} L ${CX + s * (inner + 4)} ${y + 16}" stroke-width="${sw}"/>`).join('');
}

// Las siluetas devuelven { body, details, hanger } con la prenda en `body` y trazos en `details`.
const SHAPES = {
  tee: ({ oversize }) => {
    const hw = oversize ? 230 : 190;
    return {
      hanger: true,
      body: top({ hw, len: oversize ? 820 : 780, sleeve: 'short' }),
      details: `<path d="M ${CX - 85} 300 Q ${CX} 400 ${CX + 85} 300" fill="none" stroke-width="10"/>`
        + `<path d="M ${CX - hw} 540 L ${CX - hw - 110} 580" /><path d="M ${CX + hw} 540 L ${CX + hw + 110} 580"/>`,
    };
  },
  blouse: ({ puff, v }) => ({
    hanger: true,
    body: top({ hw: 175, len: 700, sleeve: puff ? 'puff' : 'long', neck: v ? 'v' : 'crew', flare: 20 }),
    details: v
      ? `<path d="M ${CX - 85} 300 L ${CX} 500 L ${CX + 85} 300" fill="none" stroke-width="8"/>`
      : `<path d="M ${CX - 85} 300 Q ${CX} 400 ${CX + 85} 300" fill="none" stroke-width="8"/>`
        + `<path d="M ${CX - 330} 575 Q ${CX - 260} 600 ${CX - 215} 575" fill="none"/><path d="M ${CX + 330} 575 Q ${CX + 260} 600 ${CX + 215} 575" fill="none"/>`,
  }),
  shirt: () => ({
    hanger: true,
    body: top({ hw: 195, len: 820, sleeve: 'long', neck: 'v', neckW: 70 }),
    details: `<path d="M ${CX - 70} 300 L ${CX - 10} 440 L ${CX - 120} 400 Z M ${CX + 70} 300 L ${CX + 10} 440 L ${CX + 120} 400 Z" stroke-width="7"/>`
      + `<line x1="${CX}" y1="440" x2="${CX}" y2="1150"/>`
      + [520, 640, 760, 880, 1000].map((y) => `<circle cx="${CX + 18}" cy="${y}" r="9" stroke-width="4"/>`).join('')
      + `<path d="M ${CX + 60} 520 h 100 v 110 q -50 20 -100 0 Z" fill="none"/>`
      + cuffs(195, 920, 6),
  }),
  sweater: ({ cable, oversize, cardigan }) => {
    const hw = oversize ? 235 : 200;
    let d = `<path d="M ${CX - 85} 300 Q ${CX} 390 ${CX + 85} 300" fill="none" stroke-width="12"/>`;
    for (let i = 0; i < 6; i++) d += `<line x1="${CX - hw + 4}" y1="${1050 + i * 14}" x2="${CX + hw - 4}" y2="${1050 + i * 14}" stroke-width="3"/>`;
    d += cuffs(hw, 920, 14);
    if (cable) for (const off of [-110, 0, 110]) {
      let p = `M ${CX + off} 430`;
      for (let y = 430; y < 1040; y += 60) p += ` q 22 30 0 60`;
      let p2 = `M ${CX + off} 430`;
      for (let y = 430; y < 1040; y += 60) p2 += ` q -22 30 0 60`;
      d += `<path d="${p}" fill="none" stroke-width="7"/><path d="${p2}" fill="none" stroke-width="7"/>`;
    }
    if (cardigan) {
      d += `<line x1="${CX}" y1="350" x2="${CX}" y2="1130" stroke-width="6"/>`
        + [480, 610, 740, 870, 1000].map((y) => `<circle cx="${CX + 22}" cy="${y}" r="12" stroke-width="5"/>`).join('')
        + `<rect x="${CX - 190}" y="820" width="120" height="130" rx="8" fill="none"/><rect x="${CX + 70}" y="820" width="120" height="130" rx="8" fill="none"/>`;
    }
    return { hanger: true, body: top({ hw, len: 790, sleeve: 'long' }), details: d };
  },
  hoodie: () => ({
    hanger: true,
    body: top({ hw: 210, len: 800, sleeve: 'long' })
      + ` M ${CX - 130} 300 Q ${CX - 160} 120 ${CX} 110 Q ${CX + 160} 120 ${CX + 130} 300 Z`,
    details: `<path d="M ${CX - 100} 300 Q ${CX} 420 ${CX + 100} 300" fill="none" stroke-width="10"/>`
      + `<line x1="${CX - 30}" y1="380" x2="${CX - 35}" y2="560" stroke-width="7"/><line x1="${CX + 30}" y1="380" x2="${CX + 35}" y2="560" stroke-width="7"/>`
      + `<path d="M ${CX - 170} 1000 L ${CX - 120} 820 L ${CX + 120} 820 L ${CX + 170} 1000 Z" fill="none"/>`
      + `<line x1="${CX - 210}" y1="1070" x2="${CX + 210}" y2="1070" stroke-width="5"/>`
      + cuffs(210, 920, 14),
  }),
  coat: () => ({
    hanger: true,
    body: top({ hw: 215, len: 1020, sleeve: 'long', neck: 'v', neckW: 90, flare: 50 }),
    details: `<path d="M ${CX - 90} 300 L ${CX - 170} 470 L ${CX - 40} 560 M ${CX + 90} 300 L ${CX + 170} 470 L ${CX + 40} 560" fill="none" stroke-width="8"/>`
      + `<line x1="${CX + 40}" y1="560" x2="${CX + 60}" y2="1370"/>`
      + [600, 740].flatMap((y) => [`<circle cx="${CX - 70}" cy="${y}" r="13" stroke-width="5"/>`, `<circle cx="${CX + 110}" cy="${y}" r="13" stroke-width="5"/>`]).join('')
      + `<rect x="${CX - 225}" y="820" width="450" height="46" rx="6" fill="none" stroke-width="7"/>`
      + `<rect x="${CX - 30}" y="810" width="60" height="66" rx="6" fill="none" stroke-width="6"/>`
      + cuffs(215, 900, 10),
  }),
  jacket: () => ({
    hanger: true,
    body: top({ hw: 215, len: 600, sleeve: 'long', neck: 'v', neckW: 80 }),
    details: `<path d="M ${CX - 80} 300 L ${CX - 150} 410 L ${CX - 10} 470 M ${CX + 80} 300 L ${CX + 150} 410 L ${CX + 10} 470" fill="none" stroke-width="8"/>`
      + `<line x1="${CX}" y1="470" x2="${CX}" y2="940"/>`
      + [540, 660, 780, 890].map((y) => `<circle cx="${CX + 25}" cy="${y}" r="11" stroke-width="5"/>`).join('')
      + `<path d="M ${CX - 190} 520 h 120 v 120 l -60 20 l -60 -20 Z M ${CX + 70} 520 h 120 v 120 l -60 20 l -60 -20 Z" fill="none" stroke-width="6"/>`
      + `<line x1="${CX - 215}" y1="880" x2="${CX + 215}" y2="880" stroke-width="6"/>`
      + cuffs(215, 900, 10),
  }),
  dress: ({ shirt }) => shirt
    ? {
        hanger: true,
        body: top({ hw: 175, len: 1000, sleeve: 'short', neck: 'v', neckW: 70, flare: 120 }),
        details: `<path d="M ${CX - 70} 300 L ${CX - 10} 430 L ${CX - 115} 390 Z M ${CX + 70} 300 L ${CX + 10} 430 L ${CX + 115} 390 Z" stroke-width="7"/>`
          + `<line x1="${CX}" y1="430" x2="${CX}" y2="1340"/>`
          + [500, 600, 700, 880, 1000, 1120].map((y) => `<circle cx="${CX + 16}" cy="${y}" r="9" stroke-width="4"/>`).join('')
          + `<rect x="${CX - 185}" y="760" width="370" height="40" rx="6" fill="none" stroke-width="7"/>`,
      }
    : {
        hanger: true,
        body: `M ${CX - 160} 380 Q ${CX} 430 ${CX + 160} 380 L ${CX + 150} 660 Q ${CX + 300} 1000 ${CX + 320} 1360 Q ${CX} 1400 ${CX - 320} 1360 Q ${CX - 300} 1000 ${CX - 150} 660 Z`,
        details: `<line x1="${CX - 140}" y1="390" x2="${CX - 230}" y2="340" stroke-width="26" stroke-linecap="round"/>`
          + `<line x1="${CX + 140}" y1="390" x2="${CX + 230}" y2="340" stroke-width="26" stroke-linecap="round"/>`
          + `<path d="M ${CX - 150} 660 Q ${CX} 690 ${CX + 150} 660" fill="none" stroke-width="7"/>`
          + `<path d="M ${CX - 60} 700 Q ${CX - 120} 1000 ${CX - 160} 1360 M ${CX + 60} 700 Q ${CX + 120} 1000 ${CX + 160} 1360" fill="none" stroke-width="4" opacity="0.6"/>`,
      },
  skirt: () => {
    let d = `<rect x="${CX - 175}" y="300" width="350" height="70" rx="10" fill="none" stroke-width="7"/>`;
    for (let i = -6; i <= 6; i++) d += `<line x1="${CX + i * 26}" y1="372" x2="${CX + i * 55}" y2="1290" stroke-width="4"/>`;
    return { hanger: false, body: `M ${CX - 175} 300 L ${CX + 175} 300 L ${CX + 175} 370 L ${CX + 360} 1290 Q ${CX} 1330 ${CX - 360} 1290 L ${CX - 175} 370 Z`, details: d };
  },
  pants: ({ wide }) => {
    const o = wide ? 280 : 210; // ancho exterior en el dobladillo
    const i = wide ? 35 : 25;
    return {
      hanger: false,
      body: `M ${CX - 205} 250 L ${CX + 205} 250 L ${CX + o} 1340 L ${CX + i} 1340 L ${CX} 680 L ${CX - i} 1340 L ${CX - o} 1340 Z`,
      details: `<line x1="${CX - 205}" y1="320" x2="${CX + 205}" y2="320" stroke-width="7"/>`
        + `<path d="M ${CX} 320 L ${CX} 560 Q ${CX - 10} 600 ${CX - 50} 600" fill="none" stroke-width="6"/>`
        + `<path d="M ${CX - 200} 330 Q ${CX - 110} 360 ${CX - 100} 470 M ${CX + 200} 330 Q ${CX + 110} 360 ${CX + 100} 470" fill="none" stroke-width="6"/>`
        + `<line x1="${CX - (o + i) / 2 - 30}" y1="700" x2="${CX - (o + i) / 2}" y2="1330" stroke-width="3" opacity="0.6"/>`
        + `<line x1="${CX + (o + i) / 2 + 30}" y1="700" x2="${CX + (o + i) / 2}" y2="1330" stroke-width="3" opacity="0.6"/>`
        + [-150, -60, 60, 150].map((x) => `<rect x="${CX + x - 8}" y="248" width="16" height="78" rx="4" stroke-width="4"/>`).join(''),
    };
  },
  shorts: () => ({
    hanger: false,
    body: `M ${CX - 230} 420 L ${CX + 230} 420 L ${CX + 300} 1020 L ${CX + 30} 1040 L ${CX} 830 L ${CX - 30} 1040 L ${CX - 300} 1020 Z`,
    details: `<rect x="${CX - 230}" y="420" width="460" height="80" rx="10" fill="none" stroke-width="7"/>`
      + [-200, -150, -100, -50, 0, 50, 100, 150, 200].map((x) => `<line x1="${CX + x}" y1="425" x2="${CX + x}" y2="495" stroke-width="3"/>`).join('')
      + `<path d="M ${CX - 25} 500 q -10 90 -40 120 M ${CX + 25} 500 q 10 90 40 120" fill="none" stroke-width="6"/>`
      + `<path d="M ${CX - 30} 500 Q ${CX - 70} 640 ${CX - 20} 780 M ${CX + 30} 500 Q ${CX + 70} 640 ${CX + 20} 780" fill="none" stroke-width="5"/>`,
  }),
  tote: () => ({
    hanger: false,
    body: `M ${CX - 300} 560 L ${CX + 300} 560 L ${CX + 330} 1290 Q ${CX} 1310 ${CX - 330} 1290 Z`,
    details: `<path d="M ${CX - 170} 570 Q ${CX - 170} 230 ${CX} 230 Q ${CX + 170} 230 ${CX + 170} 570" fill="none" stroke-width="40" stroke-linecap="round" data-fill="1"/>`
      + `<line x1="${CX - 300}" y1="640" x2="${CX + 300}" y2="640" stroke-width="5"/>`
      + `<rect x="${CX - 120}" y="760" width="240" height="200" rx="6" fill="none" stroke-width="5" stroke-dasharray="14 10"/>`,
  }),
  scarf: () => {
    let d = '';
    for (const x of [-120, 70]) {
      for (let k = 0; k < 10; k++) d += `<line x1="${CX + x + 12 + k * 10}" y1="${x < 0 ? 1290 : 1190}" x2="${CX + x + 12 + k * 10}" y2="${(x < 0 ? 1290 : 1190) + 70}" stroke-width="6" stroke-linecap="round"/>`;
      for (let y = 420; y < (x < 0 ? 1280 : 1180); y += 36) d += `<line x1="${CX + x + 4}" y1="${y}" x2="${CX + x + 116}" y2="${y + 10}" stroke-width="3" opacity="0.55"/>`;
    }
    return {
      hanger: true,
      body: `M ${CX - 125} 330 L ${CX - 5} 330 L ${CX - 5} 1290 L ${CX - 125} 1290 Z M ${CX + 65} 330 L ${CX + 185} 330 L ${CX + 185} 1190 L ${CX + 65} 1190 Z M ${CX - 125} 330 Q ${CX + 30} 270 ${CX + 185} 330 L ${CX + 185} 400 Q ${CX + 30} 350 ${CX - 125} 400 Z`,
      details: d,
    };
  },
};

const KIND = {
  'blusa-lino-manga-globo': ['blouse', { puff: true }],
  'blusa-satinada-cuello-v': ['blouse', { v: true }],
  'playera-basica-algodon': ['tee', {}],
  'playera-oversize-lavada': ['tee', { oversize: true }],
  'camisa-oxford': ['shirt', {}],
  'camisa-lino': ['shirt', {}],
  'sueter-punto-trenzado': ['sweater', { cable: true }],
  'cardigan-oversize': ['sweater', { oversize: true, cardigan: true }],
  'sudadera-capucha': ['hoodie', {}],
  'sudadera-cuello-redondo': ['sweater', {}],
  'trench-clasico': ['coat', {}],
  'chamarra-mezclilla': ['jacket', {}],
  'vestido-midi-lino': ['dress', {}],
  'vestido-camisero': ['dress', { shirt: true }],
  'falda-plisada-midi': ['skirt', {}],
  'pantalon-wide-leg': ['pants', { wide: true }],
  'pantalon-chino': ['pants', {}],
  'shorts-lino': ['shorts', {}],
  'bolsa-tote-lona': ['tote', {}],
  'bufanda-tejida': ['scarf', {}],
};

function render(slug, hex, variant = 0) {
  const [kind, opts] = KIND[slug];
  const { body, details, hanger } = SHAPES[kind](opts);
  const light = lum(hex) > 0.75;
  const dark = lum(hex) < 0.18;
  const line = dark ? mix(hex, [255, 255, 255], 0.22) : mix(hex, [30, 25, 22], light ? 0.22 : 0.3);
  const bg1 = light ? '#E9E0D4' : '#F5F1EB';
  const bg2 = light ? '#D9CCBC' : '#E6DCCF';
  const sheen = slug.includes('satinada') ? 0.32 : 0.14;
  const seed = (slug.length * 31 + variant * 7) % 97;
  // stroke del tote: las asas usan el color de la prenda.
  const det = details.replace(/data-fill="1"/g, `stroke="${hex}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></radialGradient>
    <linearGradient id="shade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="${sheen}"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.16"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22"/></filter>
    <filter id="fabric" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${seed}" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${dark ? 0.35 : 0.22} 0"/>
      <feComposite in2="SourceGraphic" operator="in"/>
    </filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 0.19  0 0 0 0 0.17  0 0 0 0 0.16  0 0 0 0.05 0"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" filter="url(#grain)"/>
  <ellipse cx="${CX + 20}" cy="1410" rx="380" ry="26" fill="#302B28" opacity="0.10" filter="url(#shadow)"/>
  ${hanger ? `<g fill="none" stroke="#A68D7B" stroke-width="14" stroke-linecap="round" stroke-linejoin="round">
    <path d="M ${CX} 230 L ${CX} 175 Q ${CX} 150 ${CX + 22} 140 Q ${CX + 50} 125 ${CX + 45} 95 Q ${CX + 38} 62 ${CX + 5} 62 Q ${CX - 25} 64 ${CX - 30} 92"/>
    <path d="M ${CX - 330} 345 L ${CX} 232 L ${CX + 330} 345 Z"/></g>` : ''}
  <path d="${body}" fill="#302B28" opacity="0.22" transform="translate(16 26)" filter="url(#shadow)" fill-rule="nonzero"/>
  <g fill-rule="nonzero">
    <path d="${body}" fill="${hex}" stroke="${line}" stroke-width="4" stroke-linejoin="round"/>
    <path d="${body}" fill="${hex}" filter="url(#fabric)"/>
    <path d="${body}" fill="url(#shade)"/>
  </g>
  <g fill="${hex}" stroke="${line}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${det}</g>
</svg>`;
}

async function encode(svg) {
  const base = sharp(Buffer.from(svg), { density: 72 });
  const png = await base.png().toBuffer();
  const main = await sharp(png).webp({ quality: 82 }).toBuffer();
  const thumb = await sharp(png).resize(480, 600).webp({ quality: 78 }).toBuffer();
  return { main, thumb };
}

// ───────────────────────── Ejecución ─────────────────────────
const previewIdx = process.argv.indexOf('--preview');
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.error('Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SECRET_KEY en .env.local');
  process.exit(1);
}
const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

const { data: demo, error: e1 } = await db.from('product_variants').select('product_id').like('sku', 'DEMO-%');
if (e1) throw e1;
const ids = [...new Set(demo.map((r) => r.product_id))];
const { data: products, error: e2 } = await db
  .from('products')
  .select('id, name, slug, product_colors(color_id, sort_order, colors(name, hex)), product_images(id, color_id, is_primary)')
  .in('id', ids);
if (e2) throw e2;

if (previewIdx > -1) {
  const dir = path.resolve(process.argv[previewIdx + 1] ?? 'preview');
  mkdirSync(dir, { recursive: true });
  const thumbs = [];
  for (const p of products) {
    for (const pc of p.product_colors) {
      const { thumb } = await encode(render(p.slug, pc.colors.hex));
      writeFileSync(path.join(dir, `${p.slug}_${pc.colors.name}.webp`), thumb);
      thumbs.push(thumb);
    }
  }
  // Hoja de contacto: 8 columnas de miniaturas a 240×300.
  const cols = 8;
  const small = await Promise.all(thumbs.map((t) => sharp(t).resize(240, 300).png().toBuffer()));
  const rows = Math.ceil(small.length / cols);
  await sharp({ create: { width: cols * 240, height: rows * 300, channels: 3, background: '#ffffff' } })
    .composite(small.map((input, i) => ({ input, left: (i % cols) * 240, top: Math.floor(i / cols) * 300 })))
    .png()
    .toFile(path.join(dir, '_contact.png'));
  console.log(`Vista previa: ${small.length} imágenes en ${dir}`);
  process.exit(0);
}

let uploaded = 0;
for (const p of products) {
  const withImage = new Set(p.product_images.map((i) => i.color_id));
  let hasPrimary = p.product_images.some((i) => i.is_primary);
  let order = p.product_images.length;
  const colorsSorted = [...p.product_colors].sort((a, b) => a.sort_order - b.sort_order);
  for (const pc of colorsSorted) {
    if (withImage.has(pc.color_id)) continue;
    const { main, thumb } = await encode(render(p.slug, pc.colors.hex));
    const id = randomUUID();
    const storage_path = `products/${p.id}/${id}.webp`;
    const thumb_path = `products/${p.id}/${id}_thumb.webp`;
    for (const [pathName, buf] of [[storage_path, main], [thumb_path, thumb]]) {
      const { error } = await db.storage.from(BUCKET).upload(pathName, buf, { contentType: 'image/webp', cacheControl: '31536000' });
      if (error) throw new Error(`${p.name} / ${pc.colors.name}: ${error.message}`);
    }
    const { error } = await db.from('product_images').insert({
      product_id: p.id, color_id: pc.color_id, storage_path, thumb_path, width: W, height: H,
      alt_text: `${p.name} en color ${pc.colors.name.toLowerCase()}`, sort_order: order++, is_primary: !hasPrimary,
    });
    if (error) {
      await db.storage.from(BUCKET).remove([storage_path, thumb_path]);
      throw new Error(`${p.name} / ${pc.colors.name}: ${error.message}`);
    }
    hasPrimary = true;
    uploaded++;
    console.log(`+ ${p.name} — ${pc.colors.name}`);
  }
}
console.log(`\nListo: ${uploaded} fotos subidas.`);
