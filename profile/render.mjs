import {readFile, writeFile, mkdir, rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const c = JSON.parse(await readFile('profile/config.json', 'utf8'));

let d;
try {
  d = JSON.parse(await readFile('profile/data/github.json', 'utf8'));
} catch {}

const sample = !d;
if (!d) {
  const start = new Date('2025-01-05T00:00:00Z');
  const weeks = Array.from({length: 53}, (_, w) => ({
    contributionDays: Array.from({length: 7}, (_, i) => {
      const date = new Date(+start + (w * 7 + i) * 86400000).toISOString().slice(0, 10);
      return {date, contributionCount: (w * 13 + i * 7) % 9 < 4 ? 1 + (w + i) % 4 : 0};
    })
  }));
  d = {
    commits: 120,
    prs: 18,
    issues: 9,
    stars: 24,
    repos: 12,
    followers: 30,
    languages: {Python: 36, Go: 28, TypeScript: 22, JavaScript: 14},
    calendar: {weeks, totalContributions: 240},
    currentStreak: 3,
    longestStreak: 12,
    bestStart: '2025-02-01',
    bestEnd: '2025-02-12'
  };
}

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
    .resize(40, 40, {fit: 'cover', position: 'attention'})
    .removeAlpha()
    .raw()
    .toBuffer({resolveWithObject: true});
  photo = {data, info};
} catch {}

const esc = s => String(s ?? '').replace(/[&<>"']/g, x => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
}[x]));

const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 7);

const glyph = {
  A: '01110/10001/10001/11111/10001/10001/10001',
  B: '11110/10001/10001/11110/10001/10001/11110',
  C: '01111/10000/10000/10000/10000/10000/01111',
  D: '11110/10001/10001/10001/10001/10001/11110',
  E: '11111/10000/10000/11110/10000/10000/11111',
  F: '11111/10000/10000/11110/10000/10000/10000',
  G: '01111/10000/10000/10111/10001/10001/01111',
  H: '10001/10001/10001/11111/10001/10001/10001',
  I: '11111/00100/00100/00100/00100/00100/11111',
  J: '00111/00010/00010/00010/10010/10010/01100',
  K: '10001/10010/10100/11000/10100/10010/10001',
  L: '10000/10000/10000/10000/10000/10000/11111',
  M: '10001/11011/10101/10101/10001/10001/10001',
  N: '10001/11001/10101/10011/10001/10001/10001',
  O: '01110/10001/10001/10001/10001/10001/01110',
  P: '11110/10001/10001/11110/10000/10000/10000',
  Q: '01110/10001/10001/10001/10101/10010/01101',
  R: '11110/10001/10001/11110/10100/10010/10001',
  S: '01111/10000/10000/01110/00001/00001/11110',
  T: '11111/00100/00100/00100/00100/00100/00100',
  U: '10001/10001/10001/10001/10001/10001/01110',
  V: '10001/10001/10001/10001/10001/01010/00100',
  W: '10001/10001/10001/10101/10101/10101/01010',
  X: '10001/10001/01010/00100/01010/10001/10001',
  Y: '10001/10001/01010/00100/00100/00100/00100',
  Z: '11111/00001/00010/00100/01000/10000/11111'
};

