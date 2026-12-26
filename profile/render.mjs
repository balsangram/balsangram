import {readFile, writeFile, mkdir, rm} from 'node:fs/promises';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const c = JSON.parse(await readFile('profile/config.json', 'utf8'));

let subset, icons = {}, font;
try {
  subset = (await import('subset-font')).default;
  icons = await import('simple-icons');
  font = await readFile('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2');
} catch {
  font = await readFile('profile/JetBrainsMono-Regular.otf');
}

let photo;
try {
  const sharp = require('sharp');
  const {data, info} = await sharp(c.photo)
    .resize(24, 24, {fit: 'cover', position: 'attention'})
    .removeAlpha()
    .raw()
    .toBuffer({resolveWithObject: true});
  photo = {data, info};
} catch {}

const esc = s => String(s ?? '').replace(/[&<>"']/g, x => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
}[x]));

const builtinIcons = {
  github: 'M12 1.27a11 11 0 00-3.48 21.46c.55.09.73-.24.73-.53v-1.85c-3.03.66-3.67-1.45-3.67-1.45-.5-1.26-1.21-1.6-1.21-1.6-.99-.68.07-.67.07-.67 1.1.08 1.67 1.13 1.67 1.13.97 1.66 2.54 1.18 3.16.9.1-.7.38-1.18.69-1.45-2.42-.27-4.96-1.21-4.96-5.38 0-1.19.42-2.16 1.12-2.92-.11-.28-.49-1.39.11-2.89 0 0 .92-.29 3 1.12a10.4 10.4 0 015.46 0c2.08-1.41 3-1.12 3-1.12.6 1.5.22 2.61.11 2.89.7.76 1.12 1.73 1.12 2.92 0 4.18-2.55 5.1-4.98 5.37.39.34.74 1.01.74 2.04v3.02c0 .29.19.63.74.53A11 11 0 0012 1.27z',
  linkedin: 'M19 3a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14m-.5 15.5v-5.3a3.26 3.26 0 00-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 011.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 001.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 00-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z',
  portfolio: 'M12 2a10 10 0 100 20 10 10 0 000-20zm7.93 9h-3.09a15.3 15.3 0 00-1.36-5.04A8.03 8.03 0 0119.93 11zM12 4.04c.83 1.2 1.97 3.74 2.26 6.96H9.74c.29-3.22 1.43-5.76 2.26-6.96zM4.07 13h3.09c.19 1.84.69 3.6 1.36 5.04A8.03 8.03 0 014.07 13zm3.09-2H4.07a8.03 8.03 0 014.45-5.04A15.3 15.3 0 007.16 11zM12 19.96c-.83-1.2-1.97-3.74-2.26-6.96h4.52c-.29 3.22-1.43 5.76-2.26 6.96zm3.48-1.92c.67-1.44 1.17-3.2 1.36-5.04h3.09a8.03 8.03 0 01-4.45 5.04z',
  email: 'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zm8 7.6L4.8 6.8A.5.5 0 004 7.2v.4l8 5.2 8-5.2v-.4a.5.5 0 00-.8-.4L12 11.6z',
  python: 'M12 2c-3.8 0-3.6 1.6-3.6 1.6v1.7h3.7v.6H6.9S4 5.6 4 9.5s2.5 3.8 2.5 3.8h1.5v-1.8s-.1-2.5 2.5-2.5h4.2s2.4 0 2.4-2.3V4.3S17.4 2 12 2zm-2.3 1.4a.75.75 0 110 1.5.75.75 0 010-1.5zM12 22c3.8 0 3.6-1.6 3.6-1.6v-1.7h-3.7v-.6h5.2s2.9.3 2.9-3.6-2.5-3.8-2.5-3.8H16v1.8s.1 2.5-2.5 2.5H9.3s-2.4 0-2.4 2.3v2.4S6.6 22 12 22zm2.3-1.4a.75.75 0 110-1.5.75.75 0 010 1.5z',
  go: 'M2 9.5h4.2v1.6H2V9.5zm-1 2.6h4v1.6H1v-1.6zm2 2.6h3.5v1.6H3v-1.6zm8.2-6.2a4.3 4.3 0 100 8.6 4.3 4.3 0 000-8.6zm0 2.2a2.1 2.1 0 110 4.2 2.1 2.1 0 010-4.2zm7.6-2.2a4.3 4.3 0 100 8.6 4.3 4.3 0 000-8.6zm0 2.2a2.1 2.1 0 110 4.2 2.1 2.1 0 010-4.2z',
  typescript: 'M3 3h18v18H3V3zm10.7 13.7v-4.6h1.6V10.6h-5v1.5h1.6v4.6h1.8zm3.7.2c1.6 0 2.6-.8 2.6-2.1 0-1.1-.6-1.7-2-2.2-.9-.3-1.2-.5-1.2-.9 0-.4.4-.6.9-.6.5 0 1 .2 1.5.5l.6-1.3c-.6-.4-1.3-.6-2.1-.6-1.5 0-2.5.8-2.5 2.1 0 1.1.7 1.7 2 2.2.9.3 1.2.5 1.2.9 0 .4-.4.7-1 .7-.7 0-1.4-.3-1.9-.8l-.7 1.3c.6.5 1.5.8 2.6.8z',
  javascript: 'M3 3h18v18H3V3zm8.6 13.3c0-1.6 0-5.7 0-5.7H9.8v5.5c0 .9-.4 1.3-1.1 1.3-.5 0-.8-.2-1.1-.6l-1.3.9c.5.9 1.4 1.4 2.5 1.4 1.7 0 2.8-.9 2.8-2.8zm4.2 2.8c1.7 0 2.8-.8 2.8-2.2 0-1.2-.7-1.8-2.2-2.3l-.5-.2c-.9-.3-1.3-.5-1.3-1 0-.4.4-.7 1-.7.6 0 1 .2 1.4.8l1.3-.9c-.6-.9-1.4-1.4-2.7-1.4-1.5 0-2.6.9-2.6 2.2 0 1.2.7 1.9 2.1 2.4l.5.2c.9.3 1.3.5 1.3 1 0 .5-.5.8-1.2.8-.8 0-1.4-.4-1.8-1l-1.4.8c.6 1.1 1.7 1.7 3.3 1.7z',
  html5: 'M4 3l1.5 16.5L12 21.5l6.5-2L20 3H4zm12.8 5.2H9.3l.2 2.2h7.1l-.6 6.2-4 1.1-4-1.1-.3-3h2.1l.1 1.5 2.1.6 2.1-.6.2-2.5H7.6L7 6.1h10l-.2 2.1z',
  css3: 'M4 3l1.5 16.5L12 21.5l6.5-2L20 3H4zm12.8 5.2l-.3 2.1H9.6l.2 2h6.5l-.6 5-3.7 1-3.7-1-.3-2.6h2.1l.1 1.2 1.8.5 1.8-.5.2-2H8L7.4 6.1h9.6l-.2 2.1z',
  fastapi: 'M12 2a10 10 0 100 20 10 10 0 000-20zm1.2 4.5l-4.5 7h3.5l-1.4 4.5 4.5-7h-3.5l1.4-4.5z',
  nodejs: 'M12 2l8.7 5v10L12 22l-8.7-5V7L12 2zm0 3.2L6.2 8.5v6.8l5.8 3.3 5.8-3.3V8.5L12 5.2zm0 2.8a4 4 0 110 8 4 4 0 010-8z',
  express: 'M3 8h7v2H5v2h4v2H5v2h5v2H3V8zm10 0h2.2l2.3 3.4L19.8 8H22l-3.4 4.9L22.2 18H20l-2.5-3.7L15 18h-2.2l3.6-5.1L13 8z',
  django: 'M6 4h3v13.5c0 2.2-1.1 3.5-3.4 3.5-1 0-1.9-.2-2.6-.5v-2.2c.6.3 1.3.4 1.9.4.9 0 1.1-.5 1.1-1.5V4zm6 4.5h3v8.4c0 2.4-.9 3.6-2.9 3.6-.6 0-1.2-.1-1.7-.3v-2.1c.4.1.8.2 1.1.2.4 0 .5-.3.5-1V8.5zm0-4.5h3v2.6h-3V4z',
  flask: 'M9 3h6v2h-1.2v4.3l4.6 7.5c.6 1-.1 2.2-1.3 2.2H6.9c-1.2 0-1.9-1.2-1.3-2.2l4.6-7.5V5H9V3zm2 7.2L7.7 16h8.6L13 10.2V5h-2v5.2z',
  gin: 'M12 3l8 4v10l-8 4-8-4V7l8-4zm-4 6v6h2v-4l2 2 2-2v4h2V9l-4 4-4-4z',
  restapis: 'M5 7h14v2H5V7zm0 4h10v2H5v-2zm0 4h14v2H5v-2zm13-4l3 2-3 2v-4z',
  graphql: 'M12 2l8.6 5v10L12 22l-8.6-5V7L12 2zm0 2.4L5.6 15.6h12.8L12 4.4z',
  react: 'M12 10.1a1.9 1.9 0 100 3.8 1.9 1.9 0 000-3.8zm0-2.6c4.9 0 8.8 2 8.8 4.5s-3.9 4.5-8.8 4.5-8.8-2-8.8-4.5 3.9-4.5 8.8-4.5z',
  nextjs: 'M12 2a10 10 0 108.5 15.3L9.8 6.5H8v11h1.8V9.3l9.2 9.2A10 10 0 0012 2zm3.5 5h1.8v6.2l-1.8-1.9V7z',
  redux: 'M14.8 16.2a2.2 2.2 0 112.1 2.7c-1.1 0-2-.8-2.1-1.9-.6.1-1.3.1-2 .1-3.3 0-6-2.4-6-5.4 0-1.6.7-3 1.9-4a2.2 2.2 0 112.2-1.8c-.4.6-.9 1.2-1.2 1.9a3.4 3.4 0 00-1 2.4c0 2 1.8 3.6 4.1 3.6.7 0 1.4-.1 2-.4zm-7.1 2.4a2.2 2.2 0 11-2-2.8c.5 0 1 .2 1.4.5.9-1.9 2.7-3.4 4.9-3.9-.1-.7-.1-1.4 0-2.1-2.8.6-5 2.6-6 5.2-.1.4-.2.8-.2 1.2.8.5 1.4 1.1 1.9 1.9z',
  reactquery: 'M12 3a9 9 0 106.3 15.4l2.1 2.1 1.4-1.4-2.1-2.1A9 9 0 0012 3zm0 2.5a6.5 6.5 0 110 13 6.5 6.5 0 010-13zm-2 4.5l2-2 2 2-2 2-2-2zm0 4l2-2 2 2-2 2-2-2z',
  materialui: 'M3 5l9 5.2L21 5v7l-3 1.7V8.4l-6 3.5-6-3.5v8.2L3 14.9V5zm9 10.4l6-3.5V16l-6 3.5-6-3.5v-2.1l6 3.5z',
  tailwindcss: 'M12 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C15.6 7.2 14.5 6 12 6zm-5 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3-1-1-2.1-2.2-4.6-2.2z',
  mongodb: 'M12 2c-.4 1.6-4.5 5.5-4.5 10.5 0 4.1 2.6 6.8 4 7.8V22h1v-1.7c1.4-1 4-3.7 4-7.8C16.5 7.5 12.4 3.6 12 2z',
  postgresql: 'M12 3c-4.4 0-7.5 2.7-7.5 6.8 0 3.7 2.2 6.8 5.2 7.6v2.8c0 1 .8 1.8 1.8 1.8h1c1 0 1.8-.8 1.8-1.8v-2.8c3-.8 5.2-3.9 5.2-7.6C19.5 5.7 16.4 3 12 3zm-2.5 5.5a1 1 0 110 2 1 1 0 010-2zm5 0a1 1 0 110 2 1 1 0 010-2z',
  mysql: 'M4 16c2-5 5-8 8-8s5 2.5 6.5 6.5l1.5.5v2h-3c-1-3-2.5-5-5-5s-4 2-5.5 6H4v-2z',
  sqlite: 'M5 4h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2zm2 4v2h10V8H7zm0 4v2h10v-2H7zm0 4v2h6v-2H7z',
  redis: 'M12 3l9 3.6L12 10.2 3 6.6 12 3zm-9 7.2l9 3.6 9-3.6v2.6l-9 3.6-9-3.6v-2.6zm0 4.6l9 3.6 9-3.6v2.6L12 21l-9-3.6v-2.6z',
  prisma: 'M12 2L3.5 17.6 12 22l8.5-4.4L12 2zm0 4.2l5.2 9.6L12 18.5V6.2z',
  aws: 'M6.5 14.5h11a3.5 3.5 0 00.7-6.9A5 5 0 008.3 6.3 4 4 0 004 10.2a4 4 0 002.5 4.3zm-2 3.3c4.8 2.4 10.2 2.4 15 0l-.8-1.5c-4.2 2-9.2 2-13.4 0l-.8 1.5z',
  azure: 'M13.2 3L6 17.5h4.2l2.3-4.6 3.5 4.6H21L13.2 3zm-4.5 5.2L3 17.5h3.5l3.6-6.9-1.4-2.4z',
  docker: 'M3 13h18v1.5c0 3.2-2.7 5.5-6.8 5.5H8.5C5.2 20 3 17.6 3 14.5V13zm2-3h3v2.2H5V10zm3.8 0h3v2.2h-3V10zm3.8 0h3v2.2h-3V10zm-3.8-3h3v2.2h-3V7zm3.8 0h3v2.2h-3V7z',
  nginx: 'M12 2l8.7 5v10L12 22l-8.7-5V7L12 2zm-3.5 6v8h1.8v-5l3.4 5h1.8V8h-1.8v5L10.3 8H8.5z',
  linux: 'M12 2a4 4 0 00-4 4v3.2c-1.5 1.4-2.5 3.5-2.5 5.8 0 2.3 1.5 4 3.5 4h6c2 0 3.5-1.7 3.5-4 0-2.3-1-4.4-2.5-5.8V6a4 4 0 00-4-4zm-1.5 4a.8.8 0 110 1.6.8.8 0 010-1.6zm3 0a.8.8 0 110 1.6.8.8 0 010-1.6z',
  git: 'M21.4 11.1l-8.5-8.5a1.3 1.3 0 00-1.8 0l-1.8 1.8 2.2 2.2a1.5 1.5 0 011.9 1.9l2.1 2.1a1.5 1.5 0 11-.9.9l-2-2v5.3a1.5 1.5 0 11-1.2 0V9.3a1.5 1.5 0 01-.8-2L8.4 5.1 2.6 11a1.3 1.3 0 000 1.8l8.5 8.5a1.3 1.3 0 001.8 0l8.5-8.5a1.3 1.3 0 000-1.7z',
  githubactions: 'M12 2a10 10 0 100 20 10 10 0 000-20zm-1.5 5.5l6 4.5-6 4.5v-9z',
  paymentgateways: 'M3 6a2 2 0 012-2h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V6zm2 2v2h14V8H5zm0 5v5h14v-5H5zm2 2h4v1.5H7V15z',
  firebase: 'M5.5 18.5L8 4l3.5 6.5L15 6l3.5 12.5-6.5 3.5-6.5-3.5z',
  zoho: 'M3 7h8v10H3V7zm10 0h8v4h-8V7zm0 6h8v4h-8v-4z',
  tally: 'M4 18h3v-6H4v6zm6 0h3V6h-3v12zm6 0h3v-9h-3v9z',
  websockets: 'M7 7l-4 5 4 5v-3h6v-4H7V7zm10 0v3h-6v4h6v3l4-5-4-5z'
};

