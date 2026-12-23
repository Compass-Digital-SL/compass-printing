import { INDUSTRIES, ARTWORK } from './config.js';
const FILL = { ink: '#171717', red: '#EF3E36', cobalt: '#234BE8', white: '#FFFFFF' }, TEXT = { ink: '#F2F0E9', red: '#171717', cobalt: '#F2F0E9', white: '#171717' };

// Shelf packing: tallest pieces first, left to right, new shelf when the row is full.
export function pack(items, W, gap) {
  const list = items.flatMap(([name, w, h, color, n]) => Array.from({ length: n }, () => ({ name, w, h, color }))).sort((a, b) => b.h - a.h || b.w - a.w), shelves = [];
  for (const p of list) {
    // reuse the space above a shorter neighbour before opening a new shelf
    let s = shelves.find(s => s.cols.some(c => c.w >= p.w && c.free >= p.h + gap));
    if (s) { const c = s.cols.find(c => c.w >= p.w && c.free >= p.h + gap); p.x = c.x; p.y = s.y + s.h - c.free + gap; c.free -= p.h + gap; continue; }
    s = shelves.find(s => s.x + p.w <= W && p.h <= s.h);
    if (!s) { const l = shelves.at(-1); s = { y: l ? l.y + l.h + gap : 0, x: 0, h: p.h, cols: [] }; shelves.push(s); }
    p.x = s.x; p.y = s.y; s.cols.push({ x: s.x, w: p.w, free: s.h - p.h }); s.x += p.w + gap;
  }
  return { list, w: Math.max(...list.map(p => p.x + p.w)), h: Math.max(...list.map(p => p.y + p.h)) };
}

export function initIndustries() {
  const box = document.getElementById('ind-list'), svg = document.getElementById('ind-svg'), name = document.getElementById('ind-name'), text = document.getElementById('ind-text');
  const show = i => {
    const d = INDUSTRIES[i], VW = 700, VH = 500, M = 34;
    // try several sheet widths and keep the arrangement that fills the plate best
    const best = [520, 560, 600, 640, 700, 760, 820].map(W => pack(d.items, W, 12)).map(p => ({ ...p, s: Math.min((VW - M * 2) / p.w, (VH - M * 2) / p.h) })).sort((a, b) => b.s - a.s)[0];
    const { s } = best, ox = (VW - best.w * s) / 2, oy = (VH - best.h * s) / 2;
    svg.innerHTML = `<g stroke="#171717" stroke-width="1.5">${[[M - 12, 0, 0, 14], [VW - M + 12, 0, 0, 14], [M - 12, VH, 0, -14], [VW - M + 12, VH, 0, -14]].map(([x, y, dx, dy]) => `<path d="M${x} ${y}v${dy}"/>`).join('')}</g>` + best.list.map((p, n) => {
      const w = p.w * s, h = p.h * s, fs = Math.min(w * .84 / (p.name.length * .39), h * .5, 60), x = ox + p.x * s, y = oy + p.y * s;
      return `<g class="pc" style="--n:${n}"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${FILL[p.color]}"${p.color === 'white' ? ' stroke="#171717" stroke-width="1.5"' : ''}/><text x="${(x + w * .08).toFixed(1)}" y="${(y + Math.max(fs * .82, h * .06 + fs * .74)).toFixed(1)}" font-family="Sofia Sans Extra Condensed" font-weight="900" font-size="${fs.toFixed(1)}" fill="${TEXT[p.color]}">${p.name.toUpperCase()}</text></g>`;
    }).join('');
    name.textContent = d.name; text.textContent = d.text; [...box.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  };
  INDUSTRIES.forEach((d, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = d.name; b.addEventListener('click', () => show(i)); box.append(b); });
  show(2);
}

const TOPICS = [
  ['bleed', 'Bleed', `Let backgrounds and photos run past the edge of the page. When the stack is trimmed, a tiny shift will not leave a white sliver.`, `Common starting point: ${ARTWORK.bleed}.`],
  ['trim', 'Trim size', 'The red line is where the blade falls, and so the finished size of your piece. Set your document to this size and add bleed outside it.', 'Tell us the trim size, not the size with bleed.'],
  ['safe', 'Safe margin', 'Keep words, logos and anything you would miss inside the dashed line. Text close to the edge looks like a mistake even when it survives the cut.', `Common starting point: ${ARTWORK.safe}.`],
  ['res', 'Image resolution', 'An image that looks sharp on a phone can turn blocky on paper. Check it at the size it will print, and avoid enlarging small files.', `Common starting point: ${ARTWORK.resolution}. ${ARTWORK.resolutionLarge}.`],
  ['colour', 'Colour', 'Screens make colour with light and presses make it with ink, so very bright blues, greens and oranges print calmer. Convert to CMYK, or ask us about a spot colour if one shade matters most.', 'Need an exact match? Mention it in your request.'],
  ['fonts', 'Fonts', 'If we open a file without your font, another one can take its place. Embed fonts when you export the PDF, or convert headlines to outlines.', 'Keep an editable copy before you outline text.'],
  ['pdf', 'File format', 'A print-ready PDF holds pages, fonts and images together. Export at actual size with bleed and crop marks, one page per side. We can also review PNG, JPG, TIFF and SVG files.', 'Save logos as vector files (PDF or SVG) if you can.'],
  ['proof', 'Artwork approval', 'Before production we ask you to approve the artwork. Read it slowly: names, dates, numbers and page order. Printing starts after your approval.', 'Ask someone who has not seen it before to read it too.'],
];

export function initGuide() {
  const svg = document.getElementById('guide-svg'), box = document.getElementById('guide-topics');
  const px = document.getElementById('g-pixels'); let s = '<rect x="210" y="150" width="140" height="280" fill="#234BE8"/>';
  for (let y = 0; y < 10; y++) for (let x = 0; x < 5; x++) { const cx = 224 + x * 28, cy = 164 + y * 28, d = Math.hypot(cx - 350, cy - 290); s += `<rect x="${cx - 14}" y="${cy - 14}" width="28.5" height="28.5" fill="${d < 124 ? '#F5C842' : d < 148 ? '#8c8a95' : '#234BE8'}"/>`; } px.innerHTML = s;
  document.getElementById('g-nodes').innerHTML = [[146, 508], [146, 575], [190, 502], [190, 576], [236, 508], [280, 502], [310, 575], [336, 506], [380, 575], [418, 506], [454, 506], [454, 575]].map(([x, y]) => `<rect x="${x - 5}" y="${y - 5}" width="10" height="10"/>`).join('');
  TOPICS.forEach(([id, title, body, val], i) => {
    const d = document.createElement('div'); d.className = 'topic';
    d.innerHTML = `<h3 style="font-size:inherit;line-height:inherit"><button type="button" aria-expanded="${i === 0}" aria-controls="gt-${id}">${title}</button></h3><div id="gt-${id}"${i ? ' hidden' : ''}><p>${body}</p><p class="val">${val}</p></div>`;
    d.querySelector('button').addEventListener('click', () => {
      box.querySelectorAll('.topic').forEach(t => { const on = t === d; t.querySelector('button').setAttribute('aria-expanded', on); t.querySelector('div').hidden = !on; });
      svg.dataset.show = id; svg.setAttribute('aria-label', `A poster layout illustrating: ${title}`);
    });
    box.append(d);
  });
}