// Built-in 24x24 icon paths so every card renders crisp vector icons offline and in CI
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
  graphql: 'M12 2l8.6 5v10L12 22l-8.6-5V7L12 2zm0 2.4L5.6 15.6h12.8L12 4.4z',
  restapis: 'M5 7h14v2H5V7zm0 4h10v2H5v-2zm0 4h14v2H5v-2zm13-4l3 2-3 2v-4z',
  react: 'M12 10.1a1.9 1.9 0 100 3.8 1.9 1.9 0 000-3.8zm0-2.6c4.9 0 8.8 2 8.8 4.5s-3.9 4.5-8.8 4.5-8.8-2-8.8-4.5 3.9-4.5 8.8-4.5z',
  nextjs: 'M12 2a10 10 0 108.5 15.3L9.8 6.5H8v11h1.8V9.3l9.2 9.2A10 10 0 0012 2zm3.5 5h1.8v6.2l-1.8-1.9V7z',
  reactnative: 'M7 2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4a2 2 0 012-2zm5 7.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z',
  redux: 'M14.8 16.2a2.2 2.2 0 112.1 2.7c-1.1 0-2-.8-2.1-1.9-.6.1-1.3.1-2 .1-3.3 0-6-2.4-6-5.4 0-1.6.7-3 1.9-4a2.2 2.2 0 112.2-1.8c-.4.6-.9 1.2-1.2 1.9a3.4 3.4 0 00-1 2.4c0 2 1.8 3.6 4.1 3.6.7 0 1.4-.1 2-.4zm-7.1 2.4a2.2 2.2 0 11-2-2.8c.5 0 1 .2 1.4.5.9-1.9 2.7-3.4 4.9-3.9-.1-.7-.1-1.4 0-2.1-2.8.6-5 2.6-6 5.2-.1.4-.2.8-.2 1.2.8.5 1.4 1.1 1.9 1.9z',
  reactquery: 'M12 3a9 9 0 106.3 15.4l2.1 2.1 1.4-1.4-2.1-2.1A9 9 0 0012 3zm0 2.5a6.5 6.5 0 110 13 6.5 6.5 0 010-13zm-2 4.5l2-2 2 2-2 2-2-2zm0 4l2-2 2 2-2 2-2-2z',
  tailwindcss: 'M12 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C15.6 7.2 14.5 6 12 6zm-5 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3-1-1-2.1-2.2-4.6-2.2z',
  materialui: 'M3 5l9 5.2L21 5v7l-3 1.7V8.4l-6 3.5-6-3.5v8.2L3 14.9V5zm9 10.4l6-3.5V16l-6 3.5-6-3.5v-2.1l6 3.5z',
  postgresql: 'M12 3c-4.4 0-7.5 2.7-7.5 6.8 0 3.7 2.2 6.8 5.2 7.6v2.8c0 1 .8 1.8 1.8 1.8h1c1 0 1.8-.8 1.8-1.8v-2.8c3-.8 5.2-3.9 5.2-7.6C19.5 5.7 16.4 3 12 3zm-2.5 5.5a1 1 0 110 2 1 1 0 010-2zm5 0a1 1 0 110 2 1 1 0 010-2z',
  mongodb: 'M12 2c-.4 1.6-4.5 5.5-4.5 10.5 0 4.1 2.6 6.8 4 7.8V22h1v-1.7c1.4-1 4-3.7 4-7.8C16.5 7.5 12.4 3.6 12 2z',
  redis: 'M12 3l9 3.6L12 10.2 3 6.6 12 3zm-9 7.2l9 3.6 9-3.6v2.6l-9 3.6-9-3.6v-2.6zm0 4.6l9 3.6 9-3.6v2.6L12 21l-9-3.6v-2.6z',
  prisma: 'M12 2L3.5 17.6 12 22l8.5-4.4L12 2zm0 4.2l5.2 9.6L12 18.5V6.2z',
  mysql: 'M4 16c2-5 5-8 8-8s5 2.5 6.5 6.5l1.5.5v2h-3c-1-3-2.5-5-5-5s-4 2-5.5 6H4v-2z',
  aws: 'M6.5 14.5h11a3.5 3.5 0 00.7-6.9A5 5 0 008.3 6.3 4 4 0 004 10.2a4 4 0 002.5 4.3zm-2 3.3c4.8 2.4 10.2 2.4 15 0l-.8-1.5c-4.2 2-9.2 2-13.4 0l-.8 1.5z',
  azure: 'M13.2 3L6 17.5h4.2l2.3-4.6 3.5 4.6H21L13.2 3zm-4.5 5.2L3 17.5h3.5l3.6-6.9-1.4-2.4z',
  docker: 'M3 13h18v1.5c0 3.2-2.7 5.5-6.8 5.5H8.5C5.2 20 3 17.6 3 14.5V13zm2-3h3v2.2H5V10zm3.8 0h3v2.2h-3V10zm3.8 0h3v2.2h-3V10zm-3.8-3h3v2.2h-3V7zm3.8 0h3v2.2h-3V7z',
  nginx: 'M12 2l8.7 5v10L12 22l-8.7-5V7L12 2zm-3.5 6v8h1.8v-5l3.4 5h1.8V8h-1.8v5L10.3 8H8.5z',
  linux: 'M12 2a4 4 0 00-4 4v3.2c-1.5 1.4-2.5 3.5-2.5 5.8 0 2.3 1.5 4 3.5 4h6c2 0 3.5-1.7 3.5-4 0-2.3-1-4.4-2.5-5.8V6a4 4 0 00-4-4zm-1.5 4a.8.8 0 110 1.6.8.8 0 010-1.6zm3 0a.8.8 0 110 1.6.8.8 0 010-1.6z',
  githubactions: 'M12 2a10 10 0 100 20 10 10 0 000-20zm-1.5 5.5l6 4.5-6 4.5v-9z',
  websockets: 'M7 7l-4 5 4 5v-3h6v-4H7V7zm10 0v3h-6v4h6v3l4-5-4-5z',
  firebase: 'M5.5 18.5L8 4l3.5 6.5L15 6l3.5 12.5-6.5 3.5-6.5-3.5z',
  git: 'M21.4 11.1l-8.5-8.5a1.3 1.3 0 00-1.8 0l-1.8 1.8 2.2 2.2a1.5 1.5 0 011.9 1.9l2.1 2.1a1.5 1.5 0 11-.9.9l-2-2v5.3a1.5 1.5 0 11-1.2 0V9.3a1.5 1.5 0 01-.8-2L8.4 5.1 2.6 11a1.3 1.3 0 000 1.8l8.5 8.5a1.3 1.3 0 001.8 0l8.5-8.5a1.3 1.3 0 000-1.7z'
};

const fontCache = new Map();
const cards = [];

const rect = (x, y, w, h, fill, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(4, w / 4)}" fill="${fill}" ${extra}/>`;

