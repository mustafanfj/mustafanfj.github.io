// Scroll position → journey position. He travels with no card on screen; as he takes his last steps the next card
// starts to rise, and he stands at his stop while the scroll pulls it up, holds it, and carries it away.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width: 760px)');
const stops = $$('.stop'), cards = stops.map(s => s.querySelector('.card')), sheet = $('#papers'), links = $$('.route a'), secs = links.map(a => $(a.getAttribute('href')));
let W = null, K = [], vh = innerHeight;
// links to the old site's sections still land in the right place
{ const now = { '#publications': '#papers', '#projects': '#cropsage', '#experience': '#work', '#why': '#looking' }[location.hash]; if (now) history.replaceState(null, '', now); }
function measure() {
  vh = innerHeight; K = [{ s: 0, y: 0 }, { s: 0, y: vh * .12 }]; const Y = scrollY, he = $('#hello'), nm = $('#name'), o = he.getBoundingClientRect().top + Y; W?.frame(0, o + nm.offsetTop + nm.offsetHeight - 66, o + $('.hello .card').offsetTop - 60);
  stops.forEach((sec, n) => { const c = cards[n], h = c.offsetHeight; c.style.setProperty('--h', h + 'px'); const top = c.dataset.top = parseFloat(getComputedStyle(c).top), y = sec.getBoundingClientRect().top + Y, i = +sec.dataset.i;
    W?.frame(i, phone.matches && sec.matches('.beat') ? 88 : 26, Math.max(vh * .3, top - 66)); if (i === 9) K.push({ s: 8, y: sheet.getBoundingClientRect().bottom + Y - vh * .9 }); K.push({ s: i, y: n ? Math.max(y - vh * .87, K[K.length - 1].y + 40) : y - top }, { s: i, y: y - top, pin: sec }, { s: i, y: y + sec.offsetHeight - h - top + (n < cards.length - 1 && i !== 8 ? vh * .1 : 0) }); });
  const eh = $('#eh'), ea = $('.ask'); K.push({ s: 13, y: root.scrollHeight - vh - 4 }); W?.frame(13, eh.offsetTop + eh.offsetHeight + 26, ea.offsetTop - 8);
  scroll();
}
const ease = k => k * k * (3 - 2 * k), unit = k => Math.max(0, Math.min(1, k));
let playing = null, lift = 1; // how much of the view the cards take, 0 to 1: on a phone the picture moves up to make room
function at(y) { for (let i = 1; i < K.length; i++) if (y <= K[i].y) { const a = K[i - 1], b = K[i]; return a.s === b.s ? a.s : a.s + (b.s - a.s) * Math.max(0, Math.min(1, (y - a.y) / Math.max(1, b.y - a.y))); } return K[K.length - 1].s; }
function scroll() {
  if (playing) return; // while he is being controlled the journey waits, whatever the page underneath does
  // read every position first, then write: reading after each write made the browser restyle once per card on every scroll event
  const y = scrollY, r = sheet.getBoundingClientRect(), ts = cards.map(c => c.getBoundingClientRect()), ub = up.getBoundingClientRect().bottom, st = secs.map(q => q.getBoundingClientRect().top); lift = 0;
  if (still) lift = ts.some(q => q.top < vh * .6 && q.bottom > vh * .3) ? 1 : 0; else cards.forEach((c, n) => { const t = ts[n].top, top = +c.dataset.top; if (t > vh + 50 && n) return;
    const last = n === cards.length - 1, out = t < top - 1 ? 1 - unit((top - t - vh * .1) / (vh * (last ? .4 : .2))) : 1, o = out < 1 ? ease(out).toFixed(3) : ''; if (c._o !== o) { c._o = o; c.style.opacity = o; }
    lift = Math.max(lift, t >= top ? n ? ease(unit((vh - t) / (vh - top))) : 1 : last ? 1 : ease(out)); });
  W?.to(at(y), lift); if (talkOn && lift > .25 && !asking) hush(); W?.awake(!(r.top <= 40 && r.bottom >= vh));
  const bh = !(ub < 60 && r.bottom > vh * .75); if (back.hidden !== bh) back.hidden = bh; let cur = 0; st.forEach((t, i) => { if (t < vh * .62) cur = i; }); if (cur !== scroll.cur) { scroll.cur = cur; links.forEach((a, i) => { a.classList.toggle('past', i < cur); i === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); }
}
// jump so that the card lands pinned; far jumps cut instead of racing past everything
const yOf = sec => { const n = stops.indexOf(sec); if (sec.id === 'hello') return 0; if (n >= 0) return K.find(k => k.pin === sec).y + 24; return sec.getBoundingClientRect().top + scrollY - (sec.classList.contains('pp') ? 150 : 64); };
function go(sec, how) { const y = yOf(sec), far = Math.abs(y - scrollY) > vh * 2.6; const land = () => { scrollTo({ top: yOf(sec), behavior: 'instant' }); scroll(); W?.jump(at(scrollY), lift); };
  if (how === 'now' || still) return land(); if (!far) return scrollTo({ top: y, behavior: 'smooth' }); if (!W?.hop) { root.classList.add('cut'); return setTimeout(() => { land(); requestAnimationFrame(() => root.classList.remove('cut')); }, 170); }
  const all = sheet.contains(sec) || sheet.getBoundingClientRect().top < vh * .5 && sheet.getBoundingClientRect().bottom > vh * .5; root.classList.add('hop'); if (all) root.classList.add('hopall'); let done = false; const back = () => { if (done) return; done = true; root.classList.remove('hop', 'hopall'); if (!still) $$('.hello h1,.exp>h2,.fin h2,.ask,#pins').forEach(el => el.animate([{ opacity: 0 }], { duration: 450, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' })); rise(sec); }; /* whatever belongs at the new place fades back to its own opacity; what does not stays hidden */ W.hop(at(y), land, back); setTimeout(back, 2600); }
// after a far jump the card rises into place the way it does on the journey, and what is on it follows a beat behind, one piece after another
function rise(sec) { const c = sec.querySelector('.card'); if (still || !c) return; const OUT = 'cubic-bezier(.16,1,.3,1)', FADE = 'cubic-bezier(.23,1,.32,1)', go = (el, y, d, t, w) => { el.animate([{ translate: `0 ${y}px` }, { translate: '0 0' }], { duration: t, delay: d, easing: OUT, fill: 'backwards' }); el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: w, delay: d, easing: FADE, fill: 'backwards' }); }; go(c, 28, 0, 700, 450); [...c.querySelectorAll(':scope > .rw, :scope > .cb > *, :scope > :not(.cb):not(.rw)')].slice(0, 7).forEach((k, i) => go(k, 10, 90 + i * 45, 520, 380)); } // far: the camera lifts over the island and comes down at the new place while the words fade out and back
const visit = (t, how) => { go(t, how); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); };
// leaving for the papers remembers the stop, so one press brings you back to it
const back = $('#back'), up = $('#up'); let from = 'stage';
const nameOf = id => links.find(a => a.getAttribute('href') === '#' + id)?.textContent || '';
const aim = id => { from = id; up.textContent = back.textContent = id === 'hello' ? 'Back to the start' : 'Back to ' + ({ uaeu: 'UAE University', mbzuai: 'the robot arm', reef: 'the reef', fog: 'the foggy road', drone: 'the drones', stage: 'the journey', work: 'my experience', looking: 'the road sign', contact: 'the end' }[id] || nameOf(id)); }; aim('stage');
for (const b of [back, up]) b.addEventListener('click', () => visit($('#' + from)));
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); if (playing) playOff(); sky(false); const here = secs[links.findIndex(l => l.hasAttribute('aria-current'))]; if (more.open) more.close(); if (sheet.contains(t) && here && here !== sheet) aim(here.id); else if (!sheet.contains(t)) aim('stage'); window.openPaper?.(t.id); visit(t); try { history.replaceState(null, '', '#' + t.id); } catch {} });
addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', measure); new ResizeObserver(measure).observe(document.body);