const fontCache = new Map();
const cards = [];

const label = (x, y, s, size = 18, color = '', extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" ${color ? `fill="${color}"` : ''} ${extra}>${esc(s)}</text>`;

function icon(name, x, y, size, color) {
  const norm = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const alias = {
    gogolang: 'go',
    expressjs: 'express',
    reactjs: 'react',
    reactnative: 'react',
    nodejs: 'nodedotjs',
    nextjs: 'nextdotjs',
    materialui: 'mui',
    firebasecloudmessaging: 'firebase',
    aws: 'amazonwebservices',
    azure: 'microsoftazure'
  }[norm] ?? norm;
  const builtinKey = {
    gogolang: 'go',
    expressjs: 'express',
    reactjs: 'react',
    reactnative: 'react',
    nodejs: 'nodejs',
    nextjs: 'nextjs',
    firebasecloudmessaging: 'firebase'
  }[norm] ?? norm;
  const si = Object.values(icons).find(o => o?.slug === alias || o?.slug === norm);
  const path = si?.path ?? builtinIcons[builtinKey];
  return path
    ? `<path d="${path}" fill="${color}" transform="translate(${x} ${y}) scale(${size / 24})"/>`
    : `<path d="M${x + size * 0.3} ${y + size * 0.2} l${-size * 0.22} ${size * 0.3} ${size * 0.22} ${size * 0.3} M${x + size * 0.7} ${y + size * 0.2} l${size * 0.22} ${size * 0.3} ${-size * 0.22} ${size * 0.3}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>`;
}

function wrapLines(text, maxChars, maxLines = 14) {
  const words = String(text ?? '').split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w.length > maxChars ? w.slice(0, maxChars - 1) + '…' : w;
      if (lines.length === maxLines) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

function sectionTitle(x, y, w, title, p) {
  return (
    label(x, y, title, 19, p.accent, 'font-weight="700" letter-spacing="1.2"') +
    `<line x1="${x}" y1="${y + 12}" x2="${w - x}" y2="${y + 12}" stroke="${p.border}" stroke-width="1"/>` +
    `<line x1="${x}" y1="${y + 12}" x2="${x + 140}" y2="${y + 12}" stroke="${p.accent}" stroke-width="2.5" class="rule-draw"/>` +
    `<circle cx="${x + 3}" cy="${y + 12}" r="3" fill="${p.accent}" class="title-glint"/>`
  );
}

async function getSubsetFont(chars) {
  if (fontCache.has(chars)) return {data: fontCache.get(chars), fmt: subset ? 'woff2' : 'opentype'};
  let f = font;
  if (subset) {
    f = await subset(font, chars, {targetFormat: 'woff2'});
  } else {
    const {execFileSync} = await import('node:child_process');
    const {mkdtemp} = await import('node:fs/promises');
    const {tmpdir} = await import('node:os');
    const dir = await mkdtemp(tmpdir() + '/font-');
    try {
      execFileSync('pyftsubset', ['profile/JetBrainsMono-Regular.otf', '--text=' + chars, '--output-file=' + dir + '/font.otf'], {stdio: 'ignore'});
      f = await readFile(dir + '/font.otf');
    } catch {
      f = font;
    } finally {
      await rm(dir, {recursive: true, force: true});
    }
  }
  fontCache.set(chars, f);
  return {data: f, fmt: subset ? 'woff2' : 'opentype'};
}

// Smooth, attractive, classic CSS animations
const classicCss = p => `
  svg { fill: ${p.text}; }
  text { font-family: JetBrains, monospace; }
  .fade-in { animation: fadeSlide .35s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d, 0s); }
  .rule-draw { transform-box: fill-box; transform-origin: left center; animation: ruleGrow .42s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d, .03s); }
  .soft-breath { animation: softBreath 4.2s ease-in-out infinite; animation-delay: var(--d, 0s); }
  .pulse-ring { transform-box: fill-box; transform-origin: center; animation: pulseRing 2.8s ease-out infinite; animation-delay: var(--d, 0s); }
  .beam-wide { animation: beamWide 4.8s ease-in-out infinite; }
  .beam-half { animation: beamHalf 4.2s ease-in-out infinite; animation-delay: var(--d, 0s); }
  .title-glint { animation: titleGlint 3.6s ease-in-out infinite; }
  .rail-flow { animation: railFlow 4.6s ease-in-out infinite; }
  .pill-wave { animation: pillWave 3.8s ease-in-out infinite; animation-delay: var(--d, 0s); }
  .icon-pop { transform-box: fill-box; transform-origin: center; animation: iconPop 3.4s ease-in-out infinite; animation-delay: var(--d, 0s); }
  .arrow-glide { transform-box: fill-box; animation: arrowGlide 2.6s ease-in-out infinite; animation-delay: var(--d, 0s); }
  .badge-glow { animation: badgeGlow 3s ease-in-out infinite; animation-delay: var(--d, 0s); }
  @keyframes fadeSlide { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes ruleGrow { from { transform: scaleX(0); opacity: .25; } to { transform: scaleX(1); opacity: 1; } }
  @keyframes softBreath { 0%,100% { opacity: .78; } 50% { opacity: 1; } }
  @keyframes pulseRing { 0% { opacity: .75; transform: scale(1); } 75%,100% { opacity: 0; transform: scale(2.3); } }
  @keyframes badgeGlow { 0%,100% { opacity: .88; } 50% { opacity: 1; stroke-width: 2; } }
  @keyframes beamWide { 0%,100% { transform: translateX(0px); opacity: .35; } 50% { transform: translateX(710px); opacity: .95; } }
  @keyframes beamHalf { 0%,100% { transform: translateX(0px); opacity: .35; } 50% { transform: translateX(300px); opacity: .95; } }
  @keyframes titleGlint { 0%,100% { transform: translateX(0px); opacity: .4; } 50% { transform: translateX(134px); opacity: 1; } }
  @keyframes railFlow { 0%,100% { transform: translateY(0px); opacity: .35; } 50% { transform: translateY(var(--span, 200px)); opacity: 1; } }
  @keyframes pillWave { 0%,100% { transform: translateY(0px); opacity: .88; } 50% { transform: translateY(-2px); opacity: 1; } }
  @keyframes iconPop { 0%,100% { transform: scale(1); } 50% { transform: scale(1.07); } }
  @keyframes arrowGlide { 0%,100% { transform: translate(0,0); opacity: .75; } 50% { transform: translate(2.5px,-2.5px); opacity: 1; } }
  @media (prefers-reduced-motion: reduce) {
    .fade-in,.rule-draw,.soft-breath,.pulse-ring,.beam-wide,.beam-half,.title-glint,.rail-flow,.pill-wave,.icon-pop,.arrow-glide,.badge-glow {
      animation: none !important; opacity: 1 !important; transform: none !important;
    }
  }
`;

async function card(name, w, h, fn, alt, href) {
  for (const theme of ['light', 'dark']) {
    const p = c.colors[theme];
    const body = fn(p);

    const rawText = body.replace(/<[^>]*>/g, '') + ' ';
    const decoded = rawText
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'");
    const chars = [...new Set(decoded)].join('');
    const {data: f, fmt} = await getSubsetFont(chars);
    const mime = subset ? 'woff2' : 'otf';

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
      `<style>@font-face{font-family:JetBrains;src:url(data:font/${mime};base64,${f.toString('base64')}) format('${fmt}')}${classicCss(p)}</style>` +
      `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="12" fill="${p.card}" stroke="${p.border}" stroke-width="1.5"/>` +
      `${body}</svg>`;

    await writeFile(`profile/cards/${name}-${theme}.svg`, svg);
  }
  cards.push({name, alt, href, w});
}

await rm('profile/cards', {recursive: true, force: true});
await mkdir('profile/cards', {recursive: true});

// Base width 900px matches GitHub's README width (~860-896px) at ~1:1 scale so 17-18px renders true-to-size!
const W = 900;
const HALF_W = 440;

// 1. HEADER & SUMMARY
const summaryLines = wrapLines(c.summary, 74, 7);
const headerH = 216 + summaryLines.length * 28 + 22;
await card('header', W, headerH, p => {
  let s = `<rect x="20" y="1" width="${W - 40}" height="2.5" rx="1.5" fill="${p.border}"/>`;
  s += `<rect x="20" y="1" width="150" height="3" rx="1.5" fill="${p.accent}" class="beam-wide"/>`;

  // Avatar / Classic Monogram
  s += `<rect x="28" y="28" width="96" height="96" rx="16" fill="${p.accentSoft}" stroke="${p.accent}" stroke-width="1.5" class="soft-breath"/>`;
  if (photo) {
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 24; x++) {
        const i = (y * 24 + x) * photo.info.channels;
        const lum = (photo.data[i] * 0.299 + photo.data[i + 1] * 0.587 + photo.data[i + 2] * 0.114) / 255;
        const op = (0.2 + (1 - lum) * 0.8).toFixed(2);
        s += `<rect x="${36 + x * 3.3}" y="${36 + y * 3.3}" width="2.8" height="2.8" rx="0.6" fill="${p.accent}" opacity="${op}"/>`;
      }
    }
  } else {
    const initials = c.name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    s += label(51, 90, initials, 38, p.accent, 'font-weight="700"');
  }

  // Name, Role & Contact
  s += `<g class="fade-in" style="--d:.02s">`;
  s += label(144, 64, c.name, 34, p.text, 'font-weight="700" letter-spacing="1.2"');
  s += label(144, 96, c.role, 19.5, p.accent, 'font-weight="700"');
  s += label(144, 124, `${c.phone}  ·  ${c.email}  ·  ${c.location}`, 15.5, p.muted);
  s += `</g>`;

  // Divider
  s += `<line x1="28" y1="148" x2="${W - 28}" y2="148" stroke="${p.border}" stroke-width="1" class="rule-draw" style="--d:.05s"/>`;

  // Summary (fast entrance, ~17.5px true size on GitHub)
  s += `<g class="fade-in" style="--d:.05s">`;
  s += `<circle cx="34" cy="174" r="4.5" fill="${p.accent}" class="soft-breath"/>`;
  s += `<circle cx="34" cy="174" r="4.5" fill="none" stroke="${p.accent}" stroke-width="1.5" class="pulse-ring"/>`;
  s += label(48, 180, 'SUMMARY', 18.5, p.accent, 'font-weight="700" letter-spacing="1.1"');
  summaryLines.forEach((line, i) => {
    s += label(28, 214 + i * 28, line, 18, p.text);
  });
  s += `</g>`;
  return s;
}, `${c.name} — ${c.role}`);