const label = (x, y, s, size = 20, color = '', extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" ${color ? `fill="${color}"` : ''} ${extra}>${esc(s)}</text>`;

function icon(name, x, y, size, color) {
  const norm = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const slugAlias = {
    nodejs: 'nodedotjs',
    nextjs: 'nextdotjs',
    tailwindcss: 'tailwindcss',
    materialui: 'mui',
    githubactions: 'githubactions',
    aws: 'amazonwebservices',
    azure: 'microsoftazure'
  }[norm] || norm;

  const si = Object.values(icons).find(o => o?.slug === slugAlias || o?.slug === norm);
  if (si?.path) {
    return `<path d="${si.path}" fill="${color}" transform="translate(${x} ${y}) scale(${size / 24})"/>`;
  }
  const path = builtinIcons[norm];
  if (path) {
    return `<path d="${path}" fill="${color}" transform="translate(${x} ${y}) scale(${size / 24})"/>`;
  }
  return `<path d="M${x + size * 0.3} ${y + size * 0.15} l${-size * 0.25} ${size * 0.35} ${size * 0.25} ${size * 0.35} M${x + size * 0.7} ${y + size * 0.15} l${size * 0.25} ${size * 0.35} ${-size * 0.25} ${size * 0.35}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/>`;
}

function wrapLines(text, maxChars, maxLines) {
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
  if (lines.length === maxLines && words.length) {
    const joined = lines.join(' ');
    if (joined.length < String(text).length - 3 && !lines[maxLines - 1].endsWith('…')) {
      lines[maxLines - 1] = lines[maxLines - 1].slice(0, maxChars - 1) + '…';
    }
  }
  return lines;
}

function hudCorners(x, y, w, h, color, size = 12) {
  const x2 = x + w;
  const y2 = y + h;
  return `<path d="M${x} ${y + size}V${y}H${x + size} M${x2 - size} ${y}H${x2}V${y + size} M${x} ${y2 - size}V${y2}H${x + size} M${x2 - size} ${y2}H${x2}V${y2 - size}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="square" opacity="0.85"/>`;
}

function sectionHeader(x, y, num, title, subtitle, q, p) {
  const prefix = `${num} / ${title}`;
  let out = `<circle cx="${x + 6}" cy="${y - 7}" r="4.5" fill="${q[4]}" class="pulse-core"/>`;
  out += `<circle cx="${x + 6}" cy="${y - 7}" r="4.5" fill="none" stroke="${q[3]}" stroke-width="1.5" class="pulse-ring"/>`;
  out += label(x + 20, y, prefix, 20, q[4], 'font-weight="700" letter-spacing="1"');
  if (subtitle) {
    const sx = x + 38 + prefix.length * 12.4;
    out += label(sx, y - 1, `·  ${subtitle}`, 14, p.muted);
  }
  return out;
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

const sharedCss = (p, q) => `
  svg { fill: ${p.text}; }
  text { font-family: JetBrains, monospace; }
  .pulse-core { transform-box: fill-box; transform-origin: center; animation: pulseCore 2.6s ease-in-out infinite; }
  .pulse-ring { transform-box: fill-box; transform-origin: center; animation: pulseRing 2.6s ease-out infinite; }
  .wave-tile { transform-box: fill-box; transform-origin: center; animation: waveTile 5.5s ease-in-out infinite; animation-delay: var(--d, 0s); }
  .streak-tile { animation: streakGlow 6s ease-in-out infinite; animation-delay: var(--d, 0s); }
  .cursor-blink { animation: cursorBlink 1.1s steps(2, start) infinite; }
  .scanline { animation: scanDown 4.5s ease-in-out infinite; }
  .orbit-cw { transform-box: fill-box; transform-origin: center; animation: spinCw 16s linear infinite; }
  .orbit-ccw { transform-box: fill-box; transform-origin: center; animation: spinCcw 12s linear infinite; }
  .rail-packet { animation: railDrop 4.2s linear infinite; }
  .pipe-packet { animation: pipeRun 3.6s linear infinite; }
  .bar-y { transform-box: fill-box; transform-origin: center bottom; animation: growY 1.1s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d, 0s); }
  .bar-x { transform-box: fill-box; transform-origin: left center; animation: growX 1.15s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d, 0s); }
  .beam-sweep { animation: beamSweep 5s ease-in-out infinite; animation-delay: var(--d, 0s); }
  .pill-float { animation: pillFloat 4.8s ease-in-out infinite; animation-delay: var(--d, 0s); }
  .arrow-nudge { transform-box: fill-box; animation: arrowNudge 2.2s ease-in-out infinite; }
  @keyframes pulseCore { 0%,100% { opacity: .85; transform: scale(.92); } 50% { opacity: 1; transform: scale(1.12); } }
  @keyframes pulseRing { 0% { opacity: .85; transform: scale(1); } 80%,100% { opacity: 0; transform: scale(2.6); } }
  @keyframes waveTile { 0%,100% { opacity: .68; transform: scale(.92); } 50% { opacity: 1; transform: scale(1.06); } }
  @keyframes streakGlow { 0%,100% { opacity: .72; } 50% { opacity: 1; } }
  @keyframes cursorBlink { 0%,49% { opacity: 1; } 50%,100% { opacity: 0; } }
  @keyframes scanDown { 0%,100% { transform: translateY(0px); opacity: .18; } 50% { transform: translateY(310px); opacity: .75; } }
  @keyframes spinCw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes spinCcw { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
  @keyframes railDrop { 0% { transform: translateY(0px); opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { transform: translateY(220px); opacity: 0; } }
  @keyframes pipeRun { 0% { transform: translateX(0px); opacity: 0; } 8% { opacity: 1; } 92% { opacity: 1; } 100% { transform: translateX(740px); opacity: 0; } }
  @keyframes growY { from { transform: scaleY(.08); opacity: .35; } to { transform: scaleY(1); opacity: 1; } }
  @keyframes growX { from { transform: scaleX(.06); opacity: .35; } to { transform: scaleX(1); opacity: 1; } }
  @keyframes beamSweep { 0%,100% { transform: translateX(0px); opacity: .35; } 50% { transform: translateX(460px); opacity: .95; } }
  @keyframes pillFloat { 0%,100% { opacity: .92; } 50% { opacity: 1; stroke-opacity: 1; } }
  @keyframes arrowNudge { 0%,100% { transform: translate(0,0); } 50% { transform: translate(3px,-3px); } }
  @media (prefers-reduced-motion: reduce) {
    .pulse-core,.pulse-ring,.wave-tile,.streak-tile,.cursor-blink,.scanline,.orbit-cw,.orbit-ccw,.rail-packet,.pipe-packet,.bar-y,.bar-x,.beam-sweep,.pill-float,.arrow-nudge {
      animation: none !important; opacity: 1 !important; transform: none !important;
    }
  }
`;

async function card(name, w, h, fn, alt, href) {
  for (const theme of ['light', 'dark']) {
    const p = c.colors[theme];
    const q = p.squares;
    const isDark = theme === 'dark';
    let body = fn(p, q, isDark);
    if (sample && ['stats', 'languages', 'streak'].includes(name)) {
      body += `<rect x="${w - 138}" y="18" width="114" height="24" rx="12" fill="${p.surface}" stroke="${p.border}"/>` +
        label(w - 125, 34, 'Sample data', 12, p.muted);
    }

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

    const gridPattern = `<defs><pattern id="grid-${name}-${theme}" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1" fill="${p.border}" opacity="${isDark ? 0.45 : 0.65}"/></pattern></defs>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
      `<style>@font-face{font-family:JetBrains;src:url(data:font/${mime};base64,${f.toString('base64')}) format('${fmt}')}${sharedCss(p, q)}</style>` +
      `${gridPattern}` +
      `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="16" fill="${p.card}" stroke="${p.border}" stroke-width="1.5"/>` +
      `<rect x="10" y="10" width="${w - 20}" height="${h - 20}" rx="12" fill="url(#grid-${name}-${theme})" opacity="0.5"/>` +
      `${body}</svg>`;

    await writeFile(`profile/cards/${name}-${theme}.svg`, svg);
  }
  cards.push({name, alt, href, w});
}

await rm('profile/cards', {recursive: true, force: true});
await mkdir('profile/cards', {recursive: true});

// 1. HEADER CARD (1280 x 430)
await card('header', 1280, 430, (p, q, isDark) => {
  let s = '';
  // Left visual frame: Photo matrix or Animated Backend Core
  s += `<rect x="28" y="28" width="364" height="374" rx="14" fill="${p.surfaceAlt}" stroke="${p.border}"/>`;
  s += hudCorners(38, 38, 344, 354, q[3], 14);

  if (photo) {
    for (let y = 0; y < 40; y++) {
      for (let x = 0; x < 40; x++) {
        const i = (y * 40 + x) * photo.info.channels;
        const lum = (photo.data[i] * 0.299 + photo.data[i + 1] * 0.587 + photo.data[i + 2] * 0.114) / 255;
        const v = Math.min(4, Math.floor((1 - lum) * 5));
        s += rect(50 + x * 8, 46 + y * 8, 6.4, 6.4, q[v], `class="wave-tile" style="--d:${((x + y) % 20) * 0.14}s"`);
      }
    }
  } else {
    // Animated Backend & Cloud Core Emblem
    const cx = 210, cy = 200;
    s += `<g class="orbit-cw">`;
    s += `<circle cx="${cx}" cy="${cy}" r="118" fill="none" stroke="${p.border}" stroke-width="1.5" stroke-dasharray="6 6"/>`;
    s += `<circle cx="${cx}" cy="${cy - 118}" r="6" fill="${q[4]}"/>`;
    s += `<circle cx="${cx}" cy="${cy + 118}" r="5" fill="${p.accent}"/>`;
    s += `</g>`;
    s += `<g class="orbit-ccw">`;
    s += `<circle cx="${cx}" cy="${cy}" r="90" fill="none" stroke="${q[2]}" stroke-width="1.5" stroke-dasharray="14 8"/>`;
    s += `<rect x="${cx + 85}" y="${cy - 5}" width="10" height="10" rx="2" fill="${q[3]}"/>`;
    s += `</g>`;
    // Layered pixel server / core badge
    s += `<rect x="${cx - 64}" y="${cy - 58}" width="128" height="32" rx="7" fill="${p.surface}" stroke="${q[3]}" stroke-width="1.5"/>`;
    s += `<circle cx="${cx - 44}" cy="${cy - 42}" r="4" fill="${q[4]}" class="pulse-core"/>`;
    s += label(cx - 28, cy - 37, 'API GATEWAY', 12, q[4], 'font-weight="700"');

    s += `<rect x="${cx - 64}" y="${cy - 16}" width="128" height="34" rx="7" fill="${p.surface}" stroke="${q[4]}" stroke-width="1.5"/>`;
    s += `<circle cx="${cx - 44}" cy="${cy + 1}" r="4" fill="${p.accent}" class="pulse-core"/>`;
    s += label(cx - 28, cy + 6, 'GO / PYTHON', 12, p.text, 'font-weight="700"');

    s += `<rect x="${cx - 64}" y="${cy + 28}" width="128" height="32" rx="7" fill="${p.surface}" stroke="${q[2]}" stroke-width="1.5"/>`;
    s += `<circle cx="${cx - 44}" cy="${cy + 44}" r="4" fill="${q[3]}" class="pulse-core"/>`;
    s += label(cx - 28, cy + 49, 'REDIS / SQL', 12, q[3], 'font-weight="700"');
  }

  // Smooth scanline across left HUD frame
  s += `<rect x="44" y="46" width="332" height="3" rx="1.5" fill="${q[4]}" class="scanline" opacity="0.45"/>`;
  s += label(52, 378, 'SYS.CORE // BENGALURU.IN', 13, p.muted);

  // Right Hero Content
  s += `<circle cx="430" cy="48" r="5" fill="${q[4]}" class="pulse-core"/>`;
  s += `<circle cx="430" cy="48" r="5" fill="none" stroke="${q[3]}" stroke-width="1.5" class="pulse-ring"/>`;
  s += label(446, 53, c.status ?? 'AVAILABLE FOR BACKEND & FULL-STACK ROLES', 14, q[4], 'font-weight="700"');
  s += label(1105, 53, c.location, 14, p.muted);

  // Pixel Matrix Name: SANGRAM BAL
  const fullName = (c.fullName ?? c.name).toUpperCase().slice(0, 12);
  let colCursor = 0;
  const step = 12.2;
  for (let k = 0; k < fullName.length; k++) {
    const ch = fullName[k];
    if (ch === ' ') {
      colCursor += 3;
      continue;
    }
    const rows = (glyph[ch] ?? glyph.S).split('/');
    rows.forEach((r, y) => {
      [...r].forEach((v, x) => {
        if (v === '1') {
          const fill = q[3 + ((x + y + k) % 2)];
          const delay = ((colCursor + y) % 18) * 0.16;
          s += rect(422 + (colCursor + x) * step, 82 + y * step, step - 2.4, step - 2.4, fill, `class="wave-tile" style="--d:${delay.toFixed(2)}s"`);
        }
      });
    });
    colCursor += 6;
  }

  // Role & Subtitle
  s += label(422, 206, c.role, 23, p.text, 'font-weight="700"');
  s += label(422, 236, c.tagline ?? 'Python · Go · TypeScript · MERN · AWS & Azure', 15, p.muted);

  // 4 Quick Impact Pills
  const heroPills = ['2+ YRS EXP', '4+ PROD APPS', '100+ REST APIS', 'AWS & AZURE'];
  let px = 422;
  heroPills.forEach((txt, i) => {
    const pw = txt.length * 8.4 + 30;
    s += `<rect x="${px}" y="258" width="${pw}" height="32" rx="8" fill="${p.surface}" stroke="${q[2]}" class="pill-float" style="--d:${i * 0.4}s"/>`;
    s += label(px + 15, 279, txt, 13.5, q[4], 'font-weight="700"');
    px += pw + 12;
  });

  // Animated Terminal Box
  s += `<rect x="422" y="310" width="826" height="92" rx="12" fill="${p.surfaceAlt}" stroke="${p.border}"/>`;
  s += `<circle cx="444" cy="330" r="4.5" fill="${isDark ? '#F87171' : '#EF4444'}" opacity="0.8"/>`;
  s += `<circle cx="460" cy="330" r="4.5" fill="${isDark ? '#FBBF24' : '#F59E0B'}" opacity="0.8"/>`;
  s += `<circle cx="476" cy="330" r="4.5" fill="${q[4]}" opacity="0.9"/>`;
  s += label(494, 335, 'sangram@cloud-node:~  [bash]', 13, p.muted);
  s += label(442, 364, '$ whoami --stack', 14, q[3]);
  const termLine = '> Building secure REST APIs, JWT/RBAC, Redis caches & cloud infra';
  s += label(442, 388, termLine, 15, p.text);
  s += `<rect x="${446 + termLine.length * 9}" y="374" width="9" height="17" rx="1.5" fill="${q[4]}" class="cursor-blink"/>`;

  return s;
}, 'Sangram Bal developer header');

// 2. ABOUT / EXPERIENCE GIT LOG CARD (1280 x 380)
await card('about', 1280, 380, (p, q) => {
  let s = sectionHeader(32, 46, '01', 'EXPERIENCE & EDUCATION', 'git log --graph --oneline', q, p);
  const railX = 64;
  // Main trunk + animated traveling pulse dot
  s += `<line x1="${railX}" y1="90" x2="${railX}" y2="320" stroke="${q[2]}" stroke-width="3" stroke-linecap="round"/>`;
  s += `<path d="M${railX} 102 C${railX + 34} 118, ${railX + 34} 145, ${railX + 34} 166 C${railX + 34} 195, ${railX} 215, ${railX} 236" fill="none" stroke="${p.accent}" stroke-width="2" stroke-dasharray="5 4" opacity="0.8"/>`;
  s += `<circle cx="${railX}" cy="92" r="5" fill="${q[4]}" class="rail-packet"/>`;

  c.about.slice(0, 4).forEach((a, i) => {
    const y = 96 + i * 72;
    const isBranch = i === 1;
    const nodeX = isBranch ? railX + 34 : railX;
    const nodeColor = i === 0 ? q[4] : isBranch ? p.accent : q[3];
    s += `<circle cx="${nodeX}" cy="${y - 4}" r="10" fill="${p.card}" stroke="${nodeColor}" stroke-width="2.5"/>`;
    s += `<circle cx="${nodeX}" cy="${y - 4}" r="4.5" fill="${nodeColor}" class="pulse-core" style="animation-delay:${i * 0.45}s"/>`;

    const commitHash = a.hash ?? hash(a.message);
    const branchTag = a.branch ?? (i === 0 ? 'HEAD -> main' : 'feat');
    const titleX = 122;
    s += label(titleX, y, commitHash, 15, p.muted);
    const branchX = titleX + commitHash.length * 9 + 14;
    const branchPillW = branchTag.length * 7.8 + 18;
    s += `<rect x="${branchX}" y="${y - 17}" width="${branchPillW}" height="24" rx="6" fill="${p.surface}" stroke="${nodeColor}" opacity="0.9"/>`;
    s += label(branchX + 9, y - 1, branchTag, 13, nodeColor, 'font-weight="700"');

    const msgX = branchX + branchPillW + 16;
    s += label(msgX, y, a.message, 18, p.text, 'font-weight="700"');
    if (a.detail) {
      s += label(titleX, y + 25, a.detail, 14, p.muted);
    }

    // Right date badge
    const dateStr = String(a.date ?? '');
    const dw = Math.max(88, dateStr.length * 8.4 + 24);
    s += `<rect x="${1246 - dw}" y="${y - 18}" width="${dw}" height="28" rx="8" fill="${p.surfaceAlt}" stroke="${p.border}"/>`;
    s += label(1246 - dw + 12, y, dateStr, 14, q[3], 'font-weight="700"');
  });

  return s;
}, 'Experience and education commit log');

// 3. ENGINEERING IMPACT CARD (1280 x 250)
await card('impact', 1280, 250, (p, q) => {
  let s = sectionHeader(32, 46, '02', 'ENGINEERING IMPACT', 'production benchmarks from resume', q, p);
  const metrics = (c.metrics ?? []).slice(0, 6);
  metrics.forEach((m, i) => {
    const x = 28 + i * 206;
    const y = 72;
    const w = 194;
    const h = 152;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${p.surfaceAlt}" stroke="${p.border}"/>`;
    s += label(x + 16, y + 28, m.label, 13, p.muted);
    s += label(x + 16, y + 72, m.value, 29, i % 2 === 0 ? q[4] : p.accent, 'font-weight="700"');

    // Progress bar track + animated fill
    const trackW = w - 32;
    const fillW = Math.max(18, Math.round((trackW * Math.min(100, m.pct ?? 80)) / 100));
    s += `<rect x="${x + 16}" y="${y + 92}" width="${trackW}" height="8" rx="4" fill="${p.surface}"/>`;
    s += `<rect x="${x + 16}" y="${y + 92}" width="${fillW}" height="8" rx="4" fill="${i % 2 === 0 ? q[3] : p.accent}" class="bar-x" style="--d:${i * 0.12}s"/>`;
    s += label(x + 16, y + 128, m.sub ?? '', 12.5, p.muted);
  });
  return s;
}, 'Engineering impact metrics');

