// Display modes (Day, Night, Blueprint), the phone menu and the "you are here" marker in the menu
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const themeColor = { day: '#16181B', night: '#0E1013', blueprint: '#0D3B6E' };
  const buttons = document.querySelectorAll('[data-set-mode]');

  function show(mode) {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setMode === mode)));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = themeColor[mode] || themeColor.day;
  }

  function apply(mode, from) {
    if (mode === root.dataset.mode) return;
    const swap = () => {
      root.dataset.mode = mode;
      show(mode);
      document.dispatchEvent(new CustomEvent('pz:mode', { detail: mode }));
    };
    try { localStorage.setItem('pz-mode', mode); } catch (e) {}
    if (reduce || !document.startViewTransition || !from) { swap(); return; }
    // Wipe the new mode out from the button that was pressed
    const r = from.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('vt-mode');
    const t = document.startViewTransition(swap);
    t.finished.finally(() => root.classList.remove('vt-mode'));
    t.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.2,.7,.2,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  }

  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.setMode, b)));
  show(root.dataset.mode || 'day');

  // Follow the system setting until the visitor picks a mode themselves
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const follow = (e) => {
    let picked = null;
    try { picked = localStorage.getItem('pz-mode'); } catch (err) {}
    if (picked) return;
    root.dataset.mode = e.matches ? 'night' : 'day';
    show(root.dataset.mode);
    document.dispatchEvent(new CustomEvent('pz:mode', { detail: root.dataset.mode }));
  };
  if (mq.addEventListener) mq.addEventListener('change', follow);

  // Phone and tablet menu
  const menuBtn = document.querySelector('.menu-btn');
  const links = document.getElementById('navLinks');
  if (menuBtn && links) {
    const setOpen = (open) => {
      menuBtn.setAttribute('aria-expanded', String(open));
      links.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
    };
    menuBtn.addEventListener('click', () => setOpen(menuBtn.getAttribute('aria-expanded') !== 'true'));
    links.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && links.classList.contains('open')) { setOpen(false); menuBtn.focus(); }
    });
    matchMedia('(min-width: 1181px)').addEventListener?.('change', (e) => { if (e.matches) setOpen(false); });
  }

  // Mark the menu link for the section on screen
  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (sections.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle('is-here', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => io.observe(s));
  }

  // Thin progress line under the menu
  const bar = document.querySelector('.scroll-progress');
  if (bar) {
    let ticking = false;
    const update = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }
})();
