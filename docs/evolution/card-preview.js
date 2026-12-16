(() => {
  const cards = [...document.querySelectorAll('#research .preview-card')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = null;
  let english = false;

  function updateToggle(card) {
    const video = card.querySelector('video');
    const button = card.querySelector('button');
    button.dataset.paused = String(video.paused);
    button.ariaLabel = video.paused
      ? (english ? 'Play preview' : '播放预览')
      : (english ? 'Pause preview' : '暂停预览');
  }

  function stop() {
    if (!current) return;
    const card = current;
    current = null;
    card.querySelector('video').pause();
    card.classList.remove('is-previewing', 'has-frame');
    card.querySelector('button').hidden = true;
  }

  function start(card) {
    if (card === current || document.hidden) return;
    stop();
    current = card;
    const video = card.querySelector('video');
    const button = card.querySelector('button');
    button.hidden = false;
    updateToggle(card);
    if (motion.matches) return;
    card.classList.add('is-previewing');
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    video.play().catch(() => updateToggle(card));
  }

  cards.forEach(card => {
    const panel = card.querySelector('a');
    const video = card.querySelector('video');
    const button = card.querySelector('button');
    card.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') start(card);
    });
    card.addEventListener('pointerleave', () => {
      if (current === card && !card.contains(document.activeElement)) stop();
    });
    card.addEventListener('focusin', () => {
      if (card.querySelector(':focus-visible')) start(card);
    });
    card.addEventListener('focusout', event => {
      if (current === card && !card.contains(event.relatedTarget)) stop();
    });
    video.addEventListener('playing', () => {
      if (card === current) card.classList.add('has-frame');
      updateToggle(card);
    });
    video.addEventListener('pause', () => updateToggle(card));
    video.addEventListener('error', () => card.classList.remove('has-frame'));
    button.addEventListener('click', () => {
      if (!video.paused) { video.pause(); return; }
      if (!video.hasAttribute('src')) video.src = video.dataset.src;
      video.play().catch(() => updateToggle(card));
    });
    panel.addEventListener('click', event => {
      if (motion.matches || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const entry = { at: Date.now(), time: video.currentTime, page: panel.dataset.system };
      if (card.classList.contains('has-frame') && video.readyState >= 2) {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = Math.min(800, video.videoWidth);
          canvas.height = Math.round(canvas.width * video.videoHeight / video.videoWidth);
          canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
          entry.frame = canvas.toDataURL('image/jpeg', .78);
        } catch {}
      }
      try { sessionStorage.setItem('yuanzheng-card-entry', JSON.stringify(entry)); } catch {}
    });
  });

  function setLanguage(lang) {
    english = lang === 'en';
    document.documentElement.lang = english ? 'en' : 'zh-CN';
    document.title = english ? 'AGIBOT Yuanzheng — Seeking AGI, Embodied Odyssey' : '智元 远征 — 以智求索，以形远征';
    document.querySelector('meta[name=description]').content = document.title;
    document.querySelector('.overview-nav').ariaLabel = english ? 'Main navigation' : '主导航';
    document.querySelector('.deck').ariaLabel = english ? 'Research areas' : '研究方向';
    document.querySelector('.language-switch').ariaLabel = english ? 'Language' : '语言切换';
    document.querySelectorAll('[data-lang]').forEach(b => b.ariaPressed = String(b.dataset.lang === lang));
    document.querySelectorAll('[data-alt-en]').forEach(img => img.alt = english ? img.dataset.altEn : img.dataset.altZh);
    if (current) updateToggle(current);
    try { localStorage.setItem('agibot-language', lang); } catch {}
  }

  document.addEventListener('keydown', event => {
    if (current && event.key === 'Escape') {
      if (document.activeElement === current.querySelector('button')) current.querySelector('a').focus();
      stop();
    }
  });
  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  motion.addEventListener('change', stop);
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => setLanguage(b.dataset.lang)));
  let lang = 'zh';
  try { if (localStorage.getItem('agibot-language') === 'en') lang = 'en'; } catch {}
  setLanguage(lang);
})();