// 4. CATEGORIZED TECH STACK CARD (1280 x 455)
await card('stack', 1280, 455, (p, q) => {
  let s = sectionHeader(32, 46, '03', 'TECH STACK & CLOUD', 'full-stack · apis · aws & azure', q, p);
  const cats = (c.stackCategories ?? []).slice(0, 4);
  cats.forEach((cat, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const px = 28 + col * 620;
    const py = 70 + row * 184;
    const pw = 604;
    const ph = 170;

    s += `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="12" fill="${p.surfaceAlt}" stroke="${p.border}"/>`;
    s += `<circle cx="${px + 20}" cy="${py + 22}" r="4" fill="${idx % 2 === 0 ? q[4] : p.accent}" class="pulse-core" style="animation-delay:${idx * 0.35}s"/>`;
    s += label(px + 32, py + 27, cat.title, 13.5, q[4], 'font-weight="700" letter-spacing="0.8"');

    // Flow pills with clean wrapping
    let curX = px + 16;
    let curY = py + 44;
    const maxRight = px + pw - 16;
    cat.items.forEach((item, j) => {
      const itemW = Math.round(item.length * 7.8 + 42);
      if (curX + itemW > maxRight) {
        curX = px + 16;
        curY += 38;
      }
      if (curY + 30 > py + ph - 6) return;
      s += `<rect x="${curX}" y="${curY}" width="${itemW}" height="30" rx="8" fill="${p.surface}" stroke="${p.border}" class="pill-float" style="--d:${((idx * 5 + j) % 10) * 0.28}s"/>`;
      s += icon(item, curX + 9, curY + 7, 16, idx % 2 === 0 ? q[3] : p.accent);
      s += label(curX + 31, curY + 20, item, 13, p.text);
      curX += itemW + 8;
    });
  });
  return s;
}, 'Categorized technology stack');

