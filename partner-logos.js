(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-logo-carousel]').forEach(carousel => {
    const port = carousel.querySelector('.logo-viewport');
    const tiles = carousel.querySelector('.logo-strip').children;
    const controls = carousel.querySelector('.logo-controls');
    const play = controls.querySelector('[data-logo-play]');
    let paused = reduced.matches, visible = !('IntersectionObserver' in window), interacting = false, timer;
    controls.hidden = false;

    function slide(dir) {
      if (tiles.length < 2) return;
      const max = port.scrollWidth - port.clientWidth;
      if (max < 2) return;
      const step = tiles[1].getBoundingClientRect().left - tiles[0].getBoundingClientRect().left;
      if (step <= 0) return;
      const x = port.scrollLeft;
      const wrap = dir > 0 ? x >= max - 3 : x <= 3;
      const left = wrap ? (dir > 0 ? 0 : max) : Math.min(max, Math.max(0, (Math.round(x / step) + dir) * step));
      port.scrollTo({left, behavior: reduced.matches || wrap ? 'instant' : 'smooth'});
    }
    function schedule(delay = 3200) {
      clearTimeout(timer);
      play.textContent = paused ? 'Play logos' : 'Pause logos';
      if (paused || !visible || interacting || document.hidden) return;
      timer = setTimeout(() => { slide(1); schedule(); }, delay);
    }
    controls.querySelector('[data-logo-prev]').onclick = () => { slide(-1); schedule(); };
    controls.querySelector('[data-logo-next]').onclick = () => { slide(1); schedule(); };
    play.onclick = () => { paused = !paused; schedule(paused ? 3200 : 250); };
    port.addEventListener('pointerdown', () => { interacting = true; schedule(); });
    const finishInteraction = () => {
      if (!interacting) return;
      interacting = false;
      schedule();
    };
    window.addEventListener('pointerup', finishInteraction);
    window.addEventListener('pointercancel', finishInteraction);
    window.addEventListener('blur', finishInteraction);
    port.addEventListener('wheel', () => schedule(), {passive:true});
    port.addEventListener('keydown', () => schedule());
    document.addEventListener('visibilitychange', () => schedule(1200));
    const preferenceChanged = e => { paused = e.matches; schedule(1200); };
    if (reduced.addEventListener) reduced.addEventListener('change', preferenceChanged);
    else if (reduced.addListener) reduced.addListener(preferenceChanged);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        schedule(1200);
      }).observe(port);
    }
    schedule(1200);
  });
})();
