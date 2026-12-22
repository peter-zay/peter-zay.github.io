// Built work: open any project for a closer look, and roll the projects up by builder
document.addEventListener('DOMContentLoaded', () => {
  const grid = document.querySelector('.projects .grid');
  if (!grid) return;
  const cards = [...grid.querySelectorAll('.card')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vt = (fn) => (!reduce && document.startViewTransition ? document.startViewTransition(fn) : (fn(), null));

  /* ---------- Drill down: project details ---------- */
  const dlg = document.createElement('dialog');
  dlg.className = 'pd';
  dlg.setAttribute('aria-labelledby', 'pdTitle');
  dlg.innerHTML = `
    <div class="pd-media"><img alt=""></div>
    <div class="pd-body">
      <p class="pd-count"></p>
      <h2 id="pdTitle"></h2>
      <p class="pd-desc"></p>
      <dl class="tblock pd-tb"></dl>
      <p class="pd-credit"></p>
      <div class="pd-nav">
        <button type="button" class="pd-btn" data-step="-1">Previous project</button>
        <button type="button" class="pd-btn" data-step="1">Next project</button>
      </div>
    </div>
    <button type="button" class="pd-close" aria-label="Close project details"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
  document.body.appendChild(dlg);
  const dImg = dlg.querySelector('.pd-media img');
  let current = -1;
  let opener = null;

  function fill(i) {
    const card = cards[i];
    current = i;
    const img = card.querySelector('.card-media > img');
    dImg.src = img.src; dImg.alt = img.alt;
    dlg.querySelector('#pdTitle').textContent = card.querySelector('h3').textContent.trim();
    dlg.querySelector('.pd-desc').textContent = card.querySelector('.card-desc')?.textContent.trim() || '';
    dlg.querySelector('.pd-tb').innerHTML = card.querySelector('.tblock')?.innerHTML || '';
    dlg.querySelector('.pd-count').textContent = `Project ${i + 1} of ${cards.length}, newest first`;
    const credit = dlg.querySelector('.pd-credit');
    credit.innerHTML = '';
    const c = card.querySelector('.credit');
    if (c) credit.appendChild(c.cloneNode(true));
  }

  function open(card) {
    const i = cards.indexOf(card);
    if (i < 0) return;
    opener = document.activeElement;
    const img = card.querySelector('.card-media > img');
    fill(i);
    if (img && !reduce && document.startViewTransition && card.offsetParent) {
      img.style.viewTransitionName = 'pd-photo';
      const t = document.startViewTransition(() => {
        img.style.viewTransitionName = '';
        dImg.style.viewTransitionName = 'pd-photo';
        dlg.showModal();
      });
      t.finished.finally(() => { dImg.style.viewTransitionName = ''; });
    } else {
      dlg.showModal();
    }
  }

  function close() {
    const card = cards[current];
    const img = card?.querySelector('.card-media > img');
    if (img && !reduce && document.startViewTransition && card.offsetParent) {
      dImg.style.viewTransitionName = 'pd-photo';
      const t = document.startViewTransition(() => {
        dImg.style.viewTransitionName = '';
        img.style.viewTransitionName = 'pd-photo';
        dlg.close();
      });
      t.finished.finally(() => { img.style.viewTransitionName = ''; });
    } else {
      dlg.close();
    }
  }

  dlg.addEventListener('close', () => { if (opener && opener.focus) opener.focus(); });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  dlg.querySelector('.pd-close').addEventListener('click', close);
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
    const n = (current + Number(b.dataset.step) + cards.length) % cards.length;
    vt(() => fill(n));
  }));
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      if (e.target.closest('a')) return;
      const n = (current + (e.key === 'ArrowRight' ? 1 : -1) + cards.length) % cards.length;
      vt(() => fill(n));
    }
  });

  // Each card gets one button that covers it, named after the project
  cards.forEach((card) => {
    const h = card.querySelector('h3');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'card-open';
    b.textContent = h.textContent.trim();
    h.textContent = '';
    h.appendChild(b);
    b.addEventListener('click', () => open(card));
  });
  document.addEventListener('pz:open-project', (e) => open(e.detail));

  /* ---------- Roll up: projects by builder ---------- */
  const viewBtns = document.querySelectorAll('[data-view]');
  if (!viewBtns.length) return;
  const AX0 = 2004, AX1 = 2027;
  const groups = new Map();
  cards.forEach((card) => {
    const v = {};
    card.querySelectorAll('.tblock > div').forEach((d) => { v[d.querySelector('dt').textContent] = d.querySelector('dd').textContent; });
    const name = v.Builder || 'Other';
    if (!groups.has(name)) groups.set(name, { name, logo: card.querySelector('.logo img')?.src, cards: [], years: [] });
    const g = groups.get(name);
    g.cards.push(card);
    g.years.push(Number(v.Year));
  });

  const roll = document.createElement('div');
  roll.className = 'rollup';
  roll.hidden = true;
  roll.innerHTML = `<div class="ru-tools"><span class="ru-axis" aria-hidden="true"><span>${AX0}</span><span>today</span></span>
    <div class="ru-all"><button type="button" class="chip" data-ru="expand">Expand all</button><button type="button" class="chip" data-ru="collapse">Collapse all</button></div></div>`;
  let gi = 0;
  groups.forEach((g) => {
    const lo = Math.min(...g.years), hi = Math.max(...g.years);
    const id = `ru-${gi++}`;
    const sec = document.createElement('section');
    sec.className = 'ru-group';
    sec.innerHTML = `
      <h3 class="ru-h"><button type="button" class="ru-head" aria-expanded="false" aria-controls="${id}">
        <span class="ru-logo">${g.logo ? `<img src="${g.logo}" alt="" width="40" height="40">` : ''}</span>
        <span class="ru-name"></span>
        <span class="ru-years">${lo === hi ? lo : `${lo} to ${hi}`}</span>
        <span class="ru-track" aria-hidden="true"><span class="ru-bar" style="--l:${((lo - AX0) / (AX1 - AX0)) * 100}%;--w:${((hi - lo + 1) / (AX1 - AX0)) * 100}%"></span></span>
        <span class="ru-count"></span>
        <span class="ru-caret" aria-hidden="true"></span>
      </button></h3>
      <div class="ru-body" id="${id}" inert><div class="ru-inner"><div class="grid"></div></div></div>`;
    sec.querySelector('.ru-name').textContent = g.name;
    g.sec = sec;
    g.grid = sec.querySelector('.grid');
    roll.appendChild(sec);
  });
  grid.after(roll);

  const setGroup = (g, open) => {
    const btn = g.sec.querySelector('.ru-head');
    btn.setAttribute('aria-expanded', String(open));
    g.sec.classList.toggle('open', open);
    g.sec.querySelector('.ru-body').inert = !open;
  };
  groups.forEach((g) => g.sec.querySelector('.ru-head').addEventListener('click', (e) => {
    setGroup(g, e.currentTarget.getAttribute('aria-expanded') !== 'true');
  }));
  roll.querySelectorAll('[data-ru]').forEach((b) => b.addEventListener('click', () => {
    groups.forEach((g) => { if (!g.sec.hidden) setGroup(g, b.dataset.ru === 'expand'); });
  }));

  const recount = () => {
    groups.forEach((g) => {
      const n = g.cards.filter((c) => !c.hidden).length;
      g.sec.querySelector('.ru-count').textContent = `${n} ${n === 1 ? 'project' : 'projects'}`;
      g.sec.hidden = n === 0;
    });
  };
  document.querySelectorAll('.filters .chip').forEach((c) => c.addEventListener('click', recount));

  function setView(view) {
    viewBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    vt(() => {
      if (view === 'builders') {
        groups.forEach((g) => g.cards.forEach((c) => g.grid.appendChild(c)));
        grid.hidden = true; roll.hidden = false;
        recount();
        const first = [...groups.values()].find((g) => !g.sec.hidden);
        if (first && ![...groups.values()].some((g) => g.sec.classList.contains('open'))) setGroup(first, true);
      } else {
        cards.forEach((c) => grid.appendChild(c));
        grid.hidden = false; roll.hidden = true;
      }
    });
  }
  viewBtns.forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
});
