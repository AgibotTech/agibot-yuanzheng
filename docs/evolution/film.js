(() => {
  const root = document.querySelector('#evolution');
  const rail = root.querySelector('.ev-rail');
  const tabs = [...rail.querySelectorAll('.ev-tab')];
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  const dialog = root.querySelector('dialog');
  const video = dialog.querySelector('video');
  const title = dialog.querySelector('#ev-now');
  const dismiss = dialog.querySelector('.ev-dismiss');
  const stage = root.querySelector('.ev-stage');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing;

  let stride = 0;
  let stageTop = 0;
  const last = panels.length - 1;
  function measure() {
    stageTop = parseFloat(getComputedStyle(stage).top) || 0;
    stride = Math.max(220, Math.round(innerHeight * .44));
    root.style.setProperty('--ev-runway', (last + .22) * stride + 'px');
    updateProgress();
  }

  function updateProgress() {
    // The stage's normal-flow inset stays constant even while it sticks.
    const inset = parseFloat(getComputedStyle(root).paddingTop) + root.clientTop;
    const distance = stageTop - root.getBoundingClientRect().top - inset;
    const position = Math.max(0, Math.min(last, distance / stride));
    const lower = Math.floor(position);
    const phase = Math.max(0, Math.min(1, (position - lower - .16) / .68));
    const mix = reducedMotion.matches ? Number(phase >= .5) : phase * phase * (3 - 2 * phase);
    const active = lower + Number(mix >= .5);
    rail.style.setProperty('--ev-progress', position / last);
    panels.forEach((panel, i) => {
      // The outgoing image stays opaque beneath the incoming one for an even dissolve.
      const image = i === lower ? 1 : i === lower + 1 ? mix : 0;
      const text = i === lower ? Math.max(0, 1 - 2 * mix)
        : i === lower + 1 ? Math.max(0, 2 * mix - 1) : 0;
      panel.style.visibility = image > 0 ? 'visible' : 'hidden';
      panel.style.setProperty('--ev-image', image);
      panel.style.setProperty('--ev-text', text);
      panel.inert = i !== active;
      if (i === active) tabs[i].setAttribute('aria-current', 'step');
      else tabs[i].removeAttribute('aria-current');
    });
  }

  function goTo(index, behavior) {
    const inset = parseFloat(getComputedStyle(root).paddingTop) + root.clientTop;
    window.scrollTo({top: scrollY + root.getBoundingClientRect().top + inset - stageTop + stride * index, behavior});
  }

  function localize() {
    const english = document.documentElement.lang.startsWith('en');
    root.querySelectorAll('[data-site-zh]').forEach(el => {
      el.textContent = english ? el.dataset.siteEn : el.dataset.siteZh;
    });
    panels.forEach(panel => {
      panel.querySelector('.ev-frame').ariaLabel =
        (english ? 'Play ' : '播放') + panel.querySelector('h3').textContent;
    });
    dismiss.ariaLabel = english ? 'Close' : '关闭';
    if (dialog.open) title.textContent = playing.querySelector('h3').textContent;
  }

  tabs.forEach((tab, i) => {
    const panel = panels[i];
    tab.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      goTo(i, reducedMotion.matches ? 'instant' : 'smooth');
      history.replaceState(history.state, '', tab.hash);
    });
    const frame = panel.querySelector('.ev-frame');
    frame.addEventListener('click', () => {
      playing = panel;
      title.textContent = panel.querySelector('h3').textContent;
      video.poster = frame.querySelector('img').src;
      video.src = frame.dataset.clip;
      dialog.showModal();
      video.play().catch(() => {});
    });
  });

  dismiss.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  });

  const model = new URLSearchParams(location.search).get('model');
  root.classList.add('ev-enhanced');
  measure();
  new ResizeObserver(measure).observe(stage);
  document.addEventListener('scroll', updateProgress, {passive: true, capture: true});
  window.addEventListener('resize', measure);
  reducedMotion.addEventListener('change', updateProgress);
  function openLinkedChapter() {
    const index = panels.findIndex(panel => '#' + panel.id === location.hash ||
      ((!location.hash || location.hash === '#evolution') && panel.dataset.model === model));
    if (index >= 0) goTo(index, 'instant');
  }
  window.addEventListener('hashchange', openLinkedChapter);
  if (document.readyState === 'complete') openLinkedChapter();
  else window.addEventListener('load', openLinkedChapter, {once: true});
  localize();
  new MutationObserver(localize).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
})();
