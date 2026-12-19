// Scroll position → journey position. Each card pins for a while; between cards, he travels.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width: 760px)');
const stops = $$('.stop'), cards = stops.map(s => s.querySelector('.card')), sheet = $('#papers'), links = $$('.route a'), secs = links.map(a => $(a.getAttribute('href')));
let W = null, K = [], vh = innerHeight;
// links to the old site's sections still land in the right place
{ const now = { '#publications': '#papers', '#projects': '#cropsage', '#experience': '#work', '#why': '#looking' }[location.hash]; if (now) history.replaceState(null, '', now); }
function measure() {
  vh = innerHeight; K = [{ s: 0, y: 0 }, { s: 0, y: vh * .12 }]; const Y = scrollY, he = $('#hello'), nm = $('#name'), o = he.getBoundingClientRect().top + Y; W?.frame(0, o + nm.offsetTop + nm.offsetHeight - 66, o + $('.hello .card').offsetTop - 60);
  stops.forEach((sec, n) => { const c = cards[n], h = c.offsetHeight; c.style.setProperty('--h', h + 'px'); const top = c.dataset.top = parseFloat(getComputedStyle(c).top), y = sec.getBoundingClientRect().top + Y, i = +sec.dataset.i;
    W?.frame(i, phone.matches && sec.matches('.beat') ? 88 : 26, Math.max(vh * .3, top - 66)); if (i === 9) K.push({ s: 8, y: sheet.getBoundingClientRect().bottom + Y - vh * .9 }); K.push({ s: i, y: y - top }, { s: i, y: y + sec.offsetHeight - h - top }); });
  const eh = $('#eh'), ea = $('.ask'); K.push({ s: 13, y: root.scrollHeight - vh - 4 }); W?.frame(13, eh.offsetTop + eh.offsetHeight + 26, ea.offsetTop - 8);
  scroll();
}
// with the world on, a card waits in its place: it shows as he takes his last steps and clears when he sets off
// (before the first one he only stands and waves, so that card comes sooner)
let S0 = 0, under = false;
function arrive(s) {
  if (!root.classList.contains('fx')) return;
  const v = s - S0, to = at(scrollY); S0 = s;
  stops.forEach((sec, n) => { const i = +sec.dataset.i, d = s - i, q = Math.abs(d), c = cards[n].classList; let on = c.contains('in');
    if (q < .02) on = true; else if (q > (i === 1 && d < 0 ? .3 : .085)) on = false; else if (v) on = v * d < 0;
    c.toggle('in', on && Math.abs(to - i) < .5 && !(i === 8 && under)); });
}
function at(y) { for (let i = 1; i < K.length; i++) if (y <= K[i].y) { const a = K[i - 1], b = K[i]; return a.s === b.s ? a.s : a.s + (b.s - a.s) * Math.max(0, Math.min(1, (y - a.y) / Math.max(1, b.y - a.y))); } return K[K.length - 1].s; }
function scroll() {
  const y = scrollY, r = sheet.getBoundingClientRect(); W?.to(at(y)); W?.awake(!(r.top <= 40 && r.bottom >= vh));
  under = r.top < 40; arrive(S0);
  back.hidden = !(up.getBoundingClientRect().bottom < 60 && r.bottom > vh * .75); let cur = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * .62) cur = i; }); links.forEach((a, i) => { a.classList.toggle('past', i < cur); i === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
}
// jump so that the card lands pinned; far jumps cut instead of racing past everything
const yOf = sec => { const n = stops.indexOf(sec); if (sec.id === 'hello') return 0; if (n >= 0) return K.filter(k => k.s === +sec.dataset.i)[0].y + 24; return sec.getBoundingClientRect().top + scrollY - (sec.classList.contains('pp') ? 150 : 64); };
function go(sec, how) { const y = yOf(sec), far = Math.abs(y - scrollY) > vh * 2.6; const land = () => { scrollTo({ top: yOf(sec), behavior: 'instant' }); W?.jump(at(scrollY)); scroll(); };
  if (how === 'now' || still) return land(); if (!far) return scrollTo({ top: y, behavior: 'smooth' }); root.classList.add('cut'); setTimeout(() => { land(); requestAnimationFrame(() => root.classList.remove('cut')); }, 170); }
const visit = (t, how) => { go(t, how); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); };
// leaving for the papers remembers the stop, so one press brings you back to it
const back = $('#back'), up = $('#up'); let from = 'stage';
const nameOf = id => links.find(a => a.getAttribute('href') === '#' + id)?.textContent || '';
const aim = id => { from = id; up.textContent = back.textContent = id === 'hello' ? 'Back to the start' : 'Back to ' + ({ uaeu: 'UAE University', mbzuai: 'the robot arm', reef: 'the reef', fog: 'the foggy road', drone: 'the drones', stage: 'the journey', work: 'my experience', looking: 'the road sign', contact: 'the end' }[id] || nameOf(id)); }; aim('stage');
for (const b of [back, up]) b.addEventListener('click', () => visit($('#' + from)));
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); const here = secs[links.findIndex(l => l.hasAttribute('aria-current'))]; if (more.open) more.close(); if (sheet.contains(t) && here && here !== sheet) aim(here.id); else if (!sheet.contains(t)) aim('stage'); window.openPaper?.(t.id); visit(t); try { history.replaceState(null, '', '#' + t.id); } catch {} });
addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', measure); new ResizeObserver(measure).observe(document.body);