// the stage: tabs change the big screen and the photos
const shows = $$('[data-show]'); const pick = (b, f) => { shows.forEach(x => { const on = x === b; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; $('#s-' + x.dataset.show).hidden = !on; $('[data-for=' + x.dataset.show + ']').hidden = !on; }); W?.show(b.dataset.src); measure(); if (f) b.focus(); };
shows.forEach((b, i) => { b.addEventListener('click', () => pick(b)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick(shows[(i + d + shows.length) % shows.length], true); } }); });

// swipeable photos; on stage, the big screen follows
$$('.rw').forEach(w => { const reel = w.querySelector('.reel'), n = reel.children.length, out = w.querySelector('i'); let k = 0; if (n < 2) return; const to = i => reel.scrollTo({ left: reel.clientWidth * ((i + n) % n), behavior: still ? 'instant' : 'smooth' });
  reel.addEventListener('scroll', () => { const i = Math.round(reel.scrollLeft / Math.max(1, reel.clientWidth)); if (i !== k) { k = i; out.textContent = k + 1 + ' / ' + n; if (w.closest('#stage')) W?.show('img/' + reel.children[k].dataset.img + '.webp'); } }, { passive: true }); w.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', () => to(k + +b.dataset.r))); });

// the menu: the header opens into more sky, with five words in it. The words are the journey: what you have passed is inked in, what is ahead is still pale
const menu = $('#menu'), mn = $('#mn'), mp = $('#mp'), ms = $('#ms'); let mo = false;
function trip() { const top = e => yOf($(e)), P = [top('#uaeu') - vh * .9, top('#mbzuai') - vh * .7, top('#papers') - vh * .5, top('#work') - vh * .9, top('#looking') - vh * .7, root.scrollHeight - vh - 4]; let at = -1; [...menu.querySelectorAll(':scope > a, :scope > button')].forEach((a, i) => { const k = unit((scrollY - P[i]) / (P[i + 1] - P[i])); if (k > 0) at = i; a.style.setProperty('--p', (k && Math.max(.1, k)) * 100 + '%'); a.removeAttribute('aria-current'); }); if (at >= 0) menu.querySelectorAll(':scope > a, :scope > button')[at].setAttribute('aria-current', 'true'); }
function sky(v, back) { if (mo === v) return; mo = v; mn.setAttribute('aria-expanded', v); mn.textContent = v ? 'Close' : 'Menu'; root.classList.toggle('skyopen', v); menu.inert = !v; if (v) { trip(); fold(false); } else if (back) mn.focus({ preventScroll: true }); }
const fold = v => { mp.setAttribute('aria-expanded', v); ms.hidden = !v; };
mn.addEventListener('click', () => sky(!mo)); mp.addEventListener('click', () => fold(ms.hidden)); addEventListener('click', e => { if (mo && !e.target.closest('#menu,#mn')) { sky(false); e.stopPropagation(); e.preventDefault(); } }, true); addEventListener('keydown', e => { if (mo && e.key === 'Escape') { e.stopImmediatePropagation(); sky(false, true); } }, true); addEventListener('scroll', () => sky(false), { passive: true });

// read more
const more = $('#more'); $$('[data-more]').forEach(b => b.addEventListener('click', () => { $('#mb').replaceChildren($('#m-' + b.dataset.more).content.cloneNode(true)); watch($('#mb')); more.showModal(); more.scrollTop = 0; }));
more.addEventListener('click', e => { if (e.target === more || e.target.closest('[data-x]')) more.close(); });

// photos open large, as they are
const dlg = $('#big'); let set = [], n = 0; const bv = dlg.querySelector('video'), put = () => { const b = set[n], m = b.querySelector('img,video'), v = b.dataset.vid, im = dlg.querySelector('img'); im.hidden = !!v; bv.hidden = !v; bv.pause(); if (v) { bv.poster = m.poster; bv.src = 'vid/' + v + '.mp4'; bv.setAttribute('aria-label', b.querySelector('span').textContent); bv.play().catch(() => {}); } else { im.src = m.src; im.alt = m.alt; } dlg.querySelector('figcaption').textContent = b.querySelector('span').textContent; dlg.querySelectorAll('[data-d]').forEach(x => x.hidden = set.length < 2); };
dlg.addEventListener('close', () => { bv.pause(); bv.removeAttribute('src'); bv.load(); });
// clips play only while they are on screen, and never with reduced motion
const seen = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => { if (on && !dlg.open) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); }), { threshold: .45 }), watch = r => { if (!still) r.querySelectorAll('video[data-src]').forEach(v => { for (const e of ['playing', 'pause']) v.addEventListener(e, () => v.parentElement.classList.toggle('playing', e === 'playing')); seen.observe(v); }); }; watch(document);
$$('.reel button').forEach(b => b.addEventListener('click', () => { set = [...b.parentElement.children]; n = set.indexOf(b); put(); dlg.showModal(); }));
$('#mb').addEventListener('click', e => { const b = e.target.closest('.fg button,.clips button,.gal button,.duo button'); if (b) { set = b.dataset.vid || b.closest('.gal,.duo') ? [...b.parentElement.children] : [b]; n = set.indexOf(b); put(); dlg.showModal(); } });
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-x]')) return dlg.close(); const d = e.target.closest('[data-d]'); if (d) { n = (n + +d.dataset.d + set.length) % set.length; put(); } }); dlg.addEventListener('keydown', e => { if (set.length > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { n = (n + (e.key === 'ArrowRight' ? 1 : -1) + set.length) % set.length; put(); } });
addEventListener('papers', () => measure());

