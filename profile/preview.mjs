import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';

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

const html = `<!doctype html><meta charset="utf-8"><title>Profile preview</title><style>body{font:16px system-ui;background:#ddd;margin:20px}.readme{max-width:830px;margin:20px auto;padding:16px;border-radius:12px}.light{background:white;color:#222}.dark{background:#0d1117;color:white}.row{display:flex;gap:2%;margin-bottom:12px;justify-content:center}.row img{min-width:0;height:auto;object-fit:contain;align-self:start}img{width:100%;display:block}</style><h1>GitHub profile preview</h1>${['light', 'dark'].map(t => `<section class="readme ${t}"><h2>${t}</h2>${rows.map(group => `<div class="row">${group.map(name => `<img alt="${name}" style="width:${group.length === 1 ? 100 : group.length === 2 ? 49 : 23}%" src="/profile/cards/${name}-${t}.svg">`).join('')}</div>`).join('')}</section>`).join('')}`;

createServer(async (req, res) => {
  const path = req.url?.split('?')[0];
  if (path === '/') {
    res.setHeader('Content-Type', 'text/html');
    return res.end(html);
  }
  if (/^\/profile\/cards\/[a-z0-9-]+\.svg$/.test(path ?? '')) {
    try {
      res.setHeader('Content-Type', 'image/svg+xml');
      return res.end(await readFile('.' + path));
    } catch {}
  }
  res.writeHead(404).end();
}).listen(4173, '127.0.0.1', () => console.log('Preview: http://127.0.0.1:4173'));