// the stage: tabs change the big screen and the photos
const shows = $$('[data-show]'); const pick = (b, f) => { shows.forEach(x => { const on = x === b; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; $('#s-' + x.dataset.show).hidden = !on; $('[data-for=' + x.dataset.show + ']').hidden = !on; }); W?.show(b.dataset.src); measure(); if (f) b.focus(); };
shows.forEach((b, i) => { b.addEventListener('click', () => pick(b)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick(shows[(i + d + shows.length) % shows.length], true); } }); });

// swipeable photos; on stage, the big screen follows
$$('.rw').forEach(w => { const reel = w.querySelector('.reel'), n = reel.children.length, out = w.querySelector('i'); let k = 0; if (n < 2) return; const to = i => reel.scrollTo({ left: reel.clientWidth * ((i + n) % n), behavior: still ? 'instant' : 'smooth' });
  reel.addEventListener('scroll', () => { const i = Math.round(reel.scrollLeft / Math.max(1, reel.clientWidth)); if (i !== k) { k = i; out.textContent = k + 1 + ' / ' + n; if (w.closest('#stage')) W?.show('img/' + reel.children[k].dataset.img + '.webp'); } }, { passive: true }); w.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', () => to(k + +b.dataset.r))); });

// read more
const more = $('#more'); $$('[data-more]').forEach(b => b.addEventListener('click', () => { $('#mb').replaceChildren($('#m-' + b.dataset.more).content.cloneNode(true)); watch($('#mb')); more.showModal(); more.scrollTop = 0; }));
more.addEventListener('click', e => { if (e.target === more || e.target.closest('[data-x]')) more.close(); });

// photos open large, as they are
const dlg = $('#big'); let set = [], n = 0; const bv = dlg.querySelector('video'), put = () => { const b = set[n], m = b.querySelector('img,video'), v = b.dataset.vid, im = dlg.querySelector('img'); im.hidden = !!v; bv.hidden = !v; bv.pause(); if (v) { bv.poster = m.poster; bv.src = 'vid/' + v + '.mp4'; bv.setAttribute('aria-label', b.querySelector('span').textContent); bv.play().catch(() => {}); } else { im.src = m.src; im.alt = m.alt; } dlg.querySelector('figcaption').textContent = b.querySelector('span').textContent; dlg.querySelectorAll('[data-d]').forEach(x => x.hidden = set.length < 2); };
dlg.addEventListener('close', () => { bv.pause(); bv.removeAttribute('src'); bv.load(); });
// clips play only while they are on screen, and never with reduced motion
const seen = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => { if (on && !dlg.open) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); }), { threshold: .45 }), watch = r => { if (!still) r.querySelectorAll('video[data-src]').forEach(v => { for (const e of ['playing', 'pause']) v.addEventListener(e, () => v.parentElement.classList.toggle('playing', e === 'playing')); seen.observe(v); }); }; watch(document);
$$('.reel button').forEach(b => b.addEventListener('click', () => { set = [...b.parentElement.children]; n = set.indexOf(b); put(); dlg.showModal(); }));
$('#mb').addEventListener('click', e => { const b = e.target.closest('.fg button,.clips button,.gal button'); if (b) { set = b.dataset.vid || b.closest('.gal') ? [...b.parentElement.children] : [b]; n = set.indexOf(b); put(); dlg.showModal(); } });
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-x]')) return dlg.close(); const d = e.target.closest('[data-d]'); if (d) { n = (n + +d.dataset.d + set.length) % set.length; put(); } }); dlg.addEventListener('keydown', e => { if (set.length > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { n = (n + (e.key === 'ArrowRight' ? 1 : -1) + set.length) % set.length; put(); } });
addEventListener('papers', () => measure());
// tabbing to a card that is still waiting takes him there
cards.forEach((c, n) => c.addEventListener('focusin', () => { if (root.classList.contains('fx') && !c.classList.contains('in')) go(stops[n]); }));

