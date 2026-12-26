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

const label = (x, y, s, size = 16, color = '', extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" ${color ? `fill="${color}"` : ''} ${extra}>${esc(s)}</text>`;

function icon(name, x, y, size, color) {
  const norm = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  const si = Object.values(icons).find(o => o?.slug === norm);
  const path = si?.path ?? builtinIcons[norm];
  return path
    ? `<path d="${path}" fill="${color}" transform="translate(${x} ${y}) scale(${size / 24})"/>`
    : '';
}

function wrapLines(text, maxChars, maxLines = 10) {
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
    label(x, y, title, 16, p.accent, 'font-weight="700" letter-spacing="1.4"') +
    `<line x1="${x}" y1="${y + 12}" x2="${w - x}" y2="${y + 12}" stroke="${p.border}" stroke-width="1"/>` +
    `<line x1="${x}" y1="${y + 12}" x2="${x + 140}" y2="${y + 12}" stroke="${p.accent}" stroke-width="2" class="rule-draw"/>`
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

// Classic, smooth, understated CSS animations
const classicCss = p => `
  svg { fill: ${p.text}; }
  text { font-family: JetBrains, monospace; }
  .fade-in { animation: fadeSlide .85s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d, 0s); }
  .rule-draw { transform-box: fill-box; transform-origin: left center; animation: ruleGrow .9s cubic-bezier(.22,1,.36,1) both; animation-delay: var(--d, .1s); }
  .soft-breath { animation: softBreath 5s ease-in-out infinite; animation-delay: var(--d, 0s); }
  .arrow-glide { transform-box: fill-box; animation: arrowGlide 3.2s ease-in-out infinite; }
  @keyframes fadeSlide { from { opacity: 0; transform: translateY(7px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes ruleGrow { from { transform: scaleX(0); opacity: .2; } to { transform: scaleX(1); opacity: 1; } }
  @keyframes softBreath { 0%,100% { opacity: .72; } 50% { opacity: 1; } }
  @keyframes arrowGlide { 0%,100% { transform: translate(0,0); opacity: .75; } 50% { transform: translate(2.5px,-2.5px); opacity: 1; } }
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

// 1. HEADER & PROFESSIONAL SUMMARY (1280 x 320)
await card('header', 1280, 320, p => {
  let s = `<rect x="1" y="1" width="1278" height="4" rx="2" fill="${p.accent}" class="rule-draw"/>`;

  // Avatar / Classic Monogram
  s += `<rect x="36" y="34" width="112" height="112" rx="18" fill="${p.accentSoft}" stroke="${p.accent}" stroke-width="1.5" class="soft-breath"/>`;
  if (photo) {
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 24; x++) {
        const i = (y * 24 + x) * photo.info.channels;
        const lum = (photo.data[i] * 0.299 + photo.data[i + 1] * 0.587 + photo.data[i + 2] * 0.114) / 255;
        const op = (0.2 + (1 - lum) * 0.8).toFixed(2);
        s += `<rect x="${44 + x * 4}" y="${42 + y * 4}" width="3.4" height="3.4" rx="0.8" fill="${p.accent}" opacity="${op}"/>`;
      }
    }
  } else {
    const initials = c.name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    s += label(63, 104, initials, 42, p.accent, 'font-weight="700"');
  }

  // Name, Role & Contact
  s += `<g class="fade-in" style="--d:.05s">`;
  s += label(174, 72, c.name, 34, p.text, 'font-weight="700" letter-spacing="1.5"');
  s += label(174, 108, c.role, 18, p.accent, 'font-weight="700"');
  s += label(174, 138, `${c.phone}  ·  ${c.email}  ·  ${c.location}`, 14, p.muted);
  s += `</g>`;

  // Divider
  s += `<line x1="36" y1="170" x2="1244" y2="170" stroke="${p.border}" stroke-width="1" class="rule-draw" style="--d:.18s"/>`;

  // Professional Summary
  s += `<g class="fade-in" style="--d:.2s">`;
  s += label(36, 200, 'PROFESSIONAL SUMMARY', 13.5, p.accent, 'font-weight="700" letter-spacing="1.2"');
  const lines = wrapLines(c.summary, 128, 4);
  lines.forEach((line, i) => {
    s += label(36, 230 + i * 24, line, 14.5, p.text);
  });
  s += `</g>`;
  return s;
}, `${c.name} — ${c.role}`);

// 2. PROFESSIONAL EXPERIENCE (1280 x 420)
await card('experience', 1280, 420, p => {
  let s = sectionTitle(36, 44, 1280, 'PROFESSIONAL EXPERIENCE', p);
  s += `<g class="fade-in" style="--d:.08s">`;
  s += label(36, 90, `${c.experience.title}  |  ${c.experience.company}`, 19, p.text, 'font-weight="700"');
  s += `</g>`;

  // Smooth vertical guide line
  s += `<line x1="46" y1="118" x2="46" y2="388" stroke="${p.border}" stroke-width="1.5"/>`;

  let curY = 126;
  c.experience.bullets.forEach((b, i) => {
    const lines = wrapLines(b, 126, 2);
    s += `<g class="fade-in" style="--d:${(0.14 + i * 0.08).toFixed(2)}s">`;
    s += `<circle cx="46" cy="${curY - 5}" r="4" fill="${p.accent}" class="soft-breath" style="--d:${i * 0.6}s"/>`;
    lines.forEach((line, li) => {
      s += label(66, curY + li * 21, line, 14, p.text);
    });
    s += `</g>`;
    curY += lines.length === 1 ? 34 : 52;
  });

  return s;
}, 'Professional Experience');

// 3. SKILLS (1280 x 395)
await card('skills', 1280, 395, p => {
  let s = sectionTitle(36, 44, 1280, 'SKILLS', p);
  let curY = 76;
  c.skills.forEach((row, i) => {
    const lines = wrapLines(row.items, 110, 2);
    const rowH = lines.length > 1 ? 56 : 40;
    s += `<g class="fade-in" style="--d:${(0.08 + i * 0.07).toFixed(2)}s">`;
    s += `<rect x="36" y="${curY}" width="1208" height="${rowH}" rx="9" fill="${p.surface}" stroke="${p.border}"/>`;
    s += `<rect x="48" y="${curY + 8}" width="184" height="24" rx="6" fill="${p.accentSoft}"/>`;
    s += label(58, curY + 25, row.category, 13, p.accent, 'font-weight="700"');
    lines.forEach((line, li) => {
      s += label(252, curY + 25 + li * 20, line, 14, p.text);
    });
    s += `</g>`;
    curY += rowH + 10;
  });
  return s;
}, 'Technical Skills');

// 4. SELECTED PROJECTS HEADER (1280 x 70)
await card('projects', 1280, 70, p => sectionTitle(36, 42, 1280, 'SELECTED PROJECTS', p), 'Selected Projects');

// 5. PROJECT CARDS (630 x 210 x 4)
for (let i = 0; i < 4; i++) {
  const a = c.projects[i];
  await card('project' + i, 630, 210, p => {
    let s = `<rect x="28" y="1" width="574" height="3" rx="1.5" fill="${p.accent}" class="rule-draw" style="--d:${(i * 0.1).toFixed(2)}s"/>`;
    s += `<g class="fade-in" style="--d:${(0.08 + i * 0.08).toFixed(2)}s">`;
    s += `<circle cx="34" cy="40" r="4" fill="${p.accent}" class="soft-breath" style="--d:${i * 0.7}s"/>`;
    s += label(50, 46, a.name, 17, p.accent, 'font-weight="700"');
    const lines = wrapLines(a.description, 65, 5);
    lines.forEach((line, li) => {
      s += label(28, 84 + li * 23, line, 14, p.text);
    });
    s += `</g>`;
    return s;
  }, a.name, a.url);
}

// 6. EDUCATION CARD (1280 x 130)
await card('education', 1280, 130, p => {
  let s = sectionTitle(36, 42, 1280, 'EDUCATION', p);
  s += `<g class="fade-in" style="--d:.12s">`;
  s += label(36, 84, c.education.degree, 17, p.text, 'font-weight="700"');
  s += label(36, 108, c.education.institution, 14, p.muted);
  s += `<rect x="1160" y="68" width="84" height="30" rx="8" fill="${p.accentSoft}" stroke="${p.border}"/>`;
  s += label(1183, 88, c.education.year, 14, p.accent, 'font-weight="700"');
  s += `</g>`;
  return s;
}, 'Education');

// 7. CONTACT & LINKS (300 x 82 x 4)
for (let i = 0; i < 4; i++) {
  const a = c.links[i];
  await card('link' + i, 300, 82, p => {
    let s = `<g class="fade-in" style="--d:${(0.06 + i * 0.06).toFixed(2)}s">`;
    s += `<rect x="14" y="15" width="52" height="52" rx="11" fill="${p.accentSoft}" stroke="${p.border}"/>`;
    s += icon(a.label, 27, 28, 26, p.accent);
    s += label(78, 39, a.label, 17, p.text, 'font-weight="700"');
    s += label(78, 60, a.handle.slice(0, 22), 12.5, p.muted);
    s += label(268, 47, '↗', 18, p.accent, 'class="arrow-glide" font-weight="700"');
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