// 5. GITHUB STATS CARD (630 x 390)
await card('stats', 630, 390, (p, q) => {
  let s = sectionHeader(26, 46, '04', 'GITHUB TELEMETRY', '', q, p);
  // Subtle horizontal reference gridlines
  for (let g = 0; g < 4; g++) {
    const gy = 130 + g * 45;
    s += `<line x1="28" y1="${gy}" x2="602" y2="${gy}" stroke="${p.border}" stroke-dasharray="4 4" opacity="0.7"/>`;
  }
  const items = [
    ['Commits', d.commits],
    ['PRs', d.prs],
    ['Issues', d.issues],
    ['Stars', d.stars],
    ['Repos', d.repos]
  ];
  const maxVal = Math.max(10, ...items.map(([, v]) => Math.log10(1 + v)));
  items.forEach(([name, val], i) => {
    const x = 44 + i * 114;
    const barH = Math.max(24, Math.round((Math.log10(1 + val) / maxVal) * 165));
    const topY = 308 - barH;
    s += label(x + 8, topY - 12, String(val), 20, p.text, 'font-weight="700"');
    // Animated bar column with glowing cap
    s += `<g class="bar-y" style="--d:${i * 0.12}s">`;
    s += `<rect x="${x}" y="${topY}" width="68" height="${barH}" rx="8" fill="${q[2 + (i % 2)]}" opacity="0.88"/>`;
    s += `<rect x="${x}" y="${topY}" width="68" height="7" rx="3" fill="${q[4]}"/>`;
    s += `</g>`;
    s += label(x + 4, 342, name, 15, p.muted);
  });
  return s;
}, 'GitHub statistics');

