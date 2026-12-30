/* Chasseur de pertes : interactions du site. Aucune dépendance, aucun cookie. */
(() => {
  'use strict';
  window.CDP_PRET = 1;   // sans ce signal, la page montre tout sans attendre les animations
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nf = (d = 0) => new Intl.NumberFormat('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const f0 = nf(0), f1 = nf(1), f2 = nf(2);
  const NB = ' '; // espace fine insécable
  const svg = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const pct = (x) => {
    const v = x * 100;
    return (v < 10 && Math.abs(v - Math.round(v)) > 0.05 ? f1.format(v) : f0.format(v)) + NB + '%';
  };
  const setFill = (input) => {
    const p = ((input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty('--p', p + '%');
  };

  /* ------------------------------------------------ navigation */
  const nav = $('#nav'), progress = $('#progress'), burger = $('#burger');
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('solid', y > 24);
    const h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${h > 0 ? Math.min(1, y / h) : 0})`;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  });
  $$('#nav a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }));

  /* section active : lien du menu et rail unifilaire */
  const rail = $('#rail');
  const alias = { goulot: 'probleme', voir: 'preuve', calcul: 'offre' };
  // anciennes adresses : ces sections ont maintenant leur page
  if (/^#(difference|feuille-de-route)$/.test(location.hash) && !$(location.hash)) location.replace('projet/' + location.hash);
  const secs = $$('main > section, footer.site-foot');
  const setActive = (sec) => {
    const id = sec.id;
    const navId = alias[id] || id;
    $$('#nav-links a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + navId));
    $$('#rail a').forEach(a => {
      const on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (rail) { rail.classList.toggle('light', sec.dataset.theme === 'light'); rail.classList.toggle('away', id === 'top'); }
  };
  const secObs = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) setActive(e.target); });
  }, { rootMargin: '-48% 0px -50% 0px' });
  secs.forEach(s => secObs.observe(s));

  /* ------------------------------------------------ apparitions */
  const revealTargets = $$('.rv, .chart, .why, #fiche, #duo');
  const onReveal = new Map();
  const revObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      const fn = onReveal.get(e.target);
      if (fn) fn();
      revObs.unobserve(e.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
  const watch = (el, fn) => { if (fn) onReveal.set(el, fn); revObs.observe(el); };
  revealTargets.forEach(el => watch(el));

  /* ------------------------------------------------ héros : le réseau */
  (() => {
  const net = $('#net'); if (!net) return;
  const BASE = 110, PERIOD = 150, X0 = 140, NH = 20;
  const tips = [];
  let d = `M96 ${BASE} L${X0} ${BASE}`;
  for (let i = 0; i < NH; i++) {
    const x = X0 + i * PERIOD;
    tips.push(x);
    d += ` L${x + 22} ${BASE - 22} L${x + 22} ${BASE - 53} L${x + 53} ${BASE - 53} L${x + 75} ${BASE - 75} L${x + 97} ${BASE - 53} L${x + 128} ${BASE - 53} L${x + 128} ${BASE - 22} L${x + 150} ${BASE}`;
  }
  tips.push(X0 + NH * PERIOD);
  d += ` L3200 ${BASE}`;
  let LARG = 1600;
  const etendre = () => { LARG = Math.max(1600, net.getBoundingClientRect().width / .95); net.setAttribute('viewBox', `0 0 ${LARG} 300`); };
  etendre();
  // poste source (symbole de transformateur : deux cercles)
  const halo = svg('circle', { cx: 65, cy: BASE, r: 34, fill: '#F2A93B', 'fill-opacity': .1 }, net);
  if (!reduce) svg('animate', { attributeName: 'fill-opacity', values: '0.08;0.24;0.08', dur: '3.2s', repeatCount: 'indefinite' }, halo);
  svg('circle', { cx: 54, cy: BASE, r: 17, fill: 'none', stroke: '#F4EDE1', 'stroke-width': 2.5, 'stroke-opacity': .8 }, net);
  svg('circle', { cx: 76, cy: BASE, r: 17, fill: 'none', stroke: '#F2A93B', 'stroke-width': 2.5 }, net);
  const pl = svg('text', { x: 65, y: BASE + 50, 'text-anchor': 'middle', fill: '#AEB7CE', 'font-family': 'JetBrains Mono, monospace', 'font-size': 12, 'letter-spacing': 2 }, net);
  pl.textContent = 'POSTE';
  svg('path', { d, fill: 'none', stroke: '#F2A93B', 'stroke-width': 3, 'stroke-linejoin': 'round' }, net);
  svg('path', { d, fill: 'none', stroke: '#FFE7BF', 'stroke-width': 3.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', class: 'flow' }, net);
  const houses = [];
  tips.slice(1).forEach((x) => {
    const g = svg('g', {}, net);
    const drop = svg('line', { x1: x, y1: BASE, x2: x, y2: BASE + 58, class: 'net-drop' }, g);
    svg('circle', { cx: x, cy: BASE, r: 4.5, fill: '#F2A93B' }, g);
    const h = svg('path', { d: `M${x - 21} ${BASE + 104}L${x - 21} ${BASE + 76}L${x} ${BASE + 58}L${x + 21} ${BASE + 76}L${x + 21} ${BASE + 104}Z`, class: 'net-house' }, g);
    const w = svg('rect', { x: x - 6, y: BASE + 82, width: 12, height: 12, rx: 2, class: 'net-win' }, g);
    houses.push({ x, drop, h, w });
  });
  // viseur et étiquette
  const sight = svg('g', { class: 'sight' }, net);
  const sightRing = svg('g', { class: 'ring' }, sight);
  svg('circle', { cx: 0, cy: 0, r: 36, fill: 'none', stroke: '#D0603A', 'stroke-width': 2.5 }, sightRing);
  [[0, -46, 0, -28], [0, 28, 0, 46], [-46, 0, -28, 0], [28, 0, 46, 0]].forEach(([a, b, c, e]) =>
    svg('line', { x1: a, y1: b, x2: c, y2: e, stroke: '#D0603A', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, sightRing));
  const callout = svg('g', { class: 'callout' }, net);
  const cBox = svg('rect', { x: 0, y: 0, height: 52, rx: 10, fill: '#18233F', stroke: 'rgba(208,96,58,.7)', 'stroke-width': 1.5 }, callout);
  const cT1 = svg('text', { x: 14, y: 20, fill: '#F2A93B', 'font-size': 11.5, 'letter-spacing': 1.6, 'font-weight': 700 }, callout);
  const cT2 = svg('text', { x: 14, y: 40, fill: '#F4EDE1', 'font-size': 14.5, 'font-family': 'Instrument Sans, system-ui, sans-serif', 'font-weight': 600 }, callout);
  const reasons = [
    ['DEUX COMPTEURS, UN LOGEMENT', 'Électricité à zéro, l’eau coule'],
    ['COMPTEUR PRESQUE ARRÊTÉ', '15 kWh par mois contre 195'],
    ['SEUIL DE 100 DH', 'Factures tassées juste sous le seuil'],
    ['À CORRIGER AU BUREAU', 'Relevé estimé trois fois de suite'],
    ['CONTRAT ARRÊTÉ', 'L’eau est toujours facturée'],
  ];
  let ri = 0, hi = -1;
  const visibleUnits = () => {
    const r = net.getBoundingClientRect();
    if (!r.height) return LARG;
    const k = Math.max(r.width / LARG, r.height / 300);
    return r.width / k;
  };
  const target = () => {
    const vw = visibleUnits();
    const cand = houses.map((h, i) => i).filter(i => houses[i].x < vw - 50);
    if (!cand.length) return;
    let n = cand[Math.floor(Math.random() * cand.length)];
    if (n === hi && cand.length > 1) n = cand[(cand.indexOf(n) + 1) % cand.length];
    if (hi >= 0) { const o = houses[hi]; o.h.classList.remove('hit'); o.drop.classList.remove('hit'); o.w.classList.remove('hit'); }
    hi = n;
    const H = houses[n];
    H.h.classList.add('hit'); H.drop.classList.add('hit'); H.w.classList.add('hit');
    sight.setAttribute('transform', `translate(${H.x} ${BASE + 82})`);
    sight.style.transform = `translate(${H.x}px, ${BASE + 82}px)`;
    const [a, b] = reasons[ri++ % reasons.length];
    cT1.textContent = a; cT2.textContent = b;
    const r = net.getBoundingClientRect();
    const k = r.height ? Math.max(r.width / LARG, r.height / 300) : 1;
    const z = Math.max(1, 0.78 / k);
    cT1.setAttribute('font-size', 11.5 * z); cT1.setAttribute('x', 14 * z); cT1.setAttribute('y', 20 * z);
    cT2.setAttribute('font-size', 14.5 * z); cT2.setAttribute('x', 14 * z); cT2.setAttribute('y', 40 * z);
    cBox.setAttribute('height', 52 * z);
    let w = 260;
    try { w = Math.max(cT1.getComputedTextLength(), cT2.getComputedTextLength(), cT1.getBBox().width, cT2.getBBox().width) + 28 * z; } catch (_) { /* rendu différé */ }
    cBox.setAttribute('width', w);
    let cx = H.x + 52;
    if (cx + w > vw - 8) cx = H.x - 52 - w;
    if (cx < 100) cx = Math.max(4, Math.min(H.x + 52, vw - w - 8));
    const cy = BASE - 2;
    callout.setAttribute('transform', `translate(${cx} ${cy})`);
    callout.style.transform = `translate(${cx}px, ${cy}px)`;
    if (!reduce) requestAnimationFrame(() => { sight.classList.add('ready'); callout.classList.add('ready'); });
  };
  // on attend les polices pour mesurer les étiquettes
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => {
    target();
    if (!reduce) setInterval(() => { if (!document.hidden && net.getBoundingClientRect().bottom > 0) target(); }, 3400);
  });
  window.addEventListener('resize', () => { etendre(); if (hi >= 0 && houses[hi].x > visibleUnits() - 50) target(); });
  })();

  /* les deux compteurs d'un même logement : vraies factures de M'diq */
  (() => {
    const box = $('#duo'); if (!box) return;
    const D = window.CDP_DATA.fiche, n = D.e.length, W = 340, H = 92, B = 18, T = 4, pas = W / n, arret = 13;
    const [an0, mo0] = D.debut.split('-').map(Number), barres = [];
    const trace = (cle, max, coul, unite, dit) => {
      const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': dit }, $(`[data-c="${cle}"]`, box)), base = H - B;
      svg('line', { x1: 0, x2: W, y1: base, y2: base, stroke: 'rgba(244,237,225,.28)' }, s);
      D[cle].forEach((v, i) => {
        const m = (mo0 + i - 1) % 12, a = an0 + Math.floor((mo0 + i - 1) / 12), h = v / max * (base - T), y = base - h, x = i * pas + 1.5;
        if (v) {
          const r = svg('rect', { x, width: pas - 3, rx: 1.5, fill: coul, y: reduce ? y : base, height: reduce ? h : 0, style: `transition-delay:${200 + i * 35}ms` }, s);
          svg('title', {}, r).textContent = `${String(m + 1).padStart(2, '0')}/${a} : ${f0.format(v)} ${unite}`;
          barres.push([r, y, h]);
        } else svg('rect', { x, width: pas - 3, y: base - 3, height: 3, rx: 1.5, fill: '#D0603A' }, s);
        if (m === 0) svg('text', { x, y: H - 3 }, s).textContent = 'janv. ' + a;
      });
      const x = arret * pas;
      svg('line', { x1: x, x2: x, y1: 0, y2: base, stroke: '#F4EDE1', 'stroke-dasharray': '3 4', opacity: .6 }, s);
    };
    trace('e', 805, '#F08A63', 'kWh', 'Électricité : jusqu’à 805 kWh par mois à l’été 2023, puis zéro chaque mois à partir de novembre 2023.');
    trace('w', 64, '#9CC7F2', 'm³', 'Eau du même logement : entre 6 et 64 m³ chaque mois, avant et après l’arrêt du compteur d’électricité.');
    watch(box, () => barres.forEach(([r, y, h]) => { r.setAttribute('y', y); r.setAttribute('height', h); r.style.y = y + 'px'; r.style.height = h + 'px'; }));
  })();

  /* compteur de pertes : ≈ 2 Md DH par an */
  (() => {
    const tick = $('#ticker'); if (!tick) return;
    const RATE = 2e9 / (365.25 * 24 * 3600), t0 = performance.now();
    const dire = () => { tick.textContent = f0.format((performance.now() - t0) / 1000 * RATE) + NB + 'DH'; };
    let h = 0;
    new IntersectionObserver((es) => { clearInterval(h); if (es[0].isIntersecting) { dire(); h = setInterval(dire, reduce ? 1000 : 120); } }).observe(tick);
  })();

  /* ------------------------------------------------ 1. problème : 100 kWh */
  (() => {
  const cellsEl = $('#cells'); if (!cellsEl) return;
  const cells = [];
  for (let i = 0; i < 100; i++) {
    const c = document.createElement('span');
    c.className = 'cell';
    c.style.setProperty('--i', i);
    cellsEl.appendChild(c);
    cells.push(c);
  }
  const NETS = {
    elec: { bill: 85.34, goal: 93, unit: '1 case = 1 kWh sur 100 distribués', label: 'kWh' },
    eau: { bill: 68.49, goal: 80, unit: '1 case = 1 m³ sur 100 distribués', label: 'm³' },
  };
  const drawNet = (key) => {
    const n = NETS[key];
    const billed = Math.round(n.bill);
    cells.forEach((c, i) => {
      c.classList.toggle('lost', i >= billed);
      c.classList.toggle('gap', i >= billed && i < n.goal);
    });
    $('#r-bill').textContent = f2.format(n.bill) + NB + '%';
    $('#r-goal').textContent = n.goal + NB + '%';
    $('#r-gap').textContent = f1.format(n.goal - n.bill) + NB + 'pts';
    $('#kwh-unit').textContent = n.unit.replace(' 100', ' 100');
    cellsEl.setAttribute('aria-label', `Sur 100 ${n.label} distribués, ${billed} sont facturés et ${100 - billed} ne le sont jamais. L’objectif du contrat est ${n.goal}.`);
    $$('[data-net]').forEach(b => b.setAttribute('aria-pressed', b.dataset.net === key));
  };
  $$('[data-net]').forEach(b => b.addEventListener('click', () => drawNet(b.dataset.net)));
  drawNet('elec');
  })();

  /* ------------------------------------------------ 2. goulot */
  (() => {
  const dotsEl = $('#dots'); if (!dotsEl) return;
  const dots = [];
  let seed = 20260915;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const order = Array.from({ length: 1000 }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const rank = new Array(1000);
  order.forEach((v, i) => { rank[v] = i; });
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 1000; i++) { const s = document.createElement('span'); s.className = 'dot'; frag.appendChild(s); dots.push(s); }
  dotsEl.appendChild(frag);
  const teams = $('#teams');
  let shown = 0;
  const drawTeams = () => {
    const t = +teams.value;
    const an = t * 8400, n = Math.min(1000, Math.round(an / 1000));   // 700 contrôles par équipe et par mois
    dots.forEach((d, i) => d.classList.toggle('on', rank[i] < n));
    const tl = t + ' équipe' + (t > 1 ? 's' : '');
    $('#teams-out').textContent = tl;
    $('#cov-t').textContent = tl;
    $('#cov').textContent = f1.format(an / 10000) + NB + '%';
    $('#cov-c').textContent = f0.format(an) + ' contrôles';
    $('#dots-n').textContent = f0.format(n) + ' points contrôlés';
    dotsEl.setAttribute('aria-label', `1 000 points représentent 1 million de clients. Avec ${tl}, ${n} points sont contrôlés dans l’année.`);
    setFill(teams);
    shown = n;
  };
  teams.addEventListener('input', drawTeams);
  // les points s'allument une fois la section visible
  dots.forEach(d => d.classList.remove('on'));
  setFill(teams);
  watch(dotsEl, () => setTimeout(drawTeams, reduce ? 0 : 350));
  })();

  /* ------------------------------------------------ 3. fiche client */
  if ($('#fiche')) watch($('#fiche'), () => { $('#score-arc').style.strokeDashoffset = 226.2 * (1 - 0.9); });

  /* ------------------------------------------------ 4. tri des compteurs à zéro : 41 carrés à voir, 28 ensuite, 162 vides */
  if ($('#tri')) $('#tri').innerHTML = [['a', 41], ['b', 28], ['c', 162]].map(([c, n]) => `<i class="${c}"></i>`.repeat(n)).join('');

  /* ------------------------------------------------ fraudes simulées sur de vrais compteurs */
  (() => {
  const D = window.CDP_DATA; if (!D || !$('#gain-chart')) return;
  const DM = D.demo;
  const cumDemo = (which, kk) => {
    if (which === 'h') return kk * D.taux;
    const K = DM.x, a = DM[which];
    if (kk <= 0) return 0;
    let i = 1;
    while (i < K.length - 1 && K[i] < kk) i++;
    return a[i - 1] + (a[i] - a[i - 1]) * (kk - K[i - 1]) / (K[i] - K[i - 1]);
  };
  (() => {
    const box = $('#gain-chart');
    const W = 720, H = 440, L = 56, R = 24, T = 16, B = 52;
    const XMAX = DM.x[DM.x.length - 1], YMAX = 1600;
    const cumAt = cumDemo;
    const X = (k) => L + (k / XMAX) * (W - L - R);
    const Y = (v) => T + (1 - v / YMAX) * (H - T - B);
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, tabindex: 0, role: 'slider', 'aria-label': 'Nombre de contrôles, pour 100 000 clients', 'aria-valuemin': 100, 'aria-valuemax': XMAX, 'aria-valuenow': 5000 });
    const defs = svg('defs', {}, s);
    const hatch = svg('pattern', { id: 'hatch', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    svg('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: '#F2A93B', 'stroke-width': 2, 'stroke-opacity': .35 }, hatch);
    [0, 400, 800, 1200, 1600].forEach(v => {
      svg('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), class: 'ax' }, s);
      const t = svg('text', { x: L - 10, y: Y(v) + 4, 'text-anchor': 'end', class: 'ax-t' }, s);
      t.textContent = f0.format(v);
    });
    [0, 2500, 5000, 7500, 10000].forEach(v => {
      const t = svg('text', { x: X(v), y: H - B + 22, 'text-anchor': 'middle', class: 'ax-t' }, s);
      t.textContent = f0.format(v);
    });
    const xl = svg('text', { x: L, y: H - 6, class: 'ax-t' }, s);
    xl.textContent = 'Contrôles, dans l’ordre de la liste →';
    const yl = svg('text', { x: L + 8, y: T + 14, class: 'ax-t' }, s);
    yl.textContent = 'Fraudes simulées retrouvées';
    const ks = DM.x.slice();
    const line = (w) => ks.map((k, i) => (i ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(cumAt(w, k)).toFixed(1)).join('');
    const area = line('m') + ks.slice().reverse().map(k => 'L' + X(k).toFixed(1) + ' ' + Y(cumAt('r', k)).toFixed(1)).join('') + 'Z';
    svg('path', { d: area, class: 'gain' }, s);
    const lh = svg('path', { d: line('h'), class: 'l-h' }, s);
    const lr = svg('path', { d: line('r'), class: 'l-r draw' }, s);
    const lm = svg('path', { d: line('m'), class: 'l-m draw' }, s);
    [lr, lm].forEach(p => p.style.setProperty('--len', Math.ceil(p.getTotalLength ? p.getTotalLength() : 1200)));
    const lab = (txt, y, cls, fill) => { const t = svg('text', { x: W - R, y, 'text-anchor': 'end', class: 'lbl ' + cls, fill }, s); t.textContent = txt; };
    lab('Chasseur de pertes', Y(cumAt('m', XMAX)) - 14, '', '#F2A93B');
    lab('Plus fortes baisses', Y(cumAt('r', XMAX)) - 12, '', '#F4EDE1');
    lab('Hasard', Y(cumAt('h', XMAX)) + 22, '', '#AEB7CE');
    const cur = svg('line', { y1: T + 6, y2: H - B, class: 'cur' }, s);
    const pm = svg('circle', { r: 7, class: 'pt-m' }, s);
    const pr = svg('circle', { r: 5.5, class: 'pt-r' }, s);
    const ph = svg('circle', { r: 5, class: 'pt-h' }, s);
    box.appendChild(s);
    let kNow = 5000;
    const set = (k) => {
      k = Math.max(100, Math.min(XMAX, Math.round(k / 50) * 50));
      kNow = k;
      const m = cumAt('m', k), r = cumAt('r', k), h = cumAt('h', k);
      cur.setAttribute('x1', X(k)); cur.setAttribute('x2', X(k));
      pm.setAttribute('cx', X(k)); pm.setAttribute('cy', Y(m));
      pr.setAttribute('cx', X(k)); pr.setAttribute('cy', Y(r));
      ph.setAttribute('cx', X(k)); ph.setAttribute('cy', Y(h));
      $('#ro-k').textContent = `Pour ${f0.format(k)} contrôles · ${pct(k / D.N)} des clients`;
      $('#ro-m').textContent = f0.format(Math.round(m));
      $('#ro-r').textContent = f0.format(Math.round(r));
      $('#ro-h').textContent = f0.format(Math.round(h));
      s.setAttribute('aria-valuenow', k);
      s.setAttribute('aria-valuetext', `${f0.format(k)} contrôles : ${Math.round(m)} fraudes simulées avec l’outil, ${Math.round(r)} en suivant les plus fortes baisses, ${Math.round(h)} au hasard`);
    };
    const fromEvent = (e) => {
      const r = s.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * W;
      return ((x - L) / (W - L - R)) * XMAX;
    };
    s.addEventListener('pointermove', (e) => set(fromEvent(e)));
    s.addEventListener('pointerdown', (e) => set(fromEvent(e)));
    s.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 1000 : 250;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { set(kNow + step); e.preventDefault(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { set(kNow - step); e.preventDefault(); }
      if (e.key === 'Home') { set(100); e.preventDefault(); }
      if (e.key === 'End') { set(XMAX); e.preventDefault(); }
    });
    set(5000);
  })();
  })();

  /* ------------------------------------------------ 5. calcul pour un réseau */
  (() => {
    const sc = $('#s-clients'); if (!sc) return;
    const sk = $('#s-ctrl'), sf = $('#s-conf'), st = $('#s-taux'), sp = $('#s-prej'), R = window.CDP_MAROC;
    const clientsOf = (v) => Math.round((100000 * Math.pow(15, v / 100)) / 10000) * 10000;
    const mdh = (x) => {
      const v = x / 1e6;
      if (Math.abs(v) >= 100) return f0.format(v);
      if (Math.abs(v) >= 1) return f1.format(v);
      return f2.format(v);
    };
    const ctrlOf = (v) => { const x = 2000 * Math.pow(200, v / 100), p = x < 10000 ? 100 : x < 100000 ? 1000 : 10000; return Math.round(x / p) * p; };
    const lire = (xs, ys, x) => { let i = 1; while (i < xs.length - 1 && xs[i] < x) i++; return ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]); };
    // courbe pour une part de fraudeurs située entre deux niveaux simulés
    const courbe = (w, t) => { const N = R.niveaux; let i = 1; while (i < N.length - 1 && N[i].t < t) i++; const a = N[i - 1], b = N[i], p = Math.log(t / a.t) / Math.log(b.t / a.t); return a[w].map((v, j) => v + (b[w][j] - v) * p); };
    // les moyennes n'ont pas une précision au client près : arrondi à la dizaine, ou à la centaine pour les grands nombres
    const rond = (x) => { const p = x < 100 ? 1 : x < 10000 ? 10 : 100; return Math.round(x / p) * p; };
    const run = () => {
      const clients = clientsOf(+sc.value), conf = +sf.value / 100, taux = +st.value / 100, prej = +sp.value;
      const ctrl = Math.min(clients, ctrlOf(+sk.value)), q = ctrl / clients, F = clients * taux;
      const pm = lire(R.q, courbe('m', taux), q), pr = lire(R.q, courbe('r', taux), q), avance = Math.max(0, F * (pm - pr));
      const fm = rond(F * pm), fr = rond(F * pr), fh = rond(F * q), plus = rond(avance * conf);
      const det = plus * prej, half = det / 2, abo = clients * 5, net = half - abo;   // 5 DH par compte suivi et par an
      const besoin = Math.ceil(abo / (prej / 2)), seuil = avance ? besoin / avance : Infinity;
      $('#o-clients').textContent = f0.format(clients);
      $('#o-ctrl').textContent = f0.format(ctrl);
      $('#o-conf').textContent = $('#v-part').textContent = f0.format(conf * 100) + NB + '%';
      $('#o-taux').textContent = f1.format(taux * 100) + NB + '%';
      $('#o-prej').textContent = f0.format(prej) + NB + 'DH';
      $('#sim-cov').innerHTML = `<b>${f0.format(ctrl)} contrôles par an</b>, soit ${pct(q)} des clients`;
      $('#v-m').textContent = f0.format(fm);
      $('#v-r').textContent = f0.format(fr);
      $('#v-h').textContent = f0.format(fh);
      $('#b-m').style.width = '100%';
      $('#b-r').style.width = (fr / fm * 100) + '%';
      $('#b-h').style.width = (fh / fm * 100) + '%';
      $('#v-plus').textContent = plus ? '+' + f0.format(plus) : '≈ 0';
      $('#v-evite').innerHTML = seuil <= 1 ? `L’abonnement est remboursé à partir de <b>${f0.format(besoin)} fraudes de plus</b>, soit <b>${f0.format(Math.ceil(seuil * 100))}${NB}%</b> de l’avance simulée.` : `Avec ces réglages, l’abonnement n’est pas remboursé, même si toute l’avance se confirme.`;
      $('#w-det').textContent = mdh(det) + NB + 'MDH';
      $('#w-half').textContent = '−' + mdh(half);
      $('#w-com').textContent = '−' + mdh(abo);
      $('#w-net').textContent = (net < 0 ? '−' : '') + mdh(Math.abs(net)) + NB + 'MDH';
      $('#w-net-k').textContent = net < 0 ? 'abonnement pas remboursé à ce niveau' : 'gardés par la SRM, environ';
      [sc, sk, sf, st, sp].forEach(setFill);
    };
    [sc, sk, sf, st, sp].forEach(i => i.addEventListener('input', run));
    run();
  })();

  /* ------------------------------------------------ 6. seuil de 100 DH */
  (() => {
    const sb = $('#s-bill'); if (!sb) return;
    const run = () => {
      const v = +sb.value;
      const free = v <= 100;
      $('#o-bill').textContent = v + NB + 'DH';
      $('#v-foyer').textContent = (free ? 0 : v) + NB + 'DH';
      $('#v-etat').textContent = (free ? v : 0) + NB + 'DH';
      $('#b-etat').classList.toggle('hot', free);
      let msg;
      if (free) msg = `<b>Le foyer ne paie plus rien.</b> L’État règle ${v} DH à sa place. Si les kWh manquants viennent d’un compteur trafiqué, c’est l’État qui paie la fraude.`;
      else if (v <= 112) msg = `<b>La zone de tentation.</b> Il suffirait de faire disparaître ${v - 100} DH de consommation pour ne plus rien payer du tout. Notre moteur surveille les factures qui se tassent juste sous un seuil.`;
      else msg = 'Au-dessus du seuil, le foyer paie toute sa facture. Glissez vers 100 DH pour voir ce qui se passe.';
      $('#seuil-msg').innerHTML = msg;
    };
    sb.addEventListener('input', run);
    run();
  })();

  /* ------------------------------------------------ 7. carte de positionnement */
  (() => {
    const box = $('#quad'); if (!box) return;
    const W = 560, H = 470, cx = 262, cy = 250;
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Carte de positionnement : Chasseur de pertes est seul sur le quadrant des pertes commerciales détectées à partir des factures seules, sans compteur ni matériel.' });
    svg('rect', { x: cx + 10, y: 30, width: W - cx - 14, height: cy - 42, rx: 18, fill: 'rgba(242,169,59,.06)', stroke: 'rgba(242,169,59,.4)', 'stroke-dasharray': '4 6' }, s);
    svg('line', { x1: 4, x2: W - 4, y1: cy, y2: cy, class: 'q-ax' }, s);
    svg('line', { x1: cx, x2: cx, y1: 22, y2: H - 24, class: 'q-ax' }, s);
    const t = (x, y, txt, cls, anchor = 'start') => { const e = svg('text', { x, y, class: cls, 'text-anchor': anchor }, s); e.textContent = txt; return e; };
    t(cx, 12, 'PERTES COMMERCIALES ↑', 'q-t', 'middle');
    t(cx, H - 4, 'PERTES PHYSIQUES ↓', 'q-t', 'middle');
    t(4, cy - 12, '← COMPTEURS OU MATÉRIEL', 'q-t');
    t(W - 4, cy + 24, 'FACTURES SEULES →', 'q-t', 'end');
    const big = window.innerWidth <= 600, LH = big ? 21 : 18, SH = big ? 18 : 16;
    const item = (x, y, lines, subs) => {
      svg('circle', { cx: x, cy: y - 5, r: 7, class: 'q-dot' }, s);
      lines.forEach((l, i) => t(x + 16, y + i * LH, l, 'q-it'));
      subs.forEach((l, i) => t(x + 16, y + lines.length * LH + 2 + i * SH, l, 'q-sub'));
    };
    item(14, 62, ['Logiciels de protection', 'des revenus'], ['Pensés pour les', 'compteurs intelligents']);
    item(14, 168, ['Boîtiers posés', 'sur le réseau'], ['Du matériel à installer']);
    item(14, 330, ['Détection des fuites'], ['Grandes conduites d’eau']);
    const ux = cx + (W - cx) / 2 + 2, uy = 112;
    const hal = svg('circle', { cx: ux, cy: uy, r: 40, class: 'q-halo' }, s);
    if (!reduce) svg('animate', { attributeName: 'r', values: '30;46;30', dur: '3s', repeatCount: 'indefinite' }, hal);
    svg('use', { href: '#mark', x: ux - 18, y: uy - 18, width: 36, height: 36 }, s);
    const u1 = t(ux, uy + 68, 'Chasseur de pertes', 'q-it', 'middle');
    u1.setAttribute('fill', '#F2A93B'); u1.style.fontSize = (big ? 23 : 21) + 'px'; u1.style.fontWeight = 800; u1.style.fontFamily = 'Bricolage Grotesque, sans-serif';
    t(ux, uy + 92, 'Les factures actuelles,', 'q-sub', 'middle');
    t(ux, uy + 92 + SH, 'les pertes commerciales', 'q-sub', 'middle');
    box.appendChild(s);
  })();

  /* ------------------------------------------------ 8. carte du Maroc */
  (() => {
    const M = window.CDP_MAP; if (!M || !$('#map')) return;
    const box = $('#map'), tip = $('#map-tip');
    const s = svg('svg', { viewBox: `0 0 ${M.W} ${M.H}`, role: 'img', 'aria-label': 'Carte des 12 régions du Maroc, chacune desservie par une SRM. Les premières régions visées sont en safran.' });
    const first = { 'MA-04': 1, 'MA-07': 2, 'MA-09': 3 };
    const second = { 'MA-06': true };
    M.regions.forEach(r => {
      const p = svg('path', { d: r.d, class: first[r.id] ? 't1' : (second[r.id] ? 't2' : '') }, s);
      const name = r.name + (first[r.id] ? ' · visée en premier' : second[r.id] ? ' · en parallèle' : '');
      const show = (e) => {
        const b = box.getBoundingClientRect();
        tip.textContent = name;
        tip.style.left = (e.clientX - b.left) + 'px';
        tip.style.top = (e.clientY - b.top) + 'px';
        tip.classList.add('on');
      };
      p.addEventListener('pointermove', show);
      p.addEventListener('pointerleave', () => tip.classList.remove('on'));
    });
    M.regions.forEach(r => {
      if (!first[r.id]) return;
      svg('circle', { cx: r.c[0], cy: r.c[1], r: 11, class: 'mpin' }, s);
      const t = svg('text', { x: r.c[0], y: r.c[1] + 4.5, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: '#F2A93B', 'font-family': 'JetBrains Mono, monospace' }, s);
      t.textContent = first[r.id];
    });
    box.insertBefore(s, tip);
    const cap = document.createElement('p');
    cap.className = 'mono muted';
    cap.style.marginTop = '14px';
    cap.textContent = '12 régions · 12 SRM · © OpenStreetMap';
    box.appendChild(cap);
  })();

  /* ------------------------------------------------ contact */
  $$('.pcard[data-u]').forEach(a => {
    const addr = a.dataset.u + '@' + a.dataset.d;
    a.href = 'mailto:' + addr + '?subject=' + encodeURIComponent('Chasseur de pertes');
    const em = $('.em', a); if (em) em.textContent = addr;
    a.setAttribute('aria-label', 'Écrire à ' + $('b', a).textContent + ', ' + addr);
  });

  /* le message s'écrit selon les choix ; il part de la messagerie du visiteur, le site n'envoie rien */
  (() => {
    const fo = $('#ecrire'); if (!fo) return;
    const qui = $('#q-qui'), txt = $('#q-txt'), etat = $('#q-etat'), adr = $$('.pcard[data-u]').map(a => a.dataset.u + '@' + a.dataset.d);
    let auto = '';
    const estSrm = () => /^SRM/.test(qui.value);
    const objet = () => 'Chasseur de pertes : ' + (estSrm() ? 'demande de la ' + qui.value : 'prise de contact');
    const ecrire = () => {
      if (auto && txt.value !== auto) return;   // le visiteur a écrit : on ne touche plus à son texte
      const srm = estSrm(), v = $$('input[name=v]:checked', fo).map(i => srm ? i.value : i.value.replace('nos factures', 'des factures').replace('notre ville', 'une ville'));
      const liste = v.length > 1 ? v.slice(0, -1).join(', ') + ' et ' + v[v.length - 1] : v[0];
      const intro = srm ? `Je travaille à la ${qui.value}.` : qui.value === 'autre' ? 'Je découvre votre site.' : `Je représente ${qui.value}.`;
      auto = `Bonjour,\n\n${intro}\n${liste ? `Nous aimerions ${liste}.\n` : ''}\nPouvez-vous nous proposer un premier échange ?\n\nNom et fonction :\nTéléphone :\n\nCordialement,`;
      txt.value = auto;
    };
    fo.addEventListener('change', (e) => { if (e.target !== txt) ecrire(); });
    $$('[data-voir="satellite"]').forEach(a => a.addEventListener('click', () => { const c = $$('input[name=v]', fo).find(i => /satellite/.test(i.value)); if (c && !c.checked) { c.checked = true; ecrire(); } }));
    ecrire();
    fo.addEventListener('submit', (e) => {
      e.preventDefault();
      location.href = `mailto:${adr.join(',')}?subject=${encodeURIComponent(objet())}&body=${encodeURIComponent(txt.value.replace(/\n/g, '\r\n'))}`;
      etat.textContent = `Rien ne s’ouvre ? Copiez le message et envoyez-le à ${adr[0]}.`;
    });
    $('#q-copier').addEventListener('click', () => {
      const ok = () => { etat.textContent = `Message copié. Envoyez-le à ${adr.join(' et ')}.`; };
      const sinon = () => { txt.select(); etat.textContent = 'Le texte est sélectionné : copiez-le avec Ctrl + C.'; };
      if (navigator.clipboard) navigator.clipboard.writeText(txt.value).then(ok, sinon); else sinon();
    });
  })();

  /* ------------------------------------------------ pied de page */
  (() => {
    const p = $('#foot-path'); if (!p) return;
    let d = 'M0 52';
    for (let x = 0; x < 1600; x += 80) d += ` L${x + 12} 40 L${x + 12} 24 L${x + 28} 24 L${x + 40} 12 L${x + 52} 24 L${x + 68} 24 L${x + 68} 40 L${x + 80} 52`;
    p.setAttribute('d', d);
  })();
  const openSrc = (e) => { const det = $('#sources'); if (det) det.open = true; };
  $$('a[href="#sources"]').forEach(a => a.addEventListener('click', openSrc));
  if (location.hash === '#sources') openSrc();
})();
