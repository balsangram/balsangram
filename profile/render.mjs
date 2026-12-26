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
  email: 'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zm8 7.6L4.8 6.8A.5.5 0 004 7.2v.4l8 5.2 8-5.2v-.4a.5.5 0 00-.8-.4L12 11.6z'
};

const fontCache = new Map();
const cards = [];

const label = (x, y, s, size = 22, color = '', extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" ${color ? `fill="${color}"` : ''} ${extra}>${esc(s)}</text>`;

function icon(name, x, y, size, color) {
  const norm = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const si = Object.values(icons).find(o => o?.slug === norm);
  const path = si?.path ?? builtinIcons[norm];
  return path
    ? `<path d="${path}" fill="${color}" transform="translate(${x} ${y}) scale(${size / 24})"/>`
    : '';
}

function wrapLines(text, maxChars, maxLines = 12) {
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
    label(x, y, title, 24, p.accent, 'font-weight="700" letter-spacing="1.4"') +
    `<line x1="${x}" y1="${y + 14}" x2="${w - x}" y2="${y + 14}" stroke="${p.border}" stroke-width="1"/>` +
    `<line x1="${x}" y1="${y + 14}" x2="${x + 180}" y2="${y + 14}" stroke="${p.accent}" stroke-width="2.5" class="rule-draw"/>`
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

// Fast, classic, smooth CSS animations
const classicCss = p => `
  svg { fill: ${p.text}; }
  text { font-family: JetBrains, monospace; }
  .fade-in { animation: fadeSlide .38s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d, 0s); }
  .rule-draw { transform-box: fill-box; transform-origin: left center; animation: ruleGrow .45s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d, .04s); }
  .soft-breath { animation: softBreath 4.5s ease-in-out infinite; animation-delay: var(--d, 0s); }
  .arrow-glide { transform-box: fill-box; animation: arrowGlide 2.8s ease-in-out infinite; }
  @keyframes fadeSlide { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes ruleGrow { from { transform: scaleX(0); opacity: .25; } to { transform: scaleX(1); opacity: 1; } }
  @keyframes softBreath { 0%,100% { opacity: .76; } 50% { opacity: 1; } }
  @keyframes arrowGlide { 0%,100% { transform: translate(0,0); opacity: .78; } 50% { transform: translate(2.5px,-2.5px); opacity: 1; } }
  @media (prefers-reduced-motion: reduce) {
    .fade-in,.rule-draw,.soft-breath,.arrow-glide { animation: none !important; opacity: 1 !important; transform: none !important; }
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
      `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="14" fill="${p.card}" stroke="${p.border}" stroke-width="1.5"/>` +
      `${body}</svg>`;

    await writeFile(`profile/cards/${name}-${theme}.svg`, svg);
  }
  cards.push({name, alt, href, w});
}

await rm('profile/cards', {recursive: true, force: true});
await mkdir('profile/cards', {recursive: true});

// 1. HEADER & SUMMARY
const summaryLines = wrapLines(c.summary, 82, 6);
const headerH = Math.max(410, 260 + summaryLines.length * 34 + 26);
await card('header', 1280, headerH, p => {
  let s = `<rect x="1" y="1" width="1278" height="4" rx="2" fill="${p.accent}" class="rule-draw"/>`;

  // Avatar / Classic Monogram
  s += `<rect x="36" y="34" width="122" height="122" rx="20" fill="${p.accentSoft}" stroke="${p.accent}" stroke-width="1.5" class="soft-breath"/>`;
  if (photo) {
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 24; x++) {
        const i = (y * 24 + x) * photo.info.channels;
        const lum = (photo.data[i] * 0.299 + photo.data[i + 1] * 0.587 + photo.data[i + 2] * 0.114) / 255;
        const op = (0.2 + (1 - lum) * 0.8).toFixed(2);
        s += `<rect x="${46 + x * 4.25}" y="${44 + y * 4.25}" width="3.5" height="3.5" rx="0.8" fill="${p.accent}" opacity="${op}"/>`;
      }
    }
  } else {
    const initials = c.name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    s += label(65, 111, initials, 48, p.accent, 'font-weight="700"');
  }

  // Name, Role & Contact
  s += `<g class="fade-in" style="--d:.02s">`;
  s += label(184, 78, c.name, 46, p.text, 'font-weight="700" letter-spacing="1.5"');
  s += label(184, 120, c.role, 26, p.accent, 'font-weight="700"');
  s += label(184, 154, `${c.phone}  ·  ${c.email}  ·  ${c.location}`, 20, p.muted);
  s += `</g>`;

  // Divider
  s += `<line x1="36" y1="188" x2="1244" y2="188" stroke="${p.border}" stroke-width="1" class="rule-draw" style="--d:.06s"/>`;

  // Summary (fast entrance, larger readable text)
  s += `<g class="fade-in" style="--d:.06s">`;
  s += label(36, 224, 'SUMMARY', 22, p.accent, 'font-weight="700" letter-spacing="1.2"');
  summaryLines.forEach((line, i) => {
    s += label(36, 264 + i * 34, line, 23, p.text);
  });
  s += `</g>`;
  return s;
}, `${c.name} — ${c.role}`);

// 2. PROFESSIONAL EXPERIENCE
const expBullets = c.experience.bullets.map(b => wrapLines(b, 84, 3));
let expY = 152;
const expPositions = expBullets.map(lines => {
  const y = expY;
  expY += lines.length * 31 + 18;
  return {y, lines};
});
const expH = expY + 14;

await card('experience', 1280, expH, p => {
  let s = sectionTitle(36, 50, 1280, 'PROFESSIONAL EXPERIENCE', p);
  s += `<g class="fade-in" style="--d:.03s">`;
  s += label(36, 106, `${c.experience.title}  |  ${c.experience.company}`, 26, p.text, 'font-weight="700"');
  s += `</g>`;

  const lastY = expPositions[expPositions.length - 1].y;
  s += `<line x1="46" y1="142" x2="46" y2="${lastY + 6}" stroke="${p.border}" stroke-width="2"/>`;

  expPositions.forEach(({y, lines}, i) => {
    s += `<g class="fade-in" style="--d:${(0.05 + i * 0.03).toFixed(2)}s">`;
    s += `<circle cx="46" cy="${y - 7}" r="5.5" fill="${p.accent}" class="soft-breath" style="--d:${i * 0.5}s"/>`;
    lines.forEach((line, li) => {
      s += label(68, y + li * 31, line, 21.5, p.text);
    });
    s += `</g>`;
  });

  return s;
}, 'Professional Experience');

// 3. SKILLS
const skillRows = c.skills.map(row => ({
  category: row.category,
  lines: wrapLines(row.items, 69, 4)
}));
let skillY = 88;
const skillPositions = skillRows.map(r => {
  const rowH = r.lines.length * 30 + 28;
  const y = skillY;
  skillY += rowH + 12;
  return {...r, y, rowH};
});
const skillsH = skillY + 18;

await card('skills', 1280, skillsH, p => {
  let s = sectionTitle(36, 50, 1280, 'SKILLS', p);
  skillPositions.forEach((row, i) => {
    s += `<g class="fade-in" style="--d:${(0.04 + i * 0.03).toFixed(2)}s">`;
    s += `<rect x="36" y="${row.y}" width="1208" height="${row.rowH}" rx="10" fill="${p.surface}" stroke="${p.border}"/>`;
    s += `<rect x="48" y="${row.y + 11}" width="234" height="36" rx="8" fill="${p.accentSoft}"/>`;
    s += label(62, row.y + 36, row.category, 19, p.accent, 'font-weight="700"');
    row.lines.forEach((line, li) => {
      s += label(300, row.y + 36 + li * 30, line, 21, p.text);
    });
    s += `</g>`;
  });
  return s;
}, 'Technical Skills');

// 4. SELECTED PROJECTS HEADER
await card('projects', 1280, 78, p => sectionTitle(36, 48, 1280, 'SELECTED PROJECTS', p), 'Selected Projects');

// 5. PROJECT CARDS (uniform dynamic height so none clip)
const projLayouts = c.projects.map(a => {
  const titleLines = wrapLines(a.name, 38, 2);
  const descStart = titleLines.length > 1 ? 116 : 94;
  const descLines = wrapLines(a.description, 42, 7);
  const neededH = descStart + descLines.length * 29 + 22;
  return {a, titleLines, descStart, descLines, neededH};
});
const projH = Math.max(290, ...projLayouts.map(p => p.neededH));

for (let i = 0; i < 4; i++) {
  const {a, titleLines, descStart, descLines} = projLayouts[i];
  await card('project' + i, 630, projH, p => {
    let s = `<rect x="28" y="1" width="574" height="3" rx="1.5" fill="${p.accent}" class="rule-draw" style="--d:${(i * 0.04).toFixed(2)}s"/>`;
    s += `<g class="fade-in" style="--d:${(0.04 + i * 0.04).toFixed(2)}s">`;
    s += `<circle cx="34" cy="41" r="5" fill="${p.accent}" class="soft-breath" style="--d:${i * 0.6}s"/>`;
    titleLines.forEach((tLine, ti) => {
      s += label(52, 48 + ti * 29, tLine, 22, p.accent, 'font-weight="700"');
    });
    descLines.forEach((line, li) => {
      s += label(28, descStart + li * 29, line, 20.5, p.text);
    });
    s += `</g>`;
    return s;
  }, a.name, a.url);
}

// 6. EDUCATION CARD
await card('education', 1280, 178, p => {
  let s = sectionTitle(36, 48, 1280, 'EDUCATION', p);
  s += `<g class="fade-in" style="--d:.05s">`;
  s += label(36, 104, c.education.degree, 24, p.text, 'font-weight="700"');
  s += label(36, 140, c.education.institution, 21, p.muted);
  s += `<rect x="1136" y="78" width="108" height="42" rx="9" fill="${p.accentSoft}" stroke="${p.border}"/>`;
  s += label(1164, 107, c.education.year, 21, p.accent, 'font-weight="700"');
  s += `</g>`;
  return s;
}, 'Education');

// 7. CONTACT & LINKS
for (let i = 0; i < 4; i++) {
  const a = c.links[i];
  await card('link' + i, 300, 98, p => {
    let s = `<g class="fade-in" style="--d:${(0.03 + i * 0.03).toFixed(2)}s">`;
    s += `<rect x="12" y="21" width="50" height="56" rx="11" fill="${p.accentSoft}" stroke="${p.border}"/>`;
    s += icon(a.label, 24, 36, 26, p.accent);
    s += label(72, 46, a.label, 22.5, p.text, 'font-weight="700"');
    s += label(72, 72, a.handle.slice(0, 22), 15.5, p.muted);
    s += label(266, 45, '↗', 22, p.accent, 'class="arrow-glide" font-weight="700"');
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
  ['project0', 'project1'],
  ['project2', 'project3'],
  ['education'],
  ['link0', 'link1', 'link2', 'link3']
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
