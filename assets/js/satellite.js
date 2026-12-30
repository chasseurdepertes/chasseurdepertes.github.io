/* Chasseur de pertes : option satellite. Une ville par SRM, 2017 / 2026, sol construit année par année, croisement avec les points de livraison, tournées de visite.
   Aucune dépendance, aucun appel extérieur. À charger après satellite/villes.js. Sans la section #satellite, le fichier ne fait rien.
   Chaque ville a son fichier, chargé quand on la choisit : assets/js/satellite/<ville>.js, avec le sol construit par carré de 250 m et par année, en centaines de m².
   Chez une SRM, en local seulement, la ville peut porter « batiments », [[lon, lat, m2, 1 si à vérifier, année], …], à la place de « carres ». À ne jamais publier. */
(() => {
  'use strict';
  const racine = document.getElementById('satellite'), VILLES = window.CDP_VILLES;
  if (!racine || !VILLES) return;
  const $ = (s) => racine.querySelector(s);
  const $$ = (s) => Array.from(racine.querySelectorAll(s));
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nb = (x) => Math.round(x).toLocaleString('fr-FR');
  const ha = (x) => x.toLocaleString('fr-FR', { maximumFractionDigits: x < 10 ? 1 : 0, minimumFractionDigits: x < 10 ? 1 : 0 }) + '\u00a0ha';
  const SAFRAN = '#F2A93B', NUIT = '#0F1830', CHAUX = '#F4EDE1', NB = '\u202f';
  const TEINTES = [SAFRAN, '#7FD1FF', '#FF8A66', '#B7E07A', '#E3A6FF', '#FFE27A', '#6FE3C4', '#FFB3CF'];
  const AN0 = 2018, AN1 = 2026;

  /* ------------------------------------------------ données de la ville choisie */
  let V = VILLES.find(v => v.defaut) || VILLES[0], fictif = true, precis = false, NOM_AGENCE = '', FICTIF = '';
  let E, KX = 1, SUD, NORD, OUEST, EST, CARRES = [], BAT = [], AVOIR = [], CENT = [], AGENCE = null, LIEUX = [null, null];
  let filtre = [AN0, AN1];   // années montrées à l'étape 1
  const hasard = (g) => () => (g = g * 16807 % 2147483647) / 2147483647;
  const melanger = (t, r) => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const plan = (p) => [p[0] * KX * 111.32, p[1] * 110.9]; // en kilomètres
  // exemple fictif : autant de points que de bâtiments, posés au hasard dans le carré ou un carré voisin ; un sur dix est « à vérifier »
  const inventer = () => {
    const r = hasard(7936), t = [], [a, b] = V.pas;
    CARRES.forEach(c => { for (let i = 0; i < c.total; i++) {
      let lo, la, essai = 0;
      do { lo = c.lon + (3 * r() - 1) * a; la = c.lat + (3 * r() - 1) * b; } while ((lo < OUEST || lo > EST || la < SUD || la > NORD) && ++essai < 30);
      t.push([lo, la, 0, 0]);
    } });
    const voir = Math.round(t.length / 10);
    melanger(t, r).forEach((p, i) => { p[3] = i < voir ? 1 : 0; });
    return t;
  };
  const installer = (v, D) => {
    V = v; E = v.emprise; KX = Math.cos((E.sud + E.nord) / 2 * Math.PI / 180);
    const mx = (E.est - E.ouest) * .012, my = (E.nord - E.sud) * .012;   // sans les bords des images
    SUD = E.sud + my; NORD = E.nord - my; OUEST = E.ouest + mx; EST = E.est - mx;
    precis = !!D.batiments; fictif = !precis || !!D.fictif; NOM_AGENCE = fictif ? 'Agence (exemple)' : 'Agence'; FICTIF = fictif ? ' (fictif)' : '';
    CARRES = [];
    if (!precis) for (let k = 0; k < D.carres.length; k += 4) {
      const n = Array(AN1 - AN0 + 1).fill(0); let t = 0;
      D.carres[k + 2].split(' ').forEach(x => { const [a, q] = x.split(':'); n[+a] = +q; t += +q; });
      CARRES.push({ lon: E.ouest + D.carres[k] * v.pas[0], lat: E.sud + D.carres[k + 1] * v.pas[1], par: n, total: D.carres[k + 3], n: t });   // n : centaines de m² construites ; total : bâtiments connus
    }
    BAT = (D.batiments || inventer()).map(b => ({ lon: b[0], lat: b[1], m2: b[2], voir: !!b[3], an: b[4], p: plan(b) }));
    AVOIR = BAT.filter(b => b.voir); CENT = melanger(BAT.slice(), hasard(2027)).slice(0, 100);
    const a = D.agence || v.agence; AGENCE = { lon: a[0], lat: a[1], p: plan(a) };
    LIEUX = [{ c: v.lieu, h: v.lieu[2] || .024 }, null];
    filtrer(AN0, AN1);
  };
  const filtrer = (a, b) => { filtre = [a, b]; CARRES.forEach(c => { c.n = c.par.slice(a - AN0, b - AN0 + 1).reduce((x, y) => x + y, 0); }); };

  /* ------------------------------------------------ carte */
  const box = $('#sat-carte'), cv = $('#sat-canvas'), ctx = cv.getContext('2d'), bulle = $('#sat-bulle'), poignee = $('#sat-volet'), etat = $('#sat-etat');
  let im = {};
  let mode = 'avant', volet = .5, W = 0, H = 0, vue = { c: [0, 0], k: 0 }, tours = [], survol = -1, anim = 0, image = 0;
  const kMin = () => Math.max(H / (NORD - SUD), W / ((EST - OUEST) * KX));
  const kMax = () => H / (mode === 'avant' || precis ? .012 : .06); // les positions inventées ne se regardent pas de près
  const cadrer = (v) => {
    v.k = Math.max(kMin(), Math.min(kMax(), v.k));
    const dy = H / 2 / v.k, dx = W / 2 / v.k / KX;
    v.c = [Math.min(EST - dx, Math.max(OUEST + dx, v.c[0])), Math.min(NORD - dy, Math.max(SUD + dy, v.c[1]))];
    return v;
  };
  const px = (lo, la) => [W / 2 + (lo - vue.c[0]) * KX * vue.k, H / 2 - (la - vue.c[1]) * vue.k];
  const geo = (x, y) => [vue.c[0] + (x - W / 2) / vue.k / KX, vue.c[1] - (y - H / 2) / vue.k];
  const fond = (a) => { if (!im[a]) return; const [x, y] = px(E.ouest, E.nord), [u, v] = px(E.est, E.sud); ctx.drawImage(im[a], x, y, u - x, v - y); };
  const rond = (x, y, r, c, bord) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = c; ctx.fill(); if (bord) { ctx.lineWidth = 1.2; ctx.strokeStyle = bord; ctx.stroke(); } };
  const ecrire = (t, x, y) => { ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = NUIT; ctx.strokeText(t, x, y); ctx.fillStyle = CHAUX; ctx.fillText(t, x, y); };
  const visible = (p, m = 9) => p[0] > -m && p[0] < W + m && p[1] > -m && p[1] < H + m;
  const points = (liste, r, c, bord) => liste.forEach(b => { const p = px(b.lon, b.lat); if (visible(p)) rond(p[0], p[1], r, c, bord); });

  const carres = () => {
    const w = V.pas[0] * KX * vue.k, h = V.pas[1] * vue.k, pres = w > 26;
    const force = (n) => (n >= 200 ? 2 : n >= 50 ? 1 : 0), voile = pres ? [.05, .14, .28] : [.45, .72, 1];
    ctx.font = '700 13px "Instrument Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    CARRES.forEach(c => {
      if (!c.n) return;
      const [x, b] = px(c.lon, c.lat), y = b - h;
      if (x > W || x + w < 0 || y > H || b < 0) return;
      ctx.fillStyle = SAFRAN; ctx.globalAlpha = voile[force(c.n)]; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1;
      if (!pres) return;
      ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(15,24,48,.55)'; ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
      ctx.lineWidth = 1.6; ctx.strokeStyle = SAFRAN; ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
      if (w < 58 || c.n < 100) return; // une étiquette seulement à partir d’un hectare : l’image doit rester lisible
      const mot = ha(c.n / 100), l = ctx.measureText(mot).width / 2 + 6, mx = x + w / 2, my = y + h / 2;
      if (mx + l > W - 78 && (my < 60 || my > H - 124)) return; // sous l’étiquette 2025 ou les boutons
      ctx.fillStyle = 'rgba(15,24,48,.88)'; ctx.fillRect(mx - l, my - 10, 2 * l, 20);
      ctx.fillStyle = CHAUX; ctx.fillText(mot, mx, my + 1);
    });
    ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic';
  };
  const assombrir = (a) => { ctx.fillStyle = `rgba(15,24,48,${a})`; ctx.fillRect(0, 0, W, H); };
  const dessiner = () => {
    image = 0;
    if (!W || !E) return;
    const dpr = Math.min(2, devicePixelRatio || 1), zoom = Math.sqrt(vue.k / kMin());
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.imageSmoothingQuality = 'high';
    fond(2026);
    if (mode === 'avant') {
      const montrer = $('#sat-montrer').checked, voile = montrer && !precis && V.pas[0] * KX * vue.k <= 26 ? .42 : 0; // de loin, les carrés ressortent mieux sur une image sombre
      if (voile) assombrir(voile);
      if (montrer) { if (precis) points(BAT, 1.4 + zoom, SAFRAN, NUIT); else carres(); }
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W * volet, H); ctx.clip(); ctx.fillStyle = '#0B1226'; ctx.fillRect(0, 0, W, H); fond(2017); if (voile) assombrir(voile); ctx.restore();
    } else {
      assombrir(.55);
      if (mode === 'croise') {
        points(BAT.filter(b => !b.voir), 1.2 + zoom, 'rgba(174,183,206,.75)');
        points(AVOIR, 2.6 + 1.4 * zoom, SAFRAN, NUIT);
      } else {
        tours.forEach((t, i) => {
          const c = TEINTES[i % TEINTES.length]; ctx.globalAlpha = survol < 0 || survol === i ? .9 : .18;
          ctx.beginPath(); [AGENCE, ...t.o, AGENCE].forEach((q, k) => { const p = px(q.lon, q.lat); if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
          ctx.lineJoin = 'round'; ctx.lineWidth = survol === i ? 3.2 : 2; ctx.strokeStyle = c; ctx.stroke();
          points(t.o, 3.6, c, NUIT);
        });
        ctx.globalAlpha = 1;
        const [x, y] = px(AGENCE.lon, AGENCE.lat); rond(x, y, 10, NUIT, SAFRAN); rond(x, y, 4.5, SAFRAN);
        ctx.font = '700 14px "Instrument Sans", sans-serif'; ecrire(NOM_AGENCE, x + 15, y + 5);
      }
    }
    $('#sat-plus').setAttribute('aria-disabled', vue.k >= kMax() * .999); $('#sat-moins').setAttribute('aria-disabled', vue.k <= kMin() * 1.001);
  };
  const peindre = () => { if (!image) image = requestAnimationFrame(dessiner); };

  const aller = (but) => {
    cancelAnimationFrame(anim); bulle.hidden = true; survol = -1; cadrer(but);
    if (reduit || !W) { vue = but; peindre(); return; }
    const de = { c: vue.c.slice(), k: vue.k }, t0 = performance.now();
    const pas = (t) => {
      const u = Math.max(0, Math.min(1, (t - t0) / 700)), e = 1 - (1 - u) ** 3;
      vue = { c: [0, 1].map(i => de.c[i] + (but.c[i] - de.c[i]) * e), k: de.k * (but.k / de.k) ** e };
      dessiner(); if (u < 1) anim = requestAnimationFrame(pas);
    };
    anim = requestAnimationFrame(pas);
  };
  const cadre = (l) => { const k = Math.min(H, W / 1.15) / l.h; return { c: [l.c[0] - .23 * W / k / KX, l.c[1]], k }; };   // l’endroit choisi tombe dans la moitié droite, celle de 2026
  const lieu = (z) => aller(LIEUX[z] ? cadre(LIEUX[z]) : { c: [(OUEST + EST) / 2, (SUD + NORD) / 2], k: 0 });
  const zoomer = (f, x = W / 2, y = H / 2) => { // le point sous le curseur ne bouge pas
    const g = geo(x, y), k = Math.max(kMin(), Math.min(kMax(), vue.k * f));
    aller({ c: [g[0] - (x - W / 2) / k / KX, g[1] + (y - H / 2) / k], k });
  };
  const taille = () => {
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h || (w === W && h === H)) return;
    const premier = !W, r = H ? h / H : 1, dpr = Math.min(2, devicePixelRatio || 1);
    W = w; H = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    if (!E) { W = 0; return; }
    vue = cadrer(premier ? cadre(LIEUX[0]) : { c: vue.c, k: vue.k * r });
    dessiner();
  };

  /* ------------------------------------------------ séparation 2017 / 2025 */
  const ETIQ = [$('.c-an.g'), $('.c-an.d')];
  const placer = (v) => {
    volet = Math.max(.04, Math.min(.96, v)); const p = Math.round(volet * 100);
    ETIQ[0].style.opacity = volet < .2 ? 0 : 1; ETIQ[1].style.opacity = volet > .8 ? 0 : 1;
    poignee.style.left = volet * 100 + '%'; poignee.setAttribute('aria-valuenow', p); poignee.setAttribute('aria-valuetext', `${p}${NB}% de la carte à l’été 2017`);
    peindre();
  };
  let tire = false, geste = 0;
  poignee.addEventListener('pointerdown', (e) => { cancelAnimationFrame(geste); tire = true; poignee.setPointerCapture(e.pointerId); });
  poignee.addEventListener('pointermove', (e) => { if (tire) { const r = box.getBoundingClientRect(); placer((e.clientX - r.left) / r.width); } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => poignee.addEventListener(t, () => { tire = false; }));
  poignee.addEventListener('keydown', (e) => {
    const v = { ArrowLeft: volet - .04, ArrowDown: volet - .04, ArrowRight: volet + .04, ArrowUp: volet + .04, PageDown: volet - .2, PageUp: volet + .2, Home: 0, End: 1 }[e.key];
    if (v === undefined) return;
    cancelAnimationFrame(geste); placer(v); e.preventDefault();
  });
  const montrerGeste = () => { // un aller-retour, une seule fois, pour montrer que la poignée bouge
    if (reduit) return;
    const t0 = performance.now();
    const pas = (t) => { const u = Math.max(0, Math.min(1, (t - t0) / 1900)); placer(.5 - .22 * Math.sin(u * Math.PI * 2) * (1 - u * .35)); if (u < 1) geste = requestAnimationFrame(pas); else placer(.5); };
    geste = requestAnimationFrame(pas);
  };

  const dates = (par) => { const a = par.findIndex(x => x), b = par.length - 1 - par.slice().reverse().findIndex(x => x); return a === b ? ` en ${AN0 + a}` : ` entre ${AN0 + a} et ${AN0 + b}`; };

  /* ------------------------------------------------ déplacer la carte, survoler */
  let prise = null;
  cv.addEventListener('pointerdown', (e) => { cancelAnimationFrame(anim); prise = { x: e.clientX, y: e.clientY, c: vue.c.slice() }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => {
    if (prise) { bulle.hidden = true; vue = cadrer({ c: [prise.c[0] - (e.clientX - prise.x) / vue.k / KX, prise.c[1] + (e.clientY - prise.y) / vue.k], k: vue.k }); peindre(); return; }
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let texte = '', ou = null, tour = -1;
    if (mode === 'avant' && !precis) {
      const g = geo(x, y), c = x > W * volet && $('#sat-montrer').checked && CARRES.find(q => q.n && g[0] >= q.lon && g[0] < q.lon + V.pas[0] && g[1] >= q.lat && g[1] < q.lat + V.pas[1]);
      if (c) { const p = px(c.lon + V.pas[0] / 2, c.lat + V.pas[1]); texte = `${ha(c.n / 100)} construits` + (filtre[0] === filtre[1] ? ` en ${filtre[0]}` : dates(c.par)); ou = p; }
    } else {
      let d = 14, b = null;
      const chercher = (liste, i) => liste.forEach(q => { const p = px(q.lon, q.lat), z = Math.hypot(p[0] - x, p[1] - y); if (z < d) { d = z; b = q; ou = p; tour = i; } });
      if (mode === 'tour') tours.forEach((t, i) => chercher(t.o, i)); else if (mode === 'croise' || (x > W * volet && $('#sat-montrer').checked)) chercher(BAT, -1);
      if (b && mode === 'tour') { const eq = +$('#sat-eq').value, t = tours[tour]; texte = `Jour ${Math.floor(tour / eq) + 1}, équipe ${tour % eq + 1} · ${t.o.length} visites, ${nb(t.km)} km`; }
      else if (b) texte = [b.m2 ? `${nb(b.m2)} m² au sol` : '', b.an ? `apparu en ${b.an}` : '', mode === 'croise' ? (b.voir ? 'À vérifier' : 'Un point à proximité') + FICTIF : ''].filter(Boolean).join(' · ');
    }
    if (tour !== survol) { survol = tour; peindre(); }
    bulle.hidden = !texte;
    if (texte) { bulle.textContent = texte; const m = bulle.offsetWidth / 2 + 8; bulle.style.left = Math.max(m, Math.min(W - m, ou[0])) + 'px'; bulle.style.top = Math.max(52, ou[1]) + 'px'; }
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => cv.addEventListener(t, () => { prise = null; }));
  cv.addEventListener('pointerleave', () => { bulle.hidden = true; if (survol >= 0) { survol = -1; peindre(); } });
  cv.addEventListener('dblclick', (e) => { const r = cv.getBoundingClientRect(); zoomer(1.7, e.clientX - r.left, e.clientY - r.top); });
  cv.addEventListener('keydown', (e) => {
    const p = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (p) { aller({ c: [vue.c[0] + p[0] * W / 5 / vue.k / KX, vue.c[1] + p[1] * H / 5 / vue.k], k: vue.k }); e.preventDefault(); }
    if (e.key === '+') zoomer(1.7); if (e.key === '-') zoomer(1 / 1.7);
  });
  $('#sat-plus').addEventListener('click', () => zoomer(1.7)); $('#sat-moins').addEventListener('click', () => zoomer(1 / 1.7));

  /* ------------------------------------------------ tournées : une journée par secteur autour de l'agence */
  const km = (a, b) => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]);
  const route = (o) => { let d = 0, c = AGENCE; o.forEach(q => { d += km(c, q); c = q; }); return d + km(c, AGENCE); };
  const ordonner = (liste) => { // de proche en proche, puis on défait les croisements (2-opt)
    const reste = liste.slice(), o = [AGENCE];
    while (reste.length) { let k = 0, d = Infinity; reste.forEach((q, i) => { const x = km(o[o.length - 1], q); if (x < d) { d = x; k = i; } }); o.push(reste.splice(k, 1)[0]); }
    o.push(AGENCE);
    for (let mieux = true; mieux;) {
      mieux = false;
      for (let i = 0; i < o.length - 3; i++) for (let j = i + 2; j < o.length - 1; j++) {
        if (km(o[i], o[j]) + km(o[i + 1], o[j + 1]) > km(o[i], o[i + 1]) + km(o[j], o[j + 1]) - 1e-9) continue;
        for (let a = i + 1, b = j; a < b; a++, b--) [o[a], o[b]] = [o[b], o[a]];
        mieux = true;
      }
    }
    return o.slice(1, -1);
  };
  const couper = (tri, n) => { const t = []; for (let k = 0; k < tri.length; k += n) { const o = ordonner(tri.slice(k, k + n)); t.push({ o, km: route(o) }); } return t; };
  const somme = (t) => t.reduce((a, x) => a + x.km, 0);
  const parSecteur = (liste, n) => { // on essaie plusieurs directions de départ et on garde la plus courte
    const angle = (b) => Math.atan2(b.p[1] - AGENCE.p[1], b.p[0] - AGENCE.p[0]), tri = liste.slice().sort((a, b) => angle(a) - angle(b));
    let garde = null;
    for (let r = 0; r < n; r += Math.ceil(n / 10)) { const t = couper(tri.slice(r).concat(tri.slice(0, r)), n); if (!garde || somme(t) < somme(garde)) garde = t; }
    return garde;
  };
  const parQuartier = (liste, n) => { // comparaison : carrés de 2 km pris l'un après l'autre, chaque journée ordonnée de la même façon
    const c = (v) => Math.floor(v / 2);
    return couper(liste.slice().sort((a, b) => { const x = c(a.p[1]), y = c(b.p[1]); return x !== y ? x - y : (x % 2 ? -1 : 1) * (c(a.p[0]) - c(b.p[0])); }), n);
  };
  let liste = 'avoir';
  const note = () => liste === 'mesure' ? 'Cent bâtiments tirés au hasard dans toute la liste, pour mesurer combien sont occupés sans contrat.'
    : `Les ${nb(AVOIR.length)} bâtiments sans point de livraison à côté${fictif ? ', dans l’exemple fictif' : ''}.`;
  const calculer = () => {
    const eq = +$('#sat-eq').value, n = +$('#sat-vpj').value, cible = liste === 'mesure' ? CENT : AVOIR;
    if (!cible.length) { tours = []; return; }
    tours = parSecteur(cible, n); survol = -1;
    const total = somme(tours), ref = somme(parQuartier(cible, n)), jours = Math.ceil(tours.length / eq), moins = Math.round(100 * (1 - total / ref));
    $('#sat-note').textContent = note();
    $('#sat-eq-o').textContent = eq; $('#sat-vpj-o').textContent = n;
    $('#sat-jours').textContent = jours + (jours > 1 ? ' jours' : ' jour');
    $('#sat-jours-t').textContent = `pour ${cible.length} visites, en ${tours.length} tournée${tours.length > 1 ? 's' : ''}`;
    $('#sat-km').textContent = nb(total) + ' km';
    $('#sat-km-t').textContent = `à vol d’oiseau, soit ${nb(total / tours.length)} km par tournée` + (moins > 2 ? ` et ${moins}${NB}% de moins qu’en visitant quartier par quartier` : '');
    ['#sat-eq', '#sat-vpj'].forEach(s => { const i = $(s); i.style.setProperty('--p', ((i.value - i.min) / (i.max - i.min)) * 100 + '%'); });
    peindre();
  };
  $$('#sat-eq, #sat-vpj').forEach(i => i.addEventListener('input', calculer));
  $$('[data-q]').forEach(b => b.addEventListener('click', () => { liste = b.dataset.q; $$('[data-q]').forEach(x => x.setAttribute('aria-pressed', x === b)); calculer(); }));

  /* ------------------------------------------------ les trois étapes */
  const dit = (m) => ({
    avant: `${V.nom} vue par satellite à l’été 2017 et à l’été 2026, avec les bâtiments apparus entre les deux`,
    croise: `${fictif ? 'Exemple fictif : ' : ''}${nb(AVOIR.length)} bâtiments sans point de livraison à côté, parmi ${nb(BAT.length)}`,
    tour: `${fictif ? 'Exemple fictif : ' : ''}tournées de visite au départ de l’agence, une couleur par tournée`,
  })[m] + '. Flèches pour déplacer, + et − pour zoomer.';
  const changer = (m) => {
    mode = m; cancelAnimationFrame(geste); arreter(); placer(.5);
    $$('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
    $$('[data-p]').forEach(d => { d.hidden = d.dataset.p !== m; });
    $$('[data-avant]').forEach(d => { d.hidden = m !== 'avant'; });
    $('#sat-fictif').hidden = m === 'avant' || !fictif;
    cv.setAttribute('aria-label', dit(m));
    lieu(m === 'avant' ? 0 : 1);
  };
  $$('[data-m]').forEach(b => b.addEventListener('click', () => changer(b.dataset.m)));
  $$('[data-z]').forEach(b => b.addEventListener('click', () => { cancelAnimationFrame(geste); placer(+b.dataset.z ? .04 : .5); lieu(+b.dataset.z); }));
  $('#sat-montrer').addEventListener('change', peindre);

  /* ------------------------------------------------ année d'apparition : barres, filtre et défilement */
  let defile = 0;
  const barres = $('#sat-annees'), lire = $('#sat-lire');
  const choisirAnnees = (a, b) => {
    filtrer(a, b);
    Array.from(barres.children).forEach((e, i) => { const an = AN0 + i; e.classList.toggle('on', an >= a && an <= b); e.setAttribute('aria-pressed', a === b && an === a); });
    const n = V.annees.slice(a - AN0, b - AN0 + 1).reduce((x, y) => x + y, 0);
    $('#sat-an-t').innerHTML = a === AN0 && b === AN1 ? 'Sol construit par an' : `<b>${ha(n)}</b> ${a === b ? 'en ' + a : 'de l’été 2017 à ' + b}`;
    peindre();
  };
  const arreter = () => { if (!defile) return; clearInterval(defile); defile = 0; lire.textContent = '▶ Voir la ville grandir'; choisirAnnees(AN0, AN1); };
  const faireBarres = () => {
    const max = Math.max(...V.annees); barres.textContent = '';
    V.annees.forEach((n, i) => {
      const e = document.createElement('button'), an = AN0 + i; e.type = 'button';
      e.innerHTML = `<i style="height:${Math.max(3, n / max * 100)}%"></i><span>${String(an).slice(2)}</span>`;
      e.setAttribute('aria-label', `${an} : ${ha(n)} construits`); e.title = `${an} : ${ha(n)} construits`;
      e.addEventListener('click', () => { const seul = filtre[0] === an && filtre[1] === an; if (defile) arreter(); if (seul) choisirAnnees(AN0, AN1); else choisirAnnees(an, an); });
      barres.appendChild(e);
    });
  };
  lire.addEventListener('click', () => {
    if (defile) { arreter(); return; }
    cancelAnimationFrame(geste); placer(.04); lieu(1); lire.textContent = '■ Arrêter';
    let an = AN0; choisirAnnees(AN0, an);
    defile = setInterval(() => { if (an < AN1) { an++; choisirAnnees(AN0, an); } else { const d = defile; clearInterval(d); setTimeout(() => { if (defile === d) { arreter(); placer(.5); } }, 1600); } }, reduit ? 1400 : 800);
  });

  /* ------------------------------------------------ choisir une ville */
  const DON = window.CDP_SATELLITE = window.CDP_SATELLITE || {};
  const script = (v) => DON[v.id] ? Promise.resolve() : new Promise((ok, non) => { const e = document.createElement('script'); e.src = `assets/js/satellite/${v.id}.js`; e.onload = ok; e.onerror = non; document.head.appendChild(e); });
  const image1 = (v, a) => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = `assets/img/satellite/${v.id}-${a}.webp`; });
  const bvilles = $('#sat-villes');
  const region = (v) => { const q = document.getElementById('q-qui'); if (q && Array.from(q.options).some(o => o.value === 'SRM ' + v.srm)) { q.value = 'SRM ' + v.srm; q.dispatchEvent(new Event('change', { bubbles: true })); } };   // le message de contact parle de la SRM de la ville regardée
  VILLES.forEach(v => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.v = v.id; b.textContent = v.nom; b.setAttribute('aria-pressed', v === V); b.addEventListener('click', () => { ouvrir(v); region(v); }); bvilles.appendChild(b); });
  let demande = 0;
  const ouvrir = (v) => {
    const moi = ++demande; if (defile) { clearInterval(defile); defile = 0; }
    Array.from(bvilles.children).forEach(b => { const on = b.dataset.v === v.id; b.setAttribute('aria-pressed', on); if (on && demande > 1) bvilles.scrollTo({ left: b.offsetLeft - bvilles.clientWidth / 2 + b.offsetWidth / 2, behavior: reduit ? 'auto' : 'smooth' }); });
    etat.textContent = `Chargement des images de ${v.nom}…`; etat.hidden = false; box.classList.add('attend');
    return Promise.all([script(v), image1(v, 2026), image1(v, 2017)]).then(([, b, a]) => {
      if (moi !== demande) return;   // une autre ville a été choisie entre-temps
      im = { 2017: a, 2026: b }; cancelAnimationFrame(anim); cancelAnimationFrame(geste); installer(v, DON[v.id]);
      $('#sat-total').innerHTML = `${nb(v.ha)}<small>ha</small>`; $('#sat-avoir').textContent = nb(AVOIR.length);
      $('#sat-dit').innerHTML = `<b>construits à ${v.nom} depuis l’été 2017</b>, soit ${nb(Math.round(v.ha / .714 / 10) * 10)} terrains de football. ` + (v.total ? `Les cartes libres ${v.total < 1.5 * v.ha ? 'n’y montrent encore que' : 'y montrent déjà'} ${nb(v.total)} bâtiments récents de plus de 100 m².` : 'Les cartes libres n’y ont presque aucun bâtiment récent : l’image, elle, les voit.') + (v.note ? ' ' + v.note : '');
      $$('[data-fictif]').forEach(e => { e.hidden = !fictif; }); $$('[data-carres]').forEach(e => { e.hidden = precis; });
      lire.textContent = '▶ Voir la ville grandir'; faireBarres(); choisirAnnees(AN0, AN1);
      W = 0; H = 0; if (mode === 'avant') placer(.5); taille(); if (mode !== 'avant') { vue = cadrer({ c: [(OUEST + EST) / 2, (SUD + NORD) / 2], k: 0 }); }
      calculer(); cv.setAttribute('aria-label', dit(mode)); peindre(); etat.hidden = true; box.classList.remove('attend');
    }).catch(() => { if (moi === demande) etat.textContent = 'Les images n’ont pas pu être chargées. Rechargez la page pour réessayer.'; });
  };

  // rien ne se charge avant l'approche de la section : une ville, c'est environ 1,5 Mo
  const quand = (el, marge, fn) => { const o = new IntersectionObserver((es) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); fn(); } }, marge); o.observe(el); };
  let pret = null;
  quand(racine, { rootMargin: '1200px 0px' }, () => { new ResizeObserver(taille).observe(box); pret = ouvrir(V); });
  quand(box, { threshold: .55 }, () => { if (pret) pret.then(() => { if (mode === 'avant' && !tire && volet === .5 && etat.hidden && demande === 1) montrerGeste(); }); });
})();
