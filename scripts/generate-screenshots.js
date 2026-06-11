/* Generates App Store screenshots (1290x2796, iPhone 6.7"/6.9") that render the
 * app's real UI with marketing captions. Run: node scripts/generate-screenshots.js
 * Output: store/screenshots/01-remote.png, 02-search.png, 03-discover.png
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const OUT = path.join(__dirname, '..', 'store', 'screenshots');
const W = 1284;
const H = 2778;

const C = {
  bg: '#0E0E12',
  surface: '#1C1C24',
  raised: '#2A2A35',
  accent: '#662D91',
  accentHi: '#7E3CB0',
  text: '#FFFFFF',
  muted: '#9A9AA8',
  online: '#34C759',
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function rrect(x, y, w, h, r, fill) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
}
function text(x, y, s, size, fill, opts = {}) {
  const weight = opts.weight || 400;
  const anchor = opts.anchor || 'start';
  const family = opts.mono ? 'Menlo, monospace' : 'Helvetica, Arial, sans-serif';
  const ls = opts.spacing ? `letter-spacing="${opts.spacing}"` : '';
  return `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" ${ls}>${esc(s)}</text>`;
}

// ---- icon glyphs (white by default), drawn centered at (cx,cy) ----
function chevron(cx, cy, dir, s, color = C.text, sw = 14) {
  const m = { up: [[-s, s], [0, -s], [s, s]], down: [[-s, -s], [0, s], [s, -s]],
    left: [[s, -s], [-s, 0], [s, s]], right: [[-s, -s], [s, 0], [-s, s]] }[dir];
  const pts = m.map(([dx, dy]) => `${cx + dx},${cy + dy}`).join(' ');
  return `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function plus(cx, cy, s, color = C.text, sw = 12) {
  return `<line x1="${cx - s}" y1="${cy}" x2="${cx + s}" y2="${cy}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/><line x1="${cx}" y1="${cy - s}" x2="${cx}" y2="${cy + s}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>`;
}
function minus(cx, cy, s, color = C.text, sw = 12) {
  return `<line x1="${cx - s}" y1="${cy}" x2="${cx + s}" y2="${cy}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>`;
}
function playTri(cx, cy, s, color = C.text) {
  return `<polygon points="${cx - s * 0.7},${cy - s} ${cx - s * 0.7},${cy + s} ${cx + s},${cy}" fill="${color}"/>`;
}
function fastfwd(cx, cy, s, color = C.text) {
  return `${playTri(cx - s * 0.55, cy, s * 0.8, color)}${playTri(cx + s * 0.75, cy, s * 0.8, color)}`;
}
function rewind(cx, cy, s, color = C.text) {
  const tri = (ox) => `<polygon points="${cx + ox + s * 0.7},${cy - s} ${cx + ox + s * 0.7},${cy + s} ${cx + ox - s},${cy}" fill="${color}"/>`;
  return `${tri(s * 0.55)}${tri(-s * 0.75)}`;
}
function power(cx, cy, s, color = C.text, sw = 12) {
  return `<path d="M ${cx - s * 0.7} ${cy - s * 0.5} A ${s} ${s} 0 1 0 ${cx + s * 0.7} ${cy - s * 0.5}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/><line x1="${cx}" y1="${cy - s * 1.1}" x2="${cx}" y2="${cy}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>`;
}
function refresh(cx, cy, s, color = C.text, sw = 11) {
  return `<path d="M ${cx + s} ${cy} A ${s} ${s} 0 1 1 ${cx + s * 0.2} ${cy - s * 0.95}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/><polygon points="${cx + s + 6},${cy - s * 0.2} ${cx + s - 14},${cy - s * 0.55} ${cx + s + 20},${cy - s * 0.7}" fill="${color}"/>`;
}
function search(cx, cy, s, color = C.text, sw = 12) {
  return `<circle cx="${cx - s * 0.2}" cy="${cy - s * 0.2}" r="${s * 0.7}" fill="none" stroke="${color}" stroke-width="${sw}"/><line x1="${cx + s * 0.35}" y1="${cy + s * 0.35}" x2="${cx + s}" y2="${cy + s}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>`;
}
function star(cx, cy, s, color = C.text) {
  let pts = '';
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? s : s * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts += `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)} `;
  }
  return `<polygon points="${pts.trim()}" fill="${color}"/>`;
}
function mute(cx, cy, s, color = C.text, sw = 11) {
  return `<polygon points="${cx - s},${cy - s * 0.4} ${cx - s * 0.3},${cy - s * 0.4} ${cx + s * 0.2},${cy - s} ${cx + s * 0.2},${cy + s} ${cx - s * 0.3},${cy + s * 0.4} ${cx - s},${cy + s * 0.4}" fill="${color}"/><line x1="${cx + s * 0.5}" y1="${cy - s * 0.6}" x2="${cx + s * 1.1}" y2="${cy + s * 0.6}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/><line x1="${cx + s * 1.1}" y1="${cy - s * 0.6}" x2="${cx + s * 0.5}" y2="${cy + s * 0.6}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>`;
}
function homeIcon(cx, cy, s, color = C.text, sw = 12) {
  return `<polyline points="${cx - s},${cy} ${cx},${cy - s} ${cx + s},${cy}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linejoin="round"/><rect x="${cx - s * 0.7}" y="${cy}" width="${s * 1.4}" height="${s * 0.95}" fill="none" stroke="${color}" stroke-width="${sw}"/>`;
}
function backIcon(cx, cy, s, color = C.text, sw = 12) {
  return `<path d="M ${cx + s} ${cy + s * 0.6} A ${s} ${s} 0 1 0 ${cx - s * 0.2} ${cy - s * 0.7}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/><polygon points="${cx - s * 0.05},${cy - s * 1.1} ${cx - s * 0.05},${cy - s * 0.25} ${cx - s * 0.8},${cy - s * 0.6}" fill="${color}"/>`;
}
function tvIcon(cx, cy, s, color = C.text, sw = 12) {
  return `<rect x="${cx - s}" y="${cy - s * 0.7}" width="${s * 2}" height="${s * 1.35}" rx="${s * 0.18}" fill="none" stroke="${color}" stroke-width="${sw}"/><line x1="${cx - s * 0.4}" y1="${cy + s}" x2="${cx + s * 0.4}" y2="${cy + s}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>`;
}

function statusBar() {
  return `${text(95, 95, '9:41', 44, C.text, { weight: 700 })}` +
    `${rrect(1090, 62, 70, 34, 10, C.text)}<rect x="1163" y="70" width="8" height="18" rx="3" fill="${C.text}"/>` +
    `<g>${[0, 1, 2, 3].map((i) => `<rect x="${980 + i * 16}" y="${88 - i * 8}" width="10" height="${10 + i * 8}" rx="2" fill="${C.text}"/>`).join('')}</g>`;
}

function caption(line1, line2) {
  return `${text(95, 230, line1, 76, C.text, { weight: 800 })}` +
    `${text(95, 320, line2, 76, C.accentHi, { weight: 800 })}`;
}

// Small action button (rounded square) with a glyph drawn by `glyph(cx,cy)`.
function actionBtn(x, y, w, h, glyph, accent = false) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  return `${rrect(x, y, w, h, 28, accent ? C.accent : C.raised)}${glyph(cx, cy)}`;
}

function header() {
  return `<circle cx="110" cy="430" r="13" fill="${C.online}"/>` +
    `${text(150, 445, 'Living Room TV', 46, C.text, { weight: 700 })}` +
    `${rrect(980, 380, 100, 100, 50, C.raised)}${power(1030, 430, 26, C.text)}` +
    `${rrect(1100, 380, 100, 100, 50, C.raised)}${refresh(1150, 430, 26, C.text)}`;
}

function dpad(cy) {
  const cx = W / 2;
  return `<circle cx="${cx}" cy="${cy}" r="300" fill="${C.surface}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="120" fill="${C.accent}"/>` +
    `${text(cx, cy + 20, 'OK', 56, C.text, { weight: 800, anchor: 'middle' })}` +
    `${chevron(cx, cy - 210, 'up', 34)}${chevron(cx, cy + 210, 'down', 34)}` +
    `${chevron(cx - 210, cy, 'left', 34)}${chevron(cx + 210, cy, 'right', 34)}`;
}

function appsRow(y) {
  const apps = [
    { c: '#E50914', t: 'N', n: 'Netflix' },
    { c: '#00A8E1', t: 'P', n: 'Prime Video' },
    { c: '#113CCF', t: 'D', n: 'Disney+' },
    { c: '#FF0000', t: '▶', n: 'YouTube' },
  ];
  let out = `${text(95, y, 'APPS', 30, C.muted, { weight: 700, spacing: 3 })}`;
  apps.forEach((a, i) => {
    const x = 95 + i * 285;
    out += `${rrect(x, y + 35, 200, 200, 36, a.c)}${text(x + 100, y + 165, a.t, 90, C.text, { weight: 800, anchor: 'middle' })}`;
    out += `${text(x + 100, y + 290, a.n, 30, C.muted, { anchor: 'middle' })}`;
  });
  return out;
}

function remoteBody() {
  // Back | Home
  let s = `${rrect(95, 540, 510, 140, 32, C.raised)}${backIcon(290, 610, 30)}${text(360, 625, 'Back', 44, C.text, { weight: 600 })}`;
  s += `${rrect(685, 540, 510, 140, 32, C.accent)}${homeIcon(880, 605, 30)}${text(950, 625, 'Home', 44, C.text, { weight: 600 })}`;
  // D-pad
  s += dpad(1130);
  // replay | info | search
  const cols = [95, 480, 865];
  const cw = 330;
  s += actionBtn(cols[0], 1530, cw, 140, (cx, cy) => chevron(cx + 10, cy, 'left', 26) + chevron(cx - 25, cy, 'left', 26));
  s += actionBtn(cols[1], 1530, cw, 140, (cx, cy) => star(cx, cy, 34));
  s += actionBtn(cols[2], 1530, cw, 140, (cx, cy) => search(cx, cy, 30));
  // rewind | play | forward
  s += actionBtn(cols[0], 1700, cw, 140, (cx, cy) => rewind(cx, cy, 30));
  s += actionBtn(cols[1], 1700, cw, 140, (cx, cy) => playTri(cx, cy, 34), true);
  s += actionBtn(cols[2], 1700, cw, 140, (cx, cy) => fastfwd(cx, cy, 30));
  // vol- | mute | vol+
  s += actionBtn(cols[0], 1870, cw, 140, (cx, cy) => minus(cx, cy, 34));
  s += actionBtn(cols[1], 1870, cw, 140, (cx, cy) => mute(cx, cy, 30));
  s += actionBtn(cols[2], 1870, cw, 140, (cx, cy) => plus(cx, cy, 34));
  // apps
  s += appsRow(2120);
  return s;
}

function frame(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<rect width="${W}" height="${H}" fill="${C.bg}"/>${statusBar()}${inner}</svg>`;
}

function screenRemote() {
  return frame(`${caption('Your Roku remote,', 'on your iPhone')}${header()}${remoteBody()}`);
}

function screenSearch() {
  // dimmed remote behind + bottom search sheet
  let s = caption('Search across', 'your TV — instantly');
  s += `<g opacity="0.28">${header()}${remoteBody()}</g>`;
  s += `<rect width="${W}" height="${H}" fill="#000" opacity="0.45"/>`;
  const sy = 1760;
  s += rrect(0, sy, W, H - sy + 40, 48, C.surface);
  s += text(95, sy + 110, 'Search your TV', 56, C.text, { weight: 800 });
  s += text(95, sy + 170, 'Searches movies, shows, and channels.', 34, C.muted);
  s += rrect(80, sy + 220, W - 160, 150, 28, C.raised);
  s += text(130, sy + 315, 'Stranger Things', 48, C.text);
  s += `<rect x="${130 + 392}" y="${sy + 258}" width="5" height="70" fill="${C.accentHi}"/>`;
  s += rrect(80, sy + 410, W - 160, 150, 28, C.accent);
  s += search(W / 2 - 120, sy + 485, 30);
  s += text(W / 2 - 60, sy + 502, 'Search', 48, C.text, { weight: 700 });
  return frame(s);
}

function screenDiscover() {
  let s = caption('Finds your TV', 'automatically');
  // centered tv icon
  s += `<g transform="translate(645,820)">${tvIcon(0, 0, 150, C.accentHi, 16)}</g>`;
  s += text(W / 2, 1110, 'Roku TV found on your Wi-Fi', 46, C.text, { weight: 600, anchor: 'middle' });
  // found device row
  s += rrect(95, 1240, W - 190, 200, 32, C.surface);
  s += `<g transform="translate(180,1340)">${tvIcon(0, 0, 46, C.text, 9)}</g>`;
  s += text(320, 1320, 'Living Room TV', 46, C.text, { weight: 700 });
  s += text(320, 1380, 'Roku TV · 10.0.1.237', 36, C.muted);
  s += chevron(1110, 1340, 'right', 24, C.muted, 10);
  // re-scan button at bottom
  s += rrect(95, 2480, W - 190, 150, 32, C.accent);
  s += refresh(W / 2 - 130, 2555, 26, C.text);
  s += text(W / 2 - 70, 2572, 'Re-scan', 48, C.text, { weight: 700 });
  return frame(s);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const jobs = [
    ['01-remote.png', screenRemote()],
    ['02-search.png', screenSearch()],
    ['03-discover.png', screenDiscover()],
  ];
  for (const [name, svg] of jobs) {
    await sharp(Buffer.from(svg)).png().toFile(path.join(OUT, name));
    console.log('wrote', name);
  }
  console.log(`Done. ${W}x${H} screenshots in store/screenshots/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
