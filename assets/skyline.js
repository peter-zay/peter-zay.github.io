// Hero skyline: every project in the portfolio, standing in the order it was built.
// Hover or focus a building to read its title block; press it to open the project.
(() => {
  const host = document.getElementById('skyline');
  if (!host) return;

  const G = 228;      // ground line
  const NS = 'http://www.w3.org/2000/svg';
  // name must match the project card heading in the "Built work" grid
  const B = [
    { n: 'One Harbour Green', t: 'tower', x: 40, w: 46, h: 150 },
    { n: 'Two Harbour Green', t: 'tower', x: 92, w: 42, h: 132 },
    { n: 'Tribeca Lofts Yaletown', t: 'heritage', x: 140, w: 58, h: 52 },
    { n: 'Axton Industrial Custom Fabrications', t: 'shed', x: 206, w: 74, h: 34 },
    { n: 'Northern Rockies Recreation Centre', t: 'barrel', x: 286, w: 84, h: 48 },
    { n: 'Hotel Georgia & Residential Tower', t: 'crown', x: 380, w: 56, h: 196 },
    { n: 'YVR Domestic Operations Centre', t: 'airport', x: 446, w: 96, h: 40 },
    { n: 'Golder Associates Office', t: 'tower', x: 550, w: 48, h: 80 },
    { n: 'Dior Boutique at Hotel Vancouver', t: 'chateau', x: 606, w: 70, h: 112 },
    { n: 'WorkSafeBC Office', t: 'tower', x: 684, w: 46, h: 90 },
    { n: 'Western Forest Products Office', t: 'tower', x: 736, w: 44, h: 100 },
    { n: 'National Block on 17th Ave', t: 'heritage', x: 788, w: 58, h: 48 },
    { n: 'The Windsor on Elbow Drive', t: 'tower', x: 852, w: 50, h: 74 },
    { n: 'Steps Bridgeland', t: 'steps', x: 910, w: 54, h: 62 },
    { n: 'Plaza Apartments', t: 'tower', x: 972, w: 48, h: 68 },
    { n: 'Attainable Homes', t: 'tower', x: 1028, w: 50, h: 54 },
    { n: 'Best Western Plus Fernie Mountain Lodge', t: 'lodge', x: 1086, w: 60, h: 46 },
    { n: 'CASA House Calgary', t: 'casa', x: 1154, w: 88, h: 32 },
  ];

  const el = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  // small repeatable pseudo-random so the lit windows don't jump around between visits
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

  function windows(g, x, top, w, h, cw = 9, rh = 11) {
    const cols = Math.max(1, Math.floor((w - 8) / cw));
    const rows = Math.max(1, Math.floor((h - 10) / rh));
    const off = (w - cols * cw) / 2 + (cw - 4) / 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lit = rnd() < 0.46;
        el('rect', {
          class: 'win' + (lit ? ' lit' : ''), x: (x + off + c * cw).toFixed(1), y: top + 7 + r * rh, width: 4, height: 6,
          style: `--wd:${(rnd() * 1.6).toFixed(2)}s`,
        }, g);
      }
    }
  }

  function draw(g, b) {
    const { x, w, h } = b;
    const top = G - h;
    switch (b.t) {
      case 'crown': {
        el('path', { class: 'shell', d: `M${x} ${G}V${top}h${w}V${G}z` }, g);
        el('path', { class: 'shell', d: `M${x + 5} ${top}v-10h${w - 10}v10zM${x + 12} ${top - 10}v-10h${w - 24}v10z` }, g);
        el('path', { class: 'spire', d: `M${x + w / 2} ${top - 20}v-26` }, g);
        windows(g, x, top, w, h);
        break;
      }
      case 'chateau': {
        const body = h - 40;
        el('path', { class: 'shell', d: `M${x} ${G}V${G - body}h${w}V${G}z` }, g);
        el('path', { class: 'shell roof', d: `M${x - 3} ${G - body}L${x + 10} ${G - h}H${x + w - 10}L${x + w + 3} ${G - body}z` }, g);
        el('path', { class: 'shell', d: `M${x + w / 2 - 6} ${G - h}v-12h12v12z` }, g);
        windows(g, x, G - body, w, body);
        break;
      }
      case 'barrel': {
        const body = h - 18;
        el('path', { class: 'shell', d: `M${x} ${G}V${G - body}Q${x + w / 2} ${G - h - 18} ${x + w} ${G - body}V${G}z` }, g);
        windows(g, x, G - body, w, body, 12, 11);
        break;
      }
      case 'shed': {
        const tooth = w / 3;
        let d = `M${x} ${G}V${top}`;
        for (let i = 0; i < 3; i++) d += `L${x + tooth * i + tooth} ${top - 10}V${top}`;
        el('path', { class: 'shell', d: d + `V${G}z` }, g);
        el('path', { class: 'shell', d: `M${x + w / 2 - 9} ${G}v-18h18v18z` }, g);
        break;
      }
      case 'airport': {
        el('path', { class: 'shell', d: `M${x} ${G}V${top + 10}Q${x + w / 2} ${top - 8} ${x + w} ${top + 10}V${G}z` }, g);
        windows(g, x, top + 8, w, h - 8, 8, 11);
        break;
      }
      case 'heritage': {
        el('path', { class: 'shell', d: `M${x} ${G}V${top}h${w}V${G}z` }, g);
        el('path', { class: 'trim', d: `M${x - 3} ${top}h${w + 6}M${x - 2} ${top + 4}h${w + 4}` }, g);
        windows(g, x, top + 2, w, h - 2, 9, 13);
        break;
      }
      case 'steps': {
        const s = w / 3;
        el('path', { class: 'shell', d: `M${x} ${G}V${top}h${s}v14h${s}v14h${s}V${G}z` }, g);
        windows(g, x, top + 28, w, h - 28);
        break;
      }
      case 'lodge': {
        const body = h - 16;
        el('path', { class: 'shell', d: `M${x} ${G}V${G - body}L${x + w / 2} ${G - h}L${x + w} ${G - body}V${G}z` }, g);
        windows(g, x, G - body, w, body, 10, 11);
        break;
      }
      case 'casa': {
        // still being built: drawn with a dashed outline, like the forecast part of a Gantt bar
        el('path', { class: 'shell wip', d: `M${x} ${G}V${top}h${w * .62}v-6h${w * .38}V${G}z` }, g);
        el('path', { class: 'trim', d: `M${x} ${G - 16}h${w}` }, g);
        windows(g, x, top, w, h, 11, 15);
        break;
      }
      default: {
        el('path', { class: 'shell', d: `M${x} ${G}V${top}h${w}V${G}z` }, g);
        el('path', { class: 'shell', d: `M${x + w * .3} ${top}v-7h${w * .4}v7z` }, g);
        windows(g, x, top, w, h);
      }
    }
    el('rect', { class: 'hit', x: x - 4, y: G - h - 30, width: w + 8, height: h + 30 }, g);
  }

  function crane(svg) {
    const mx = 1262, top = G - 168;
    const g = el('g', { class: 'crane', 'aria-hidden': 'true' }, svg);
    el('path', { class: 'steel', d: `M${mx - 5} ${G}V${top}M${mx + 5} ${G}V${top}` }, g);
    let zig = `M${mx - 5} ${G}`;
    for (let y = G; y > top; y -= 12) zig += `L${mx + 5} ${y - 6}L${mx - 5} ${y - 12}`;
    el('path', { class: 'lattice', d: zig }, g);
    el('path', { class: 'steel', d: `M1140 ${top}H1298M1140 ${top + 6}H1298` }, g);
    el('path', { class: 'lattice', d: `M${mx} ${top - 22}L1140 ${top}M${mx} ${top - 22}L1298 ${top}` }, g);
    el('path', { class: 'steel', d: `M${mx} ${top}V${top - 22}` }, g);
    el('rect', { class: 'weight', x: 1278, y: top + 6, width: 16, height: 16 }, g);
    el('rect', { class: 'cab', x: mx - 8, y: top + 6, width: 16, height: 12 }, g);
    const hook = el('g', { class: 'hook' }, g);
    el('path', { class: 'cable', d: `M1196 ${top + 6}V${top + 96}` }, hook);
    el('path', { class: 'steel', d: `M1180 ${top + 100}h32M1186 ${top + 96}l10 -4l10 4` }, hook);
    el('circle', { class: 'beacon', cx: mx, cy: top - 24, r: 3.2 }, g);
    el('circle', { class: 'beacon', cx: 1142, cy: top + 2, r: 2.4 }, g);
  }

  const cards = [...document.querySelectorAll('.projects .card')];
  const byName = new Map(cards.map((c) => [c.querySelector('h3')?.textContent.trim(), c]));
  const info = (card) => {
    const v = {};
    card?.querySelectorAll('.tblock > div').forEach((d) => { v[d.querySelector('dt').textContent] = d.querySelector('dd').textContent; });
    return v;
  };

  const svg = el('svg', { viewBox: '0 0 1300 262', class: 'sky', role: 'group', 'aria-label': 'Skyline of my projects in the order they were built' });
  el('path', { class: 'ground', d: `M0 ${G}H1300`, pathLength: 1 }, svg);
  const town = el('g', { class: 'town' }, svg);
  B.forEach((b, i) => {
    const card = byName.get(b.n);
    const v = info(card);
    const a = el('a', { href: '#projects', class: 'bld', style: `--d:${(0.25 + i * 0.07).toFixed(2)}s` }, town);
    a.setAttribute('aria-label', `${b.n}, ${v.Year || ''}. Open project details`);
    a.dataset.name = b.n;
    if (b.t === 'casa') a.classList.add('now');
    draw(a, b);
    a.addEventListener('click', (e) => {
      e.preventDefault();
      if (card) document.dispatchEvent(new CustomEvent('pz:open-project', { detail: card }));
    });
  });
  crane(svg);
  // Dimension line under the skyline
  const dim = el('g', { class: 'skydim', 'aria-hidden': 'true' }, svg);
  el('path', { d: `M40 248H506M776 248H1242M36 253l8 -10M1238 253l8 -10M40 ${G + 6}v26M1242 ${G + 6}v26` }, dim);
  const label = el('text', { x: 641, y: 252, 'text-anchor': 'middle' }, dim);
  label.textContent = '22 years and 18 projects, 2004 to today';
  host.prepend(svg);

  // Title block readout
  const rd = host.querySelector('.sky-readout');
  const idle = rd ? rd.innerHTML : '';
  const fill = (name) => {
    if (!rd) return;
    if (!name) { rd.innerHTML = idle; rd.classList.remove('on'); return; }
    const v = info(byName.get(name));
    rd.classList.add('on');
    rd.innerHTML = '';
    const h = document.createElement('strong'); h.textContent = name;
    const p = document.createElement('span');
    p.textContent = [v.Year, v.Builder, v.Role].filter(Boolean).join(' · ');
    rd.append(h, p);
  };
  town.addEventListener('pointerover', (e) => { const a = e.target.closest('.bld'); if (a) fill(a.dataset.name); });
  town.addEventListener('pointerleave', () => fill(null));
  town.addEventListener('focusin', (e) => { const a = e.target.closest('.bld'); if (a) fill(a.dataset.name); });
  town.addEventListener('focusout', () => fill(null));

  // One orchestrated moment: the ground line draws, then the career rises building by building
  requestAnimationFrame(() => requestAnimationFrame(() => host.classList.add('go')));

  // Re-light the windows each time night mode is switched on
  document.addEventListener('pz:mode', (e) => {
    if (e.detail !== 'night') return;
    host.classList.remove('relight');
    void host.offsetWidth;
    host.classList.add('relight');
  });
})();
