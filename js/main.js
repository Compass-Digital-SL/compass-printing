import { CONFIG } from './config.js';
import { initLamp } from './finish.js';
import { initIndustries, initGuide } from './sheets.js';
import { initQuote } from './quote.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

function initNav() {
  const btn = $('.menu'), nav = $('#nav'), rest = [$('#main'), $('#contact')], small = matchMedia('(max-width:1080px)');
  const set = open => {
    btn.setAttribute('aria-expanded', open); nav.classList.toggle('open', open); $('.menu-word').textContent = open ? 'Close' : 'Menu';
    document.documentElement.style.overflow = open ? 'hidden' : ''; rest.forEach(e => { e.inert = open; });
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  $('.head').addEventListener('click', e => { if (e.target.closest('.logo,.head-cta')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); } });
  small.addEventListener('change', () => set(false));
}

// Mark the link whose section crosses the upper third of the window.
function spy(links, onChange) {
  const map = new Map(links.map(a => [a.hash === '#top' ? $('.hero') : document.getElementById(a.hash.slice(1)), a]).filter(([s]) => s));
  const io = new IntersectionObserver(es => es.forEach(e => {
    const a = map.get(e.target); if (e.isIntersecting) { a.setAttribute('aria-current', 'true'); onChange?.(a); } else a.removeAttribute('aria-current');
  }), { rootMargin: '-30% 0px -69% 0px' });
  map.forEach((a, s) => io.observe(s));
}

function initReveal() {
  $$('.about-photo img,.g img,.floor-grid img,.cuts img').forEach(i => i.classList.add('slide'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  // Clipped images report no size, so watch the figure and reveal the image inside it.
  $$('.reg').forEach(e => io.observe(e));
  const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { $$('.slide', e.target).forEach(i => i.classList.add('in')); io2.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('figure').forEach(f => io2.observe(f));
}

function initWork() {
  const gal = $('#gallery'), items = $$('.g[data-cat]', gal), btns = $$('[data-filter]'), count = $('#work-count');
  const apply = f => {
    btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === f));
    items.forEach(i => { i.hidden = f !== 'all' && i.dataset.cat !== f; $$('.slide', i).forEach(s => { if (f !== 'all') s.classList.add('in'); }); });
    gal.classList.toggle('few', f !== 'all');
    const n = items.filter(i => !i.hidden).length; count.textContent = `Showing ${n} ${n === 1 ? 'piece' : 'pieces'} of sample work`;
  };
  btns.forEach(b => b.addEventListener('click', () => {
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(() => apply(b.dataset.filter)); else apply(b.dataset.filter);
  }));
}

function initNews() {
  const form = $('#news'), input = $('#news-email'), msg = $('#news-msg');
  form.addEventListener('submit', async e => {
    e.preventDefault(); const v = input.value.trim(), ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    input.setAttribute('aria-invalid', !ok);
    if (!ok) { msg.textContent = v ? 'That email address looks incomplete. Check it and try again.' : 'Enter your email address first.'; return input.focus(); }
    if (!CONFIG.newsletterEndpoint) { msg.textContent = 'That address works. This is a demonstration site, so it has not been saved or signed up.'; return; }
    try { const r = await fetch(CONFIG.newsletterEndpoint, { method: 'POST', body: new FormData(form) }); if (!r.ok) throw 0; msg.textContent = 'You are signed up.'; form.reset(); }
    catch { msg.textContent = 'The sign-up did not go through. Try again in a moment.'; }
  });
}

initNav(); initReveal(); initWork(); initNews(); initIndustries(); initGuide(); initQuote(); initLamp();
spy($$('.nav a').filter(a => a.hash !== '#contact'));
spy($$('.subnav a'), a => { const ul = a.closest('ul'); ul.scrollTo({ left: a.offsetLeft - 20, behavior: 'smooth' }); });
// Back to top appears past the hero, and only while scrolling up, so it never sits on what you are reading.
const up = $('#up'); let last = scrollY;
addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - last) < 6) return; up.classList.toggle('on', y < last && y > innerHeight * 1.5); last = y; }, { passive: true });
