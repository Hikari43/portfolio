const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const categories = require('../contents/works/categories.js');
const { renderEntries, escapeHtml } = require('../contents/works/bibliography.js');
const { newsItems } = require('./news.js');

const root = path.resolve(__dirname, '..');
const indexPath = path.join(root, 'index.html');
const original = fs.readFileSync(indexPath, 'utf8');
const newline = original.includes('\r\n') ? '\r\n' : '\n';
let html = original;

const groups = { publications: [], recognition: [] };
const news = [];
for (const { id, title, cvTitle, file, panel = 'publications' } of categories) {
  if (id === 'others') continue;
  const bib = fs.readFileSync(path.join(root, 'contents/works', file), 'utf8');
  const entries = renderEntries(bib, id, true);
  news.push(...newsItems(bib, id));
  const lines = [
    `<h2 id="${id}-title">${escapeHtml(cvTitle || title)}</h2>`,
    `<div id="${id}-bib" class="bib-list">`,
    ...entries.map(entry => '  ' + entry),
    '</div>',
  ];
  if (panel === 'recognition') {
    groups.recognition.push(...lines);
  } else {
    groups[panel].push(
      `<section class="works-group" aria-labelledby="${id}-title">`,
      ...lines.map(line => '  ' + line),
      '</section>',
    );
  }
}
groups.news = news.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10).map(item => item.html);

for (const [panel, lines] of Object.entries(groups)) {
  const begin = `<!-- BEGIN generated:${panel} -->`;
  const end = `<!-- END generated:${panel} -->`;
  const start = html.indexOf(begin);
  const stop = html.indexOf(end);
  if (start < 0 || stop <= start || html.lastIndexOf(begin) !== start || html.lastIndexOf(end) !== stop) {
    throw new Error(`Missing, duplicated or misplaced generation markers for ${panel}`);
  }
  const indent = html.slice(html.lastIndexOf('\n', start) + 1, start);
  html = html.slice(0, start + begin.length) + newline +
    lines.map(line => indent + line).join(newline) + newline + indent + html.slice(stop);
}

// Keep the committed date on clean builds, including GitHub Actions.
const siteFiles = ['index.html', 'ver3', 'ver2/css/style-v2.css', 'css', 'webfonts'];
if (html !== original || spawnSync('git', ['diff', '--quiet', 'HEAD', '--', ...siteFiles], { cwd: root }).status === 1) {
  const now = new Date();
  const timeZone = 'Asia/Tokyo';
  const date = now.toLocaleDateString('en-CA', { timeZone });
  const label = now.toLocaleDateString('en-US', { timeZone, dateStyle: 'medium' });
  html = html.replace(/<time id="last-updated"[^>]*>[^<]*<\/time>/,
    `<time id="last-updated" datetime="${date}">${label}</time>`);
}

if (html !== original) {
  const temp = indexPath + '.' + randomUUID() + '.tmp';
  try {
    fs.writeFileSync(temp, html, { flag: 'wx', mode: fs.statSync(indexPath).mode });
    fs.renameSync(temp, indexPath);
  } finally {
    fs.rmSync(temp, { force: true });
  }
}
