(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-logo-carousel]').forEach(carousel => {
    const port = carousel.querySelector('.logo-viewport');
    const strip = port.querySelector('.logo-strip');
    const controls = carousel.querySelector('.logo-controls');
    const play = controls.querySelector('[data-logo-play]');
    let paused = reduced.matches, onscreen = false, hover = false, timer;
    controls.hidden = false;
    function slide(dir) {
      const max = Math.max(0, port.scrollWidth - port.clientWidth);
      if (max < 2) return;
      const step = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
      const x = port.scrollLeft;
      const left = dir > 0 && x >= max - 3 ? 0 : dir < 0 && x < 3 ? max : Math.max(0, Math.min(max, x + dir * step));
      const wrap = Math.abs(left - x) > step + 3;
      port.scrollTo({left, behavior: reduced.matches || wrap ? 'auto' : 'smooth'});
    }
    function sync() {
      clearInterval(timer); play.textContent = paused ? 'Play logos' : 'Pause logos';
      if (!paused && onscreen && !hover && !document.hidden && !port.contains(document.activeElement)) {
        timer = setInterval(() => slide(1), 4200);
      }
    }
    controls.querySelector('[data-logo-prev]').onclick = () => { paused = true; slide(-1); sync(); };
    controls.querySelector('[data-logo-next]').onclick = () => { paused = true; slide(1); sync(); };
    play.onclick = () => { paused = !paused; sync(); };
    port.addEventListener('pointerenter', () => {hover = true; sync();});
    port.addEventListener('pointerleave', () => {hover = false; sync();});
    port.addEventListener('focusin', sync);
    port.addEventListener('focusout', () => requestAnimationFrame(sync));
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', e => {paused = e.matches; sync();});
    new IntersectionObserver(([entry]) => {onscreen = entry.isIntersecting; sync();}, {threshold: .35}).observe(port);
    sync();
  });
})();