$('#copy').addEventListener('click', async e => { const b = e.target; try { await navigator.clipboard.writeText('mustafanfj@gmail.com'); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren($('#eh')); b.textContent = 'Selected'; } setTimeout(() => b.textContent = 'Copy email', 2200); });
// the whole map comes last, with every place on it one tap away
const pins = $$('#pins a').map(a => [a, a.dataset.at.split(',').map(Number)]); let mapOn = false, closing = false, xp = false;
const onFrame = s => { arrive(s); if (xp !== (s > 8.7 && s < 11.35)) root.classList.toggle('xp', xp = !xp); if (closing !== s > 12.72) root.classList.toggle('close', closing = s > 12.72); if (s > 12.6) pins.forEach(([a, p]) => { const [x, y] = W.at(...p); a.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }); if (mapOn !== s > 12.93) root.classList.toggle('map', mapOn = s > 12.93); };

measure();
// the opening: name and buggy, then the world, then his wave, then the page. Any scroll or key skips ahead.
const ride = $('#ride'), step = k => ride?.style.setProperty('--k', k), open = () => root.classList.remove('load'), since = performance.now(); step(.2);
for (const e of ['wheel', 'touchmove', 'keydown']) addEventListener(e, open, { once: true, passive: true });
import('./world.js').then(m => m.start($('#world'), { step, onFrame, landed: open, still, small: phone.matches || matchMedia('(pointer: coarse)').matches }))
  .then(async w => { const left = 1100 - (performance.now() - since); if (root.classList.contains('load') && !still && left > 0) await new Promise(f => setTimeout(f, left)); return w; })
.then(w => { W = w; W.show(shows[0].dataset.src); if (!still) root.classList.add('fx'); measure(); w.go(); root.classList.add('on'); clearTimeout(window.late); if (still) open(); setTimeout(open, 10000); setTimeout(() => ride?.remove(), 1300); if (location.hash.length > 1) { const t = document.getElementById(location.hash.slice(1)); if (t) { const j = () => { measure(); go(t, 'now'); }; window.openPaper?.(t.id); j(); document.readyState === 'complete' ? setTimeout(j, 350) : addEventListener('load', () => setTimeout(j, 350)); } } if (location.search.startsWith('?test')) window.__w = w; }).catch(e => { console.warn(e); ride?.remove(); open(); root.classList.add('nogl'); });