$('#copy').addEventListener('click', async e => { const b = e.target; try { await navigator.clipboard.writeText('mustafanfj@gmail.com'); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren($('#eh')); b.textContent = 'Selected'; } setTimeout(() => b.textContent = 'Copy email', 2200); });
// the whole map comes last, with every place on it one tap away
const pins = $$('#pins a').map(a => [a, a.dataset.at.split(',').map(Number)]); let mapOn = false, closing = false, xp = false, mailOn = false;
const onFrame = (s, play) => { chat(s, play); follow(s); if (xp !== (s > 8.7 && s < 11.35)) root.classList.toggle('xp', xp = !xp); if (closing !== s > 12.72) root.classList.toggle('close', closing = s > 12.72); if (mailOn !== s > 12.94) root.classList.toggle('mailin', mailOn = s > 12.94); if (s > 12.6) pins.forEach(([a, p]) => { const [x, y] = W.at(...p); a.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }); if (mapOn !== s > 12.93) root.classList.toggle('map', mapOn = s > 12.93); };


/* ---- the sky follows the journey; the page takes its colours from it ---- */
const meta = $('meta[name=theme-color]'), tint = [$('.bar'), $('.route'), menu].filter(Boolean); let nightV = -1, metaT = 0, metaL = 0;
// the colour goes only where it is used: setting it on the root made the browser restyle every element on the page, every frame the sky changed
function onSky(c, n, lum) { root.style.backgroundColor = c; for (const e of tint) e.style.setProperty('--sky', c); if (Math.abs(n - nightV) > .02 || (n > .5) !== (nightV > .5)) { nightV = n; root.style.setProperty('--night', n.toFixed(3)); } const d = lum < .25; if (d !== root.classList.contains('dim')) root.classList.toggle('dim', d); if (meta) { const now = performance.now(); clearTimeout(metaL); if (now - metaT > 250) { metaT = now; meta.content = c; } else metaL = setTimeout(() => { metaT = performance.now(); meta.content = c; }, 260); } }

