/* Project lists share the three-clip preview. Each page keeps its own player. */
(() => {
  const previewSize = 3;
  for (const gallery of document.querySelectorAll('.prow-media')) {
    const extraClips = Array.from(gallery.children).slice(previewSize);
    if (!extraClips.length) continue;

    const project = gallery.closest('article');
    gallery.id = project.id + '-videos';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'video-list-toggle';
    toggle.setAttribute('aria-controls', gallery.id);

    function setExpanded(expanded) {
      for (const clip of extraClips) clip.hidden = !expanded;
      toggle.setAttribute('aria-expanded', String(expanded));
      const count = gallery.childElementCount;
      toggle.dataset.siteZh = expanded ? '收起视频' : `查看全部 ${count} 段`;
      toggle.dataset.siteEn = expanded ? 'Show fewer clips' : `View all ${count} clips`;
      toggle.textContent = document.documentElement.lang.startsWith('en')
        ? toggle.dataset.siteEn : toggle.dataset.siteZh;
    }

    setExpanded(false);
    toggle.addEventListener('click', event => {
      const expanding = toggle.getAttribute('aria-expanded') === 'false';
      setExpanded(expanding);
      if (expanding && event.detail === 0) extraClips[0].focus();
    });
    gallery.after(toggle);
  }
})();