// 6. LANGUAGES CARD (630 x 390)
await card('languages', 630, 390, (p, q) => {
  let s = sectionHeader(26, 46, '05', 'LANGUAGES', '', q, p);
  const a = Object.entries(d.languages).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const total = Math.max(1, a.reduce((n, e) => n + e[1], 0));
  let cum = 0;
  const cuts = a.map(e => (cum += (e[1] / total) * 100));
  const palette = [q[4], q[3], p.accent, q[2]];

  for (let i = 0; i < 100; i++) {
    const k = cuts.findIndex(v => i < v);
    const col = i % 10;
    const row = Math.floor(i / 10);
    s += rect(30 + col * 26, 78 + row * 26, 21, 21, palette[(k < 0 ? 0 : k) % 4],
      `class="wave-tile" style="--d:${((col + row) % 10) * 0.18}s"`);
  }

  a.forEach(([n, v], i) => {
    const pct = Math.round((v / total) * 100);
    const ly = 96 + i * 64;
    s += `<rect x="316" y="${ly - 14}" width="14" height="14" rx="3" fill="${palette[i % 4]}"/>`;
    s += label(340, ly - 1, n, 17, p.text, 'font-weight="700"');
    s += label(545, ly - 1, `${pct}%`, 16, q[4], 'font-weight="700"');
    s += `<rect x="316" y="${ly + 10}" width="276" height="9" rx="4.5" fill="${p.surface}"/>`;
    s += `<rect x="316" y="${ly + 10}" width="${Math.max(12, Math.round(2.76 * pct))}" height="9" rx="4.5" fill="${palette[i % 4]}" class="bar-x" style="--d:${i * 0.15}s"/>`;
  });
  return s;
}, 'Language distribution');