/* ---- he talks on the way; every line is something he can stand behind ---- */
const SAY = [, 'This is where I study. Come on, I’ll show you a robot.', 'That same year, I was also building a startup.', 'Next stop. Mind the tomatoes.', 'Hop in. The coast is on the other side of the country.', 'Back on the road. It gets foggy up here.', 'Cars aren’t the only ones who need to see clearly.', 'Research is better when people can touch it. So I take it out.', 'Here’s where I’ve worked. This way.', 'After that summer, I came back to my own university.', 'And since June, NYU Abu Dhabi too.', 'Which brings me to what’s next.', 'That’s all of it. Thanks for walking with me.'];
const talk = $('#talk'), tx = talk.firstElementChild; let talkOn = false, said = -1, tw = 0; const hush = () => { if (talkOn) { talkOn = false; talk.classList.remove('in'); } };
// when he looks up from a demo, he asks the visitor to take over, with a different line each time
  const TRY = { 2: 'Tap me and draw it a wall.', 3: 'Tap me and make the baby kick.', 4: 'Tap me and pick a plant.', 5: 'Tap me and ask my agent.', 6: 'Tap me and help the car.', 7: 'Tap me, then move me around.' }, GO = ['Your turn! Tap me.', 'Want to try? Tap me.', 'Go on, press me.', 'You try it. Tap me!', 'Tap me to take over.']; var asking = false, looked = false, askN = -1;
  function chat(s, play) { const i = Math.min(12, Math.floor(s)), f = s - i, st = Math.round(s), lk = !!W?.looking?.(), ask = lk && !play && TRY[st] && Math.abs(s - st) < .03 && !root.classList.contains('load');
  if (lk && !looked) askN++; looked = lk; if (asking !== !!ask) { asking = !!ask; himB.classList.toggle('beckon', asking); }
  const on = ask || (i > 0 && SAY[i] && !play && lift < .25 && (i === 12 ? f > .12 && f < .5 : f > .13 && f < .8) && !root.classList.contains('load')), key = ask ? 'a' + askN : i;
  if (!on) return hush(); if (said !== key) { said = key; tx.style.width = ''; tx.textContent = ask ? (askN % 2 ? GO[(askN >> 1) % GO.length] : TRY[st]) : SAY[i]; const g = document.createRange(); g.selectNodeContents(tx); const q = [...g.getClientRects()], k = talkOn ? 1 : .9; tx.style.width = Math.ceil((Math.max(...q.map(c => c.right)) - Math.min(...q.map(c => c.left))) / k) + 34 + 'px'; tw = talk.offsetWidth; } if (!talkOn) { talkOn = true; tw = talk.offsetWidth; talk.classList.add('in'); }
  const [x, y] = W.head(), w = innerWidth, X = Math.max(12 + tw / 2, Math.min(w - 12 - tw / 2, x)); talk.style.transform = `translate(${(X - tw / 2).toFixed(1)}px,${Math.max(150, y + 60).toFixed(1)}px)`; talk.style.setProperty('--tx', Math.max(18, Math.min(tw - 18, x - X + tw / 2)).toFixed(1) + 'px'); }