// 2. PROFESSIONAL EXPERIENCE
const expBullets = c.experience.bullets.map(b => wrapLines(b, 72, 4));
let expY = 132;
const expPositions = expBullets.map(lines => {
  const y = expY;
  expY += lines.length * 27 + 14;
  return {y, lines};
});
const expH = expY + 12;

await card('experience', W, expH, p => {
  let s = sectionTitle(28, 42, W, 'EXPERIENCE', p);
  s += `<g class="fade-in" style="--d:.03s">`;
  s += label(28, 90, `${c.experience.title}  |  ${c.experience.company}`, 20.5, p.text, 'font-weight="700"');
  s += `</g>`;

  const lastY = expPositions[expPositions.length - 1].y;
  const span = Math.max(40, lastY - 122);
  s += `<line x1="36" y1="122" x2="36" y2="${lastY + 4}" stroke="${p.border}" stroke-width="1.8"/>`;
  s += `<circle cx="36" cy="122" r="3.5" fill="${p.accent}" class="rail-flow" style="--span:${span}px"/>`;

  expPositions.forEach(({y, lines}, i) => {
    s += `<g class="fade-in" style="--d:${(0.04 + i * 0.03).toFixed(2)}s">`;
    s += `<circle cx="36" cy="${y - 6}" r="4.5" fill="${p.accent}" class="soft-breath" style="--d:${i * 0.5}s"/>`;
    lines.forEach((line, li) => {
      s += label(54, y + li * 27, line, 17.8, p.text);
    });
    s += `</g>`;
  });

  return s;
}, 'Professional Experience');