// 7. CONTRIBUTION STREAK CARD (1280 x 255)
await card('streak', 1280, 255, (p, q) => {
  let s = sectionHeader(32, 46, '06', 'CONTRIBUTION STREAK', '53-week commit heatmap', q, p);
  d.calendar.weeks.slice(0, 53).forEach((w, x) => {
    w.contributionDays.forEach((day, y) => {
      const level = day.contributionCount ? Math.min(4, 1 + Math.floor(Math.log2(day.contributionCount))) : 0;
      const cls = level > 0 ? `class="streak-tile" style="--d:${((x + y) % 16) * 0.22}s"` : '';
      s += rect(34 + x * 15, 72 + y * 16, 12, 12, q[level], cls);
    });
  });

  // Right-side streak cards
  const stats = [
    ['TOTAL CONTRIBUTIONS', String(d.calendar.totalContributions), q[4]],
    ['CURRENT STREAK', `${d.currentStreak} days`, p.accent],
    ['LONGEST STREAK', `${d.longestStreak} days`, q[3]]
  ];
  stats.forEach(([k, v, col], i) => {
    const sy = 70 + i * 54;
    s += `<rect x="858" y="${sy}" width="390" height="44" rx="10" fill="${p.surfaceAlt}" stroke="${p.border}"/>`;
    s += `<circle cx="878" cy="${sy + 22}" r="4" fill="${col}" class="pulse-core" style="animation-delay:${i * 0.4}s"/>`;
    s += label(894, sy + 27, k, 13, p.muted);
    s += label(1228 - v.length * 11, sy + 28, v, 18, col, 'font-weight="700"');
  });
  s += label(862, 238, `Peak streak window: ${d.bestStart} -> ${d.bestEnd}`, 12.5, p.muted);
  return s;
}, 'Contribution calendar and streak');

// 8. PROJECTS SECTION HEADER (1280 x 82)
await card('projects', 1280, 82, (p, q) =>
  sectionHeader(32, 50, '07', 'SELECTED PROJECTS', 'production platforms & architecture', q, p),
  'Selected projects');

