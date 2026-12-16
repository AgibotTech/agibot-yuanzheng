/* Some navigations skip the browser's document snapshots. Animate only the
   incoming content in that case, leaving the header and scroll position alone. */
(() => {
  function reveal(event) {
    if (event.viewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!document.referrer || new URL(document.referrer).origin !== location.origin) return;
    const content = document.querySelector('main');
    content?.animate(
      [{ opacity: .35, transform: 'translateX(8px)' }, { opacity: 1, transform: 'none' }],
      { duration: 220, easing: 'cubic-bezier(.2,.7,.25,1)' }
    );
  }
  window.addEventListener('onpagereveal' in window ? 'pagereveal' : 'pageshow', reveal);
})();