// 3. SKILLS (with crisp icon + text pills per skill)
function splitSkills(str) {
  const out = [];
  let cur = '';
  let depth = 0;
  for (const ch of str) {
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) {
      if (cur.trim()) out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

const skillStartX = 248;
const skillMaxX = W - 40;
let skillY = 74;

const skillPositions = c.skills.map(row => {
  const rawItems = splitSkills(row.items);
  const pills = [];
  const notes = [];
  let cx = skillStartX;
  let cy = 10;

  for (const raw of rawItems) {
    let labelText = raw;
    let iconName = raw;
    const paren = raw.match(/^([^(]+)\(([^)]+)\)$/);
    if (paren && raw.length > 20) {
      labelText = paren[1].trim();
      iconName = labelText;
      notes.push(`${labelText}: ${paren[2].trim()}`);
    }
    const pw = Math.ceil(labelText.length * 9 + 42);
    if (cx + pw > skillMaxX) {
      cx = skillStartX;
      cy += 38;
    }
    pills.push({x: cx, y: cy, w: pw, label: labelText, iconName});
    cx += pw + 8;
  }

  const noteLines = notes.flatMap(n => wrapLines(n, 64, 3));
  let noteStart = cy + 44;
  const rowH = noteLines.length
    ? noteStart + noteLines.length * 22 + 6
    : cy + 42;

  const y = skillY;
  skillY += rowH + 10;
  return {category: row.category, pills, noteLines, noteStart, y, rowH};
});
const skillsH = skillY + 12;

await card('skills', W, skillsH, p => {
  let s = sectionTitle(28, 42, W, 'SKILLS', p);
  skillPositions.forEach((row, i) => {
    s += `<g class="fade-in" style="--d:${(0.03 + i * 0.03).toFixed(2)}s">`;
    s += `<rect x="28" y="${row.y}" width="${W - 56}" height="${row.rowH}" rx="9" fill="${p.surface}" stroke="${p.border}"/>`;
    s += `<rect x="38" y="${row.y + 10}" width="194" height="32" rx="7" fill="${p.accentSoft}"/>`;
    s += label(50, row.y + 32, row.category, 16.5, p.accent, 'font-weight="700"');
    row.pills.forEach((pill, pi) => {
      s += `<g class="pill-wave" style="--d:${((i * 4 + pi) % 10) * 0.25}s">`;
      s += `<rect x="${pill.x}" y="${row.y + pill.y}" width="${pill.w}" height="32" rx="7" fill="${p.card}" stroke="${p.border}"/>`;
      s += icon(pill.iconName, pill.x + 9, row.y + pill.y + 8, 16, p.accent);
      s += label(pill.x + 31, row.y + pill.y + 21, pill.label, 15, p.text);
      s += `</g>`;
    });
    row.noteLines.forEach((line, li) => {
      s += label(skillStartX, row.y + row.noteStart + li * 22 + 10, line, 14, p.muted);
    });
    s += `</g>`;
  });
  return s;
}, 'Technical Skills');

// 4. PROJECTS HEADER
await card('projects', W, 68, p => sectionTitle(28, 42, W, 'PROJECTS', p), 'Projects');

// 5. PROJECT CARDS (1 full-width 900px card per row with Main Features & animated highlight badge)
const PROJ_H = 244;
for (let i = 0; i < 4; i++) {
  const a = c.projects[i];
  const badgeText = a.badge ?? 'PROJECT';
  const badgeW = Math.ceil(badgeText.length * 8.4 + 40);
  const badgeX = W - 28 - badgeW;

  await card('project' + i, W, PROJ_H, p => {
    let s = `<rect x="20" y="1" width="${W - 40}" height="2.5" rx="1.5" fill="${p.border}"/>`;
    s += `<rect x="20" y="1" width="150" height="3" rx="1.5" fill="${p.accent}" class="beam-wide" style="animation-delay:${(i * 0.7).toFixed(2)}s"/>`;
    s += `<g class="fade-in" style="--d:${(0.03 + i * 0.03).toFixed(2)}s">`;

    // Title + Pulsing Status Dot
    s += `<circle cx="34" cy="36" r="4.5" fill="${p.accent}" class="soft-breath" style="--d:${i * 0.5}s"/>`;
    s += `<circle cx="34" cy="36" r="4.5" fill="none" stroke="${p.accent}" stroke-width="1.3" class="pulse-ring" style="--d:${i * 0.5}s"/>`;
    s += label(50, 42, a.name, 20, p.accent, 'font-weight="700"');

    // Animated Highlight Badge (e.g. 11K+ USERS)
    s += `<rect x="${badgeX}" y="20" width="${badgeW}" height="32" rx="16" fill="${p.accentSoft}" stroke="${p.accent}" stroke-width="1.2" class="badge-glow" style="--d:${i * 0.4}s"/>`;
    s += `<circle cx="${badgeX + 16}" cy="36" r="3.5" fill="${p.accent}" class="soft-breath"/>`;
    s += `<circle cx="${badgeX + 16}" cy="36" r="3.5" fill="none" stroke="${p.accent}" stroke-width="1.2" class="pulse-ring"/>`;
    s += label(badgeX + 27, 41, badgeText, 13.5, p.accent, 'font-weight="700" letter-spacing="0.6"');

    // Subtitle
    s += label(28, 70, a.summary ?? '', 16, p.muted);

    // Main Features 2x2 Panel
    s += `<rect x="28" y="86" width="${W - 56}" height="100" rx="10" fill="${p.surface}" stroke="${p.border}"/>`;
    s += label(44, 108, 'MAIN FEATURES', 13, p.accent, 'font-weight="700" letter-spacing="1.1"');
    (a.features ?? []).slice(0, 4).forEach((feat, fi) => {
      const col = fi % 2;
      const row = Math.floor(fi / 2);
      const fx = col === 0 ? 44 : 458;
      const fy = 136 + row * 30;
      s += `<circle cx="${fx + 4}" cy="${fy - 5}" r="3" fill="${p.accent}" class="soft-breath" style="--d:${fi * 0.35}s"/>`;
      s += label(fx + 16, fy, feat, 15.8, p.text);
    });

    // Bottom Feature Tags
    let px = 28;
    (a.tags ?? []).forEach((t, ti) => {
      const pw = Math.ceil(t.length * 8.4 + 22);
      if (px + pw > W - 28) return;
      s += `<g class="pill-wave" style="--d:${((i * 3 + ti) % 8) * 0.28}s">`;
      s += `<rect x="${px}" y="200" width="${pw}" height="28" rx="7" fill="${p.surface}" stroke="${p.border}"/>`;
      s += label(px + 11, 219, t, 13.5, p.accent, 'font-weight="700"');
      s += `</g>`;
      px += pw + 8;
    });

    s += `</g>`;
    return s;
  }, a.name, a.url);
}

// 6. EDUCATION CARD
await card('education', W, 126, p => {
  let s = sectionTitle(28, 36, W, 'EDUCATION', p);
  s += `<g class="fade-in" style="--d:.04s">`;
  s += label(28, 80, c.education.degree, 16.5, p.text, 'font-weight="700"');
  s += label(28, 106, c.education.institution, 15.5, p.muted);
  s += `<rect x="${W - 104}" y="62" width="76" height="30" rx="7" fill="${p.accentSoft}" stroke="${p.border}"/>`;
  s += label(W - 86, 83, c.education.year, 16, p.accent, 'font-weight="700"');
  s += `</g>`;
  return s;
}, 'Education');

// 7. CONTACT & LINKS (compact 4-across single row)
const LINK_W = 214;
for (let i = 0; i < 4; i++) {
  const a = c.links[i];
  await card('link' + i, LINK_W, 64, p => {
    let s = `<g class="fade-in" style="--d:${(0.03 + i * 0.03).toFixed(2)}s">`;
    s += `<g class="icon-pop" style="--d:${i * 0.4}s">`;
    s += `<rect x="12" y="14" width="36" height="36" rx="9" fill="${p.accentSoft}" stroke="${p.border}"/>`;
    s += icon(a.label, 21, 23, 18, p.accent);
    s += `</g>`;
    s += label(58, 38, a.label, 16, p.text, 'font-weight="700"');
    s += label(LINK_W - 28, 38, '↗', 16, p.accent, `class="arrow-glide" style="--d:${i * 0.35}s" font-weight="700"`);
    s += `</g>`;
    return s;
  }, a.label, a.url);
}

function picture(a, width) {
  const s = `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${a.name}-dark.svg"><img src="profile/cards/${a.name}-light.svg" width="${width}" alt="${esc(a.alt)}"></picture>`;
  return a.href ? `<a href="${esc(a.href)}">${s}</a>` : s;
}

const rows = [
  ['header'],
  ['experience'],
  ['skills'],
  ['projects'],
  ['project0'],
  ['project1'],
  ['project2'],
  ['project3'],
  ['education'],
  ['link0', 'link1', 'link2', 'link3']
];

const byName = Object.fromEntries(cards.map(x => [x.name, x]));
let md = '<div align="center">\n\n';
for (const row of rows) {
  const width = row.length === 4 ? '24.4%' : row.length === 2 ? '49%' : '100%';
  md += row.map(n => picture(byName[n], width)).join(' ') + '\n\n';
}
md += '</div>\n';

await writeFile('README.md', md);
console.log(`Rendered ${cards.length * 2} SVGs.`);