// 9. PROJECT CARDS (630 x 235 x 4)
for (let i = 0; i < 4; i++) {
  const a = c.projects[i];
  await card('project' + i, 630, 235, (p, q) => {
    let s = '';
    // Animated top accent sweep
    s += `<rect x="16" y="1" width="598" height="3" rx="1.5" fill="${p.surface}"/>`;
    s += `<rect x="16" y="1" width="130" height="3" rx="1.5" fill="${i % 2 === 0 ? q[4] : p.accent}" class="beam-sweep" style="--d:${i * 0.8}s"/>`;

    const title = a?.name ?? `Project ${i + 1}`;
    const badge = a?.badge ?? a?.language ?? 'PROJECT';
    const badgeW = badge.length * 7.8 + 22;

    s += `<circle cx="32" cy="40" r="5" fill="${i % 2 === 0 ? q[4] : p.accent}" class="pulse-core" style="animation-delay:${i * 0.4}s"/>`;
    s += label(48, 46, title.slice(0, 31), 19.5, q[4], 'font-weight="700"');

    s += `<rect x="${604 - badgeW}" y="26" width="${badgeW}" height="26" rx="7" fill="${p.surface}" stroke="${p.border}"/>`;
    s += label(604 - badgeW + 11, 44, badge, 12.5, i % 2 === 0 ? q[4] : p.accent, 'font-weight="700"');

    // Wrapped description
    const lines = wrapLines(a?.description ?? 'Add project details in profile/config.json', 58, 3);
    lines.forEach((line, li) => {
      s += label(28, 86 + li * 24, line, 14.5, p.text);
    });

    // Bottom tag pills
    const tags = a ? [...(a.tags ?? [])].slice(0, 4) : ['Configure'];
    let tx = 28;
    tags.forEach(tag => {
      const tw = tag.length * 7.6 + 22;
      if (tx + tw > 604) return;
      s += `<rect x="${tx}" y="176" width="${tw}" height="28" rx="7" fill="${p.surface}" stroke="${p.border}"/>`;
      s += label(tx + 11, 195, tag, 12.5, p.muted);
      tx += tw + 8;
    });
    return s;
  }, a?.name ?? `Project slot ${i + 1}`, a?.url);
}

// 10. LINK CARDS (300 x 88 x 4)
for (let i = 0; i < 4; i++) {
  const a = c.links[i];
  await card('link' + i, 300, 88, (p, q) => {
    let s = '';
    s += `<rect x="16" y="18" width="52" height="52" rx="12" fill="${p.surface}" stroke="${p.border}"/>`;
    s += icon(a.label, 29, 31, 26, q[4]);
    s += label(82, 42, a.label, 19, p.text, 'font-weight="700"');
    if (a.handle) {
      s += label(82, 64, a.handle.slice(0, 22), 12.5, p.muted);
    }
    s += label(266, 51, '↗', 20, q[4], 'class="arrow-nudge" font-weight="700"');
    return s;
  }, 'Link: ' + a.label, a.url);
}

// 11. TERMINAL CI/CD FOOTER (1280 x 118)
await card('footer', 1280, 118, (p, q) => {
  let s = label(32, 42, '$ git push origin main  &&  deploy --prod', 18, q[4], 'font-weight="700"');
  s += `<rect x="494" y="25" width="9" height="19" rx="1.5" fill="${q[4]}" class="cursor-blink"/>`;
  s += label(860, 42, "B.Tech CSE · SUIIT '23 · Bengaluru, IN", 14, p.muted);

  // Animated pipeline track
  s += `<line x1="60" y1="80" x2="800" y2="80" stroke="${q[2]}" stroke-width="3" stroke-linecap="round"/>`;
  s += `<circle cx="60" cy="80" r="5" fill="${q[4]}" class="pipe-packet"/>`;

  const stages = [
    ['lint ✓', 60],
    ['test ✓', 290],
    ['build ✓', 520],
    ['aws / azure ●', 760]
  ];
  stages.forEach(([txt, sx], idx) => {
    const sw = txt.length * 8.2 + 24;
    s += `<rect x="${sx - 12}" y="65" width="${sw}" height="30" rx="8" fill="${p.surfaceAlt}" stroke="${idx === 3 ? q[4] : q[2]}"/>`;
    s += label(sx, 85, txt, 13.5, idx === 3 ? q[4] : p.text, 'font-weight="700"');
  });

  s += label(955, 85, 'All systems operational', 15, q[3], 'font-weight="700"');
  return s;
}, 'Terminal CI/CD footer');

function picture(a, width) {
  const s = `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${a.name}-dark.svg"><img src="profile/cards/${a.name}-light.svg" width="${width}" alt="${esc(a.alt)}"></picture>`;
  return a.href ? `<a href="${esc(a.href)}">${s}</a>` : s;
}

const rows = [
  ['header'],
  ['about'],
  ['impact'],
  ['stack'],
  ['stats', 'languages'],
  ['streak'],
  ['projects'],
  ['project0', 'project1'],
  ['project2', 'project3'],
  ['link0', 'link1', 'link2', 'link3'],
  ['footer']
];

const byName = Object.fromEntries(cards.map(x => [x.name, x]));
let md = '<div align="center">\n\n';
for (const row of rows) {
  const width = row.length === 4 ? '23%' : row.length === 2 ? '49%' : '100%';
  md += row.map(n => picture(byName[n], width)).join(' ') + '\n\n';
}
md += '</div>\n';

await writeFile('README.md', md);
console.log(`Rendered ${cards.length * 2} SVGs.`);