/* ---- press him, and what he was doing is yours to do ---- */
const pan = $('#play'), ps = $('#ps'), himB = $('#him'), AT = { 2: 'arm', 3: 'kick', 4: 'leaf', 5: 'reef', 6: 'fog', 7: 'drone' }, PT = { arm: 'Draw a wall on the table', leaf: 'Tap a plant', reef: 'Ask the agent', fog: 'Can it find the lane?', drone: 'Tap where he should walk', kick: 'Tap the belly' }, STEPS = { kick: ['Feel', 'Catch', 'Decide', 'Send'] }, pl = $('#pl'), qs = $('#qs'), ask = n => qs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.q === n)); let opener = null, here = -1;
function tell(t, warn, k = -1) { if (ps.textContent !== t) ps.textContent = t; ps.classList.toggle('warn', !!warn); if (pl.dataset.k !== String(k)) { pl.dataset.k = k; [...pl.children].forEach((x, i) => { x.className = i < k ? 'did' : i === k ? 'now' : ''; }); } if (playing === 'fog') { mb[0].setAttribute('aria-pressed', k < 1); mb[1].setAttribute('aria-pressed', k > 0); } }
const stay = e => { if (playing && e.cancelable) e.preventDefault(); };
let kept = 0, stop = null; function playOn(k, b) { opener = b; kept = scrollY; stop = stops.find(x => AT[x.dataset.i] === k); W.to(+stop.dataset.i, lift); playing = k; hush(); $('#pt').textContent = PT[k]; pl.hidden = !STEPS[k]; qs.hidden = k !== 'reef'; ask(0); pl.dataset.k = ''; pl.replaceChildren(...(STEPS[k] || []).map(t => Object.assign(document.createElement('li'), { textContent: t }))); $$('#play [data-for]').forEach(x => x.hidden = x.dataset.for !== k); pan.hidden = false; void pan.offsetHeight; root.classList.add('playing'); W.play(k, pan.offsetHeight + 12); $('#pd').focus({ preventScroll: true }); }
function playOff() { if (!playing) return; scrollTo({ top: kept, behavior: 'instant' }); measure(); playing = null; if (Math.abs(at(scrollY) - stop.dataset.i) > .004) scrollTo({ top: yOf(stop), behavior: 'instant' }); scroll(); root.classList.remove('playing'); W.play(null); setTimeout(() => { if (!playing) pan.hidden = true; }, 320); himB.classList.add('in'); opener?.focus({ preventScroll: true }); }
const mb = $$('[data-m]');
function follow(s) { const i = Math.abs(s - Math.round(s)) < .03 ? Math.round(s) : -1, on = i >= 0 && i < 13 && !playing; if (i !== here) { here = i; himB.tabIndex = AT[i] && on ? 0 : -1; } himB.classList.toggle('in', on); if (!on) return; const a = W.head(.78), b = W.head(-.04), h = Math.max(56, b[1] - a[1]), w = Math.max(48, h * .62); himB.style.cssText = `width:${w.toFixed(0)}px;height:${h.toFixed(0)}px;transform:translate(${((a[0] + b[0]) / 2 - w / 2).toFixed(1)}px,${((a[1] + b[1]) / 2 - h / 2 + 60).toFixed(1)}px)`; }
himB.addEventListener('click', () => { if (!W) return; AT[here] ? playOn(AT[here], himB) : W.wave(); });
// the place he is working at answers too: the robot, the greenhouse, the reef, the car, the field, the stage
const world = e => !playing && W && !e.target.closest?.('a,button,input,dialog,.card,.sheet,.bar,#play,.route,.exp article') && W.hit(e.clientX, e.clientY - 60);
addEventListener('click', e => { const i = world(e); if (!i) return; AT[i] ? playOn(AT[i], himB) : (stops.find(x => +x.dataset.i === i)?.querySelector('[data-more]:not([hidden])') || { click: () => W.wave() }).click(); });
let wasOn = 0, peeked = 0; if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const i = world(e); if (i !== wasOn) { wasOn = i; root.classList.toggle('press', !!i); if (i && performance.now() - peeked > 6000) { peeked = performance.now(); W.peek(); } } }, { passive: true });
himB.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && W && !still) W.peek(); });
$('#pd').addEventListener('click', playOff); addEventListener('keydown', e => { if (!playing) return; if (e.key === 'Escape') playOff(); else if (!e.target.closest('#play') && /^(Arrow|Page|Home|End| )/.test(e.key)) e.preventDefault(); });
$('[data-a=clear]').addEventListener('click', () => W.act('clear')); mb.forEach((b, i) => b.addEventListener('click', () => W.act('model', !!i))); qs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { ask(+b.dataset.q); W.act('ask', +b.dataset.q); } }); for (const k of ['walk', 'kick']) $(`[data-a=${k}]`).addEventListener('click', () => W.act(k));
addEventListener('wheel', stay, { passive: false }); addEventListener('touchmove', stay, { passive: false });
{ const cv = $('#world'); let down = false; const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; cv.addEventListener('pointerdown', e => { if (!playing) return; down = true; cv.setPointerCapture(e.pointerId); W.touch('down', ...at(e)); }); cv.addEventListener('pointermove', e => { if (playing && down) W.touch('move', ...at(e)); }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { if (down) { down = false; W.touch('up', ...at(e)); } }); }

