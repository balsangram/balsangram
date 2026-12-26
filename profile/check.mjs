import {readdir, readFile} from 'node:fs/promises';

const files = (await readdir('profile/cards')).filter(f => f.endsWith('.svg'));
if (!files.length) throw Error('No cards');

for (const f of files) {
  const s = await readFile('profile/cards/' + f, 'utf8');
  if (
    !s.startsWith('<svg ') ||
    !s.endsWith('</svg>') ||
    /<script|<foreignObject|https?:\/\/(?!www\.w3\.org)/i.test(s) ||
    /^(?:<<<<<<<|=======|>>>>>>>)/m.test(s)
  ) {
    throw Error('Invalid, conflicted, or external content: ' + f);
  }
}

console.log(`Checked ${files.length} SVGs for basic structure and external content.`);
