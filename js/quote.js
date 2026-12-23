import { CONFIG, PRODUCTS, COLOURS } from './config.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const INK = '#171717', FILL = { red: '#EF3E36', cobalt: '#234BE8', yellow: '#F5C842', grey: '#C8C8C3' };
const STEPS = ['product', 'specifications', 'project', 'artwork', 'contact', 'review'];

export function initQuote() {
  const form = $('#qf'), sets = $$('.qs'), back = $('#q-back'), next = $('#q-next'), status = $('#qf-status');
  let step = 0, reached = 0, product = null, file = null, fileURL = null, sent = false;
  const val = n => { const e = form.elements[n]; return e ? (e.value ?? '').trim() : ''; };
  const checked = n => $$(`#qf [name="${n}"]:checked`).map(e => e.value);

  // ---- step 1
  $('#picks').innerHTML = Object.entries(PRODUCTS).map(([id, p]) => `<label class="pick"><input type="radio" name="product" value="${id}" aria-describedby="err-product"><span>${p.name}</span></label>`).join('');
  $('#picks').addEventListener('change', e => setProduct(e.target.value));

  function setProduct(id) {
    const radio = $(`#picks [value="${id}"]`); radio.checked = true; clear('product');
    if (product !== id) { product = id; fields(); reached = Math.min(reached, 1); progress(); }
    ticket();
  }

  // ---- step 2, built from the product definition
  function fields() {
    const p = PRODUCTS[product], opts = a => a.map(o => `<option>${esc(o)}</option>`).join('');
    const radios = (name, list, first) => `<div class="opts">${list.map((o, i) => `<label class="opt"><input type="radio" name="${name}" value="${esc(o)}"${first && !i ? ' checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div>`;
    $('#spec-fields').innerHTML = `
      ${p.describe ? `<div class="fld wide"><label for="s-type">What is it?</label><input id="s-type" name="type" required aria-describedby="err-type" placeholder="For example: 30 numbered raffle books"><p class="err" id="err-type" hidden></p></div>`
        : `<div class="fld"><label for="s-type">Product type</label><select id="s-type" name="type">${opts(p.types)}<option>Not sure yet</option></select></div>`}
      <div class="fld"><label for="s-size">Finished size</label><select id="s-size" name="size">${p.sizes.map(([l]) => `<option>${esc(l)}</option>`).join('')}<option value="custom">Custom size</option></select></div>
      <div class="fld wide custom" id="custom" hidden><span class="lab" id="lab-custom">Custom size in millimetres</span><div class="wh" role="group" aria-labelledby="lab-custom"><label>Width <input name="cw" inputmode="numeric" aria-describedby="err-custom"></label><label>Height <input name="ch" inputmode="numeric" aria-describedby="err-custom"></label></div><p class="err" id="err-custom" hidden></p></div>
      <div class="fld"><label for="s-qty">Quantity</label><input id="s-qty" name="qty" inputmode="numeric" value="${p.qty}" required aria-describedby="err-qty"><p class="err" id="err-qty" hidden></p></div>
      ${p.pages ? `<div class="fld"><label for="s-pages">Number of pages</label><input id="s-pages" name="pages" inputmode="numeric" value="16" required aria-describedby="hint-pages err-pages"><p class="hint" id="hint-pages">Count every side, covers included. Folded booklets work in multiples of 4.</p><p class="err" id="err-pages" hidden></p></div>` : ''}
      ${p.panels ? `<div class="fld"><label for="s-panels">Panels per side</label><select id="s-panels" name="panels"><option>2</option><option selected>3</option><option>4</option><option>5</option></select></div>` : ''}
      <div class="fld"><label for="s-stock">${p.draw === 'flat' && product === 'banners' ? 'Material' : 'Paper or material'}</label><select id="s-stock" name="stock">${opts(p.stock)}<option>Not sure, please advise</option></select></div>
      <div class="fld"><label for="s-colour">Colour</label><select id="s-colour" name="colour">${opts(COLOURS)}</select></div>
      ${p.sides ? `<div class="fld"><span class="lab" id="lab-sides">Printed sides</span><div role="radiogroup" aria-labelledby="lab-sides">${radios('sides', ['Single-sided', 'Double-sided'], true)}</div></div>` : ''}
      <div class="fld wide"><span class="lab" id="lab-fin">${p.pages ? 'Binding and finishing' : 'Finishing'} <small>Optional</small></span><div class="opts" role="group" aria-labelledby="lab-fin">${p.finish.map(f => `<label class="opt"><input type="checkbox" name="finish" value="${esc(f)}"><span>${esc(f)}</span></label>`).join('')}</div><p class="hint">Specialist finishes are confirmed with your quotation.</p></div>`;
  }
  form.addEventListener('input', e => { if (e.target.name === 'size') $('#custom').hidden = e.target.value !== 'custom'; const k = { cw: 'custom', ch: 'custom' }[e.target.name] ?? e.target.name; clear(k); ticket(); });

  function size() {
    const p = PRODUCTS[product]; if (!p) return null;
    if (val('size') === 'custom') { const w = +val('cw'), h = +val('ch'); return w > 0 && h > 0 ? [`${w} × ${h} mm`, w, h] : null; }
    return p.sizes.find(s => s[0] === val('size')) ?? p.sizes[0];
  }

  // ---- job ticket: the piece drawn to scale beside something familiar
  function ticket() {
    const svg = $('#ticket-svg'), p = PRODUCTS[product], s = size();
    if (!p) { svg.innerHTML = `<rect x="70" y="40" width="180" height="150" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="7 6"/><text x="160" y="121" text-anchor="middle" class="tk">Choose a product</text>`; $('#ticket-list').innerHTML = ''; svg.setAttribute('aria-label', 'No product chosen yet'); return; }
    if (s) {
      const [, w, h] = s, panels = p.panels ? +val('panels') || 3 : 1, spanW = p.draw === 'fold' ? w * panels : p.draw === 'book' ? w * 2 : w;
      const big = Math.max(spanW, h) > 700, ref = big ? [500, 1700] : Math.max(w, h) < 130 && spanW < 260 ? [54, 86] : [210, 297];
      const gap = Math.max(spanW, ref[0]) * .12, tw = spanW + gap + ref[0], th = Math.max(h, ref[1]), k = Math.min(292 / tw, 196 / th), x = (320 - tw * k) / 2, base = 212, W = spanW * k, H = h * k, y = base - H, c = FILL[p.color], hue = p.color === 'cobalt' ? '#F2F0E9' : INK;
      let d = '';
      if (p.draw === 'round') d = `<ellipse cx="${x + W / 2}" cy="${y + H / 2}" rx="${W / 2}" ry="${H / 2}" fill="${c}"/>`;
      else if (p.draw === 'box') { const o = Math.min(W * .28, 24); d = `<path d="M${x} ${y}l${o} ${-o}h${W}l${-o} ${o}z" fill="${INK}"/><path d="M${x + W} ${y}l${o} ${-o}v${H}l${-o} ${o}z" fill="#C9991B"/><rect x="${x}" y="${y}" width="${W}" height="${H}" fill="${c}"/>`; }
      else d = `<rect x="${x}" y="${y}" width="${W}" height="${H}" fill="${c}"/>`;
      if (p.draw === 'fold') for (let i = 1; i < panels; i++) d += `<path d="M${x + W * i / panels} ${y}V${base}" stroke="${INK}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
      if (p.draw === 'book') d += `<path d="M${x + W / 2} ${y}V${base}" stroke="#F2F0E9" stroke-width="2.5"/>`;
      if (W > 34 && H > 26 && p.draw !== 'round') { const m = Math.min(8, W * .08); d += `<path d="M${x + m} ${y + H * .62}h${W * (p.draw === 'fold' ? .8 / panels : p.draw === 'book' ? .36 : .7)}M${x + m} ${y + H * .74}h${W * (p.draw === 'fold' ? .5 / panels : p.draw === 'book' ? .24 : .45)}" stroke="${hue}" stroke-width="3"/>`; }
      if (val('sides') === 'Double-sided') d = `<rect x="${x + 7}" y="${y - 7}" width="${W}" height="${H}" fill="${INK}"/>` + d;
      const rx = x + (spanW + gap) * k, rw = ref[0] * k, rh = ref[1] * k, ry = base - rh;
      const r = big ? `<g fill="${INK}"><circle cx="${rx + rw / 2}" cy="${ry + rh * .07}" r="${rh * .07}"/><path d="M${rx + rw * .16} ${ry + rh * .17}h${rw * .68}v${rh * .36}h${-rw * .1}v${rh * .47}h${-rw * .48}v${-rh * .47}h${-rw * .1}z"/></g>` : `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="${ref[0] === 54 ? 5 : 0}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
      svg.innerHTML = `${d}${r}<path d="M8 ${base}H312" stroke="${INK}" stroke-width="2"/><text x="${Math.max(8, x)}" y="${base + 20}" class="tk">${esc(s[0])}</text><text x="${Math.min(312, Math.max(rx + rw, x + W + 60))}" y="${base + 20}" text-anchor="end" class="tk">${big ? 'Person' : ref[0] === 54 ? 'Bank card' : 'A4 sheet'}</text>`;
      svg.setAttribute('aria-label', `${p.name}, ${s[0]}, drawn to scale beside ${big ? 'a person' : ref[0] === 54 ? 'a bank card' : 'an A4 sheet'}`);
    }
    $('#ticket-list').innerHTML = rows().filter(r => r[1] && r[3] !== false).slice(0, 9).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  }

  // [label, value, step, show on ticket]
  function rows() {
    const p = PRODUCTS[product], q = val('qty').replace(/[\s,]/g, ''), date = val('date');
    return [['Product', p?.name, 0], [p?.describe ? 'Description' : 'Type', val('type'), 1], ['Size', size()?.[0], 1], ['Quantity', q && Number.isFinite(+q) ? (+q).toLocaleString('en-GB') : q, 1], ['Pages', val('pages'), 1], ['Panels', val('panels'), 1], ['Paper', val('stock'), 1], ['Colour', val('colour'), 1], ['Sides', checked('sides')[0], 1], ['Finishing', checked('finish').join(', '), 1],
      ['Needed by', date && new Date(date + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), 2], ['Handover', checked('handover')[0], 2], ['Instructions', val('instructions'), 2, false],
      ['Artwork', file ? `${file.name} (${mb(file.size)})` : checked('artwork')[0] === 'Ready to share' ? 'Ready, no file chosen' : checked('artwork')[0], 3, reached >= 3],
      ['Name', val('name'), 4, false], ['Company', val('company'), 4, false], ['Email', val('email'), 4, false], ['Phone', val('phone'), 4, false], ['Notes', val('extra'), 4, false]];
  }

  // ---- step 4: file choice, checked in the browser only
  const mb = b => b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`;
  const input = $('#q-file'), drop = $('#drop'), { types, maxMB } = CONFIG.files;
  input.accept = types.map(t => '.' + t).join(','); $('#hint-file').textContent = `PDF, PNG, JPG, JPEG, TIFF or SVG, up to ${maxMB} MB.`;
  function choose(f) {
    if (!f) return; dropFile(); const ext = f.name.split('.').pop().toLowerCase();
    if (!f.name.includes('.') || !types.includes(ext)) return error('file', `${f.name} is not a file type we can review. Choose a PDF, PNG, JPG, TIFF or SVG.`);
    if (f.size > maxMB * 1024 * 1024) return error('file', `${f.name} is ${mb(f.size)}. The limit is ${maxMB} MB. Try a compressed PDF, or choose "I'll send it later".`);
    if (!f.size) return error('file', `${f.name} is empty. Export it again and retry.`);
    file = f; clear('file'); $('#file').hidden = false; $('#file-name').textContent = f.name; $('#file-size').textContent = `${ext.toUpperCase()}, ${mb(f.size)}`;
    const pic = $('#file-pic'); pic.textContent = ext.toUpperCase();
    if (['png', 'jpg', 'jpeg', 'svg'].includes(ext)) { fileURL = URL.createObjectURL(f); const i = new Image(); i.alt = 'Preview of your file'; i.onload = () => pic.replaceChildren(i); i.src = fileURL; }
    ticket();
  }
  function dropFile() { file = null; if (fileURL) URL.revokeObjectURL(fileURL); fileURL = null; $('#file').hidden = true; clear('file'); ticket(); }
  input.addEventListener('change', () => { choose(input.files[0]); input.value = ''; });
  $('#file-clear').addEventListener('click', () => { dropFile(); input.focus(); });
  ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => choose(e.dataTransfer.files[0]));
  $$('[name=artwork]').forEach(r => r.addEventListener('change', () => { $('#drop-wrap').hidden = r.value !== 'Ready to share'; if (r.value !== 'Ready to share') dropFile(); }));

  // ---- validation
  const target = k => ({ product: '#picks input', custom: '[name=cw]', handover: '[name=handover]', file: '#q-file', type: '#s-type', qty: '#s-qty', pages: '#s-pages' }[k] ?? `#q-${k}`);
  function error(k, msg) { const e = $(`#err-${k}`); e.textContent = msg; e.hidden = false; $(`#qf ${target(k)}`)?.setAttribute('aria-invalid', 'true'); return k; }
  function clear(k) { const e = $(`#err-${k}`); if (!e || e.hidden) return; e.hidden = true; e.textContent = ''; $(`#qf ${target(k)}`)?.removeAttribute('aria-invalid'); }
  const whole = v => /^\d+$/.test(v.replace(/[\s,]/g, '')) ? +v.replace(/[\s,]/g, '') : NaN;
  const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  function validate(i) {
    const bad = [], no = (k, m) => bad.push(error(k, m));
    if (i === 0 && !product) no('product', 'Choose the closest match. Pick Other if nothing fits.');
    if (i === 1) {
      if (PRODUCTS[product].describe && !val('type')) no('type', 'Tell us what you need printed.');
      if (val('size') === 'custom') { const w = whole(val('cw')), h = whole(val('ch')); if (!(w >= 10 && h >= 10 && w <= 10000 && h <= 10000)) no('custom', 'Enter a width and height between 10 and 10,000 mm.'); }
      if (!(whole(val('qty')) >= 1)) no('qty', 'Enter a whole number, 1 or more.');
      if (PRODUCTS[product].pages && !(whole(val('pages')) >= 4)) no('pages', 'Enter at least 4 pages.');
    }
    if (i === 2) {
      if (!val('date')) no('date', 'Choose the date you need it by. An estimate is fine.'); else if (val('date') < today()) no('date', 'That date has passed. Choose today or later.');
      if (!checked('handover').length) no('handover', 'Choose delivery, collection or not sure yet.');
    }
    if (i === 4) {
      if (val('name').length < 2) no('name', 'Enter your full name.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email'))) no('email', 'Enter an email address like name@example.com.');
      if (!/^[+\d][\d\s().-]*$/.test(val('phone')) || val('phone').replace(/\D/g, '').length < 7) no('phone', 'Enter a phone number with at least 7 digits.');
    }
    if (bad.length) { $(`#qf ${target(bad[0])}`)?.focus(); status.textContent = `${bad.length} ${bad.length === 1 ? 'answer needs' : 'answers need'} attention.`; }
    return !bad.length;
  }

  // ---- moving between steps
  function progress() { $$('#qf-steps button').forEach((b, i) => { b.disabled = i > reached || sent; b.classList.toggle('past', i < step); if (i === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); }
  function go(i, focus = true) {
    step = i; reached = Math.max(reached, i); sets.forEach((s, k) => { s.hidden = k !== i; }); back.hidden = i === 0;
    next.textContent = i < 5 ? `Next: ${STEPS[i + 1]}` : CONFIG.quoteEndpoint ? 'Send request' : 'Finish demonstration request';
    if (i === 2) $('#q-date').min = today(); if (i === 5) review(); progress(); ticket(); status.textContent = `Step ${i + 1} of 6`;
    if (focus) { sets[i].querySelector('legend').focus({ preventScroll: true }); const y = form.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .5) form.scrollIntoView({ block: 'start' }); }
  }
  back.addEventListener('click', () => go(step - 1));
  $('#qf-steps').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const to = +b.dataset.go; for (let i = step; i < to; i++) if (!validate(i)) { if (i !== step) go(i); return; } go(to); });
  function review() { $('#review').innerHTML = rows().filter(r => r[1]).map(([k, v, s]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd><button type="button" class="link" data-edit="${s}" aria-label="Edit ${k.toLowerCase()}">Edit</button></div>`).join(''); }
  $('#review').addEventListener('click', e => { const b = e.target.closest('[data-edit]'); if (b) go(+b.dataset.edit); });

  form.addEventListener('submit', async e => {
    e.preventDefault(); if (!validate(step)) return; if (step < 5) return go(step + 1);
    const text = rows().filter(r => r[1]).map(([k, v]) => `${k}: ${v}`).join('\n');
    if (CONFIG.quoteEndpoint) {
      next.disabled = true; const data = new FormData(); rows().forEach(([k, v]) => v && data.append(k, v)); if (file) data.append('file', file);
      try { const r = await fetch(CONFIG.quoteEndpoint, { method: 'POST', body: data }); if (!r.ok) throw 0; finish('Request sent', 'We have your request and will reply with questions or a quotation.', text); }
      catch { status.textContent = 'Not sent'; $('#done').hidden = false; $('#done').innerHTML = '<p class="err">The request did not go through. Your answers are still here, so try again in a moment.</p>'; }
      next.disabled = false;
    } else finish('Your request is ready, but not sent', `This is a demonstration site with no inbox behind it. Nothing has left your browser${file ? ', including your file' : ''}. No order or quotation has been created. You can keep a copy of the specification below.`, text);
  });
  function finish(title, body, text) {
    sent = true; sets.forEach(s => { s.hidden = true; }); $('#qf-nav').hidden = true; progress(); const d = $('#done'); d.hidden = false;
    d.innerHTML = `<h3>${title}</h3><p>${body}</p><pre tabindex="0" aria-label="Your specification">${esc(text)}</pre><div class="acts"><button type="button" class="btn btn-ink" id="d-copy">Copy specification</button><button type="button" class="btn btn-line-ink" id="d-new">Start another</button></div>`;
    d.focus({ preventScroll: true }); form.scrollIntoView({ block: 'start' }); status.textContent = title;
    $('#d-copy').addEventListener('click', async ev => { try { await navigator.clipboard.writeText(text); ev.target.textContent = 'Copied'; } catch { getSelection().selectAllChildren(d.querySelector('pre')); ev.target.textContent = 'Selected. Press Ctrl or Cmd + C'; } });
    $('#d-new').addEventListener('click', () => { sent = false; form.reset(); dropFile(); product = null; reached = 0; $('#spec-fields').innerHTML = ''; $('#drop-wrap').hidden = false; d.hidden = true; $('#qf-nav').hidden = false; go(0); });
  }

  // Service buttons open the form with their product already chosen.
  $$('[data-product]').forEach(a => a.addEventListener('click', () => { if (sent) return; setProduct(a.dataset.product); go(1, false); }));
  go(0, false);
}
