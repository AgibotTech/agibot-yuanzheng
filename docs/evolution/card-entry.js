(() => {
  let entry;
  try {
    entry = JSON.parse(sessionStorage.getItem('yuanzheng-card-entry'));
    sessionStorage.removeItem('yuanzheng-card-entry');
  } catch { return; }
  const page = document.body.dataset.entry || document.body.dataset.page;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!entry || entry.page !== page || Date.now() - entry.at > 12000 || reduced.matches) return;

  const selectors = {
    s0: '.featured-demo .hero-frame',
    s1: '.hero-task[data-category="' + (window.s1SegmentAt?.(entry.time).id || 'c1') + '"] .prow-art',
    s2: '.cover-film-button',
    tele: '.tele-film .hero-frame'
  };
  const target = document.querySelector(selectors[page]);
  if (!target) return;
  const options = { duration: 380, easing: 'cubic-bezier(.22,.72,.25,1)' };
  const reveal = target.animate([{clipPath: 'inset(0 6%)'}, {clipPath: 'inset(0 0%)'}], options);
  let shot;
  if (entry.frame?.startsWith('data:image/jpeg;base64,')) {
    shot = new Image();
    shot.alt = '';
    shot.src = entry.frame;
    if (getComputedStyle(target).position === 'static') target.style.position = 'relative';
    Object.assign(shot.style, {
      position: 'absolute', inset: '0', width: '100%', height: '100%',
      objectFit: 'cover', borderRadius: 'inherit', pointerEvents: 'none', zIndex: '2'
    });
    target.append(shot);
    shot.animate([{opacity: .85}, {opacity: 0}], {...options, fill: 'forwards'});
  }
  function finish() {
    shot?.remove();
    reveal.cancel();
    reduced.removeEventListener('change', finish);
    window.removeEventListener('pagehide', finish);
  }
  reduced.addEventListener('change', finish);
  window.addEventListener('pagehide', finish);
  reveal.finished.then(finish, finish);
})();
