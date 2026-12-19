// paper demos (every number is from the paper), filters and the Demo buttons
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pct = (v, int) => (int && Number.isInteger(v) ? String(v) : v.toFixed(1)) + '%';
  const demos = {
    // AeroVerify-VLM, Table 2 (EVAL); threshold chosen on DEV
    aero: {
      int: true,
      state: { set: 'fs', on: false },
      data: { fm: [71.9, 82.1, 84.3], fs: [75.1, 84.0, 83.4], rm: [58.6, 62.9, 86.3], rs: [58.1, 58.1, 100] },
      render(s) {
        const [all, sel, cov] = this.data[s.set];
        const acc = s.on ? sel : all, ans = s.on ? cov : 100;
        let desc = 'correct, answering every question.';
        if (s.on) desc = cov >= 100 ? 'correct. Here the threshold chosen on DEV answers every question.' : `correct on the ${cov}% of questions it chooses to answer.`;
        return { big: pct(acc, true), desc, bars: { a: acc, b: ans } };
      }
    },
    // SemUAV-VLM, transport replay over 1,152 link conditions
    sem: {
      int: true,
      state: { link: 'r01' },
      data: {
        r01: [100, 6, 'at 0.1 Mb/s'], r025: [100, 43, 'at 0.25 Mb/s'],
        loss: [96, 58, 'at 1 Mb/s with 15% packet loss'], all: [98.4, 64.6, 'across all 1,152 link conditions']
      },
      render(s) {
        const [alert, img, where] = this.data[s.link];
        return { big: pct(alert, true), desc: `of 1 kB alerts arrive before the deadline ${where}. The 39 kB image: ${pct(img, true)}.`, bars: { a: alert, b: img } };
      }
    },
    // VIDA+PANDA, Frontiers in Plant Science, Tables 6 and 7
    vida: {
      state: { on: false },
      render(s) {
        const g = s.on ? 37.6 : 36.6, q = s.on ? 30.4 : 18.3, k = s.on ? 32.2 : 32.6, panel = s.on ? 36.0 : 35.9;
        const desc = s.on
          ? `combined accuracy for Qwen-VL after three rounds of debate, up 12.1 points (p < 0.0001). Panel vote: ${pct(panel)}, unchanged.`
          : `combined accuracy for Qwen-VL, the weakest member, on its own. Panel vote: ${pct(panel)}.`;
        return { big: pct(q), desc, bars: { g, q, k }, tick: panel };
      }
    },
    // CoralAgent-TRACE, held-out set (analysis/E2_headline.md in its repository)
    coral: {
      state: { vs: 'g5', q: 'h' },
      data: { h: { me: 75.9, g5: 63.4, g41: 55.5, grok: 50.6 }, all: { me: 52.0, g5: 50.0, g41: 52.7, grok: 48.3 } },
      render(s) {
        const d = this.data[s.q], n = { g5: 'GPT-5', g41: 'GPT-4.1', grok: 'Grok 4.3' }[s.vs], b = d[s.vs], x = d.me - b;
        const how = Math.abs(x) < 1 ? `level with ${n}.` : `${x.toFixed(1)} points above ${n}.`;
        return { big: pct(d.me), desc: (s.q === 'h' ? 'right on reef health questions, ' : 'right across all 2,400 questions, ') + how, bars: { a: d.me, b }, lab: n };
      }
    }
  };

  document.querySelectorAll('[data-demo]').forEach(box => {
    const demo = demos[box.dataset.demo];
    if (!demo) return;
    const big = box.querySelector('[data-big]'), desc = box.querySelector('[data-desc]');
    const draw = () => {
      const r = demo.render(demo.state);
      Object.entries(r.bars).forEach(([k, v]) => {
        box.querySelector(`[data-bar="${k}"]`)?.style.setProperty('--v', v / 100);
        const t = box.querySelector(`[data-val="${k}"]`); if (t) t.textContent = pct(v, demo.int);
      });
      if (r.lab) box.querySelector('[data-lab]').textContent = r.lab;
      if (r.tick != null) box.querySelectorAll('[data-tick]').forEach(t => t.style.setProperty('--t', r.tick / 100));
      if (reduce || big.textContent === r.big) { big.textContent = r.big; desc.textContent = r.desc; return; }
      big.classList.add('swap');
      clearTimeout(box.t);
      box.t = setTimeout(() => { big.textContent = r.big; desc.textContent = r.desc; big.classList.remove('swap'); }, 170);
    };
    box.querySelectorAll('[data-switch]').forEach(sw => sw.addEventListener('click', () => {
      const k = sw.dataset.switch; demo.state[k] = !demo.state[k];
      sw.setAttribute('aria-checked', String(demo.state[k])); draw();
    }));
    box.querySelectorAll('[data-seg]').forEach(seg => {
      const opts = [...seg.querySelectorAll('[role="radio"]')];
      const pick = b => {
        opts.forEach(o => { const on = o === b; o.setAttribute('aria-checked', String(on)); o.tabIndex = on ? 0 : -1; });
        demo.state[seg.dataset.seg] = b.dataset.v; draw();
      };
      opts.forEach(b => { b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1; b.addEventListener('click', () => pick(b)); });
      seg.addEventListener('keydown', e => {
        const fwd = e.key === 'ArrowRight' || e.key === 'ArrowDown', back = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
        if (!fwd && !back) return;
        e.preventDefault();
        const i = opts.findIndex(b => b.getAttribute('aria-checked') === 'true');
        const n = opts[(i + (fwd ? 1 : opts.length - 1)) % opts.length];
        n.focus(); pick(n);
      });
    });
  });

  
  const $$ = s => [...document.querySelectorAll(s)], tabs = $$('#filter [role=radio]'), rows = $$('.pp'), groups = $$('.pg'), nx = document.getElementById('nextp'), say = { accepted: 'See the accepted papers', review: 'See the papers under review' }; let f = 'published';
  const pick = (b, focus) => { f = b.dataset.f; tabs.forEach(t => { const on = t === b; t.setAttribute('aria-checked', on); t.tabIndex = on ? 0 : -1; });
    rows.forEach(r => r.hidden = !(f === 'all' || r.dataset.s === f || (f === 'first' && r.dataset.first))); groups.forEach(g => { const n = g.querySelectorAll('.pp:not([hidden])').length; g.hidden = !n; g.querySelector('header p').textContent = n + (n === 1 ? ' paper' : ' papers'); });
    const n = { published: 'accepted', accepted: 'review' }[f]; nx.hidden = !n; nx.textContent = say[n] || ''; if (focus) b.focus(); dispatchEvent(new Event('papers')); };
  nx.addEventListener('click', () => { const n = { published: 'accepted', accepted: 'review' }[f]; pick(tabs.find(t => t.dataset.f === n)); document.getElementById('papers').scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' }); tabs.find(t => t.dataset.f === n).focus({ preventScroll: true }); });
  tabs.forEach((b, i) => { b.addEventListener('click', () => pick(b)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); } }); });
  document.querySelectorAll('.pb button').forEach(b => b.addEventListener('click', () => { const d = document.getElementById(b.getAttribute('aria-controls')), open = d.hidden; d.hidden = !open; b.setAttribute('aria-expanded', open); b.textContent = open ? 'Close ' + b.dataset.n : b.dataset.n[0].toUpperCase() + b.dataset.n.slice(1); if (open && !reduce) d.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(0.23,1,0.32,1)' }); }));
  window.openPaper = id => { const r = document.getElementById(id); if (r?.hidden) pick(tabs.find(t => t.dataset.f === r.dataset.s)); };
  pick(tabs[0]);
})();