measure();
// the opening: name and buggy, then the world, then his wave, then the page. Any scroll or key skips ahead.
const ride = $('#ride'), step = k => ride?.style.setProperty('--k', k), open = () => root.classList.remove('load'), since = performance.now(); step(.2);
for (const e of ['wheel', 'touchmove', 'keydown']) addEventListener(e, open, { once: true, passive: true });
import('./world.js').then(m => m.start($('#world'), { step, onFrame, onSky, tell, landed: open, still, seen: false /* the full opening plays on every visit */, small: phone.matches || matchMedia('(pointer: coarse)').matches }))
  .then(async w => { const left = 1100 - (performance.now() - since); if (root.classList.contains('load') && !still && left > 0) await new Promise(f => setTimeout(f, left)); return w; })
.then(w => { W = w; W.show(shows[0].dataset.src); measure(); w.go(); root.classList.add('on'); clearTimeout(window.late); if (still) open(); setTimeout(open, 14000); setTimeout(() => ride?.remove(), 1300); if (location.hash.length > 1) { const t = document.getElementById(location.hash.slice(1)); if (t) { const j = () => { measure(); go(t, 'now'); }; window.openPaper?.(t.id); j(); document.readyState === 'complete' ? setTimeout(j, 350) : addEventListener('load', () => setTimeout(j, 350)); } } if (location.search.startsWith('?test')) window.__w = w; }).catch(e => { console.warn(e); ride?.remove(); open(); root.classList.add('nogl'); });
