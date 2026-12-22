// Pick the display mode before the page paints, so it never flashes the wrong colours.
// Order: the visitor's last pick, then their system setting.
(function () {
  var modes = ['day', 'night', 'blueprint'];
  var m = null;
  try { m = localStorage.getItem('pz-mode'); } catch (e) {}
  if (modes.indexOf(m) < 0) {
    m = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day';
  }
  document.documentElement.setAttribute('data-mode', m);
})();
