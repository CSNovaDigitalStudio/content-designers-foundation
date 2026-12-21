(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-logo-carousel]').forEach(carousel => {
    const port = carousel.querySelector('.logo-viewport');
    const strip = port.querySelector('.logo-strip');
    const originals = Array.from(strip.children);
    if (originals.length < 2) return;
    for (const tile of originals) {
      const copy = tile.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.setAttribute('inert', '');
      strip.append(copy);
    }
    const firstCopy = strip.children[originals.length];
    const controls = carousel.querySelector('.logo-controls');
    const play = controls.querySelector('[data-logo-play]');
    controls.hidden = false;
    port.style.scrollSnapType = 'none';
    port.style.scrollBehavior = 'auto';
    let paused = reduced.matches, visible = !('IntersectionObserver' in window);
    let touching = false, holdUntil = 0, frame = 0, previous = null, x = 0, written = null;
    let loopWidth = 0, step = 0;
    const wrap = (n, length) => ((n % length) + length) % length;
    function measure() {
      const start = originals[0].getBoundingClientRect().left;
      const nextWidth = firstCopy.getBoundingClientRect().left - start;
      if (loopWidth && nextWidth) port.scrollLeft = port.scrollLeft * nextWidth / loopWidth;
      loopWidth = nextWidth;
      step = originals[1].getBoundingClientRect().left - start;
      written = null;
    }
    measure();
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(port);
    else window.addEventListener('resize', measure);

    function tick(now) {
      frame = 0;
      if (paused || !visible || document.hidden) { previous = null; return; }
      if (loopWidth > 0 && !touching && now >= holdUntil) {
        const actual = port.scrollLeft;
        if (written === null || written !== actual) x = actual;
        const elapsed = previous === null ? 0 : Math.min(50, now - previous);
        x = wrap(x + elapsed * (port.clientWidth < 600 ? .036 : .048), loopWidth);
        port.scrollLeft = x;
        written = port.scrollLeft;
        previous = now;
      } else previous = null;
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      play.textContent = paused ? 'Play logos' : 'Pause logos';
      if (paused || !visible || document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = null;
      } else if (!frame) frame = requestAnimationFrame(tick);
    }
    function skip(dir) {
      if (!loopWidth || !step) return;
      const from = port.scrollLeft;
      const target = from + dir * step;
      const crossesSeam = target < 0 || target >= loopWidth;
      holdUntil = performance.now() + 850;
      port.scrollTo({left:wrap(target,loopWidth),behavior:reduced.matches || crossesSeam ? 'instant' : 'smooth'});
      written = null;
    }
    controls.querySelector('[data-logo-prev]').onclick = () => skip(-1);
    controls.querySelector('[data-logo-next]').onclick = () => skip(1);
    play.onclick = () => { paused = !paused; holdUntil = 0; sync(); };
    port.addEventListener('pointerdown', () => { touching = true; });
    const release = () => { if (touching) { touching = false; holdUntil = performance.now() + 950; } };
    for (const event of ['pointerup','pointercancel','blur']) window.addEventListener(event, release);
    const defer = () => { holdUntil = performance.now() + 1000; };
    port.addEventListener('wheel', defer, {passive:true});
    port.addEventListener('keydown', defer);
    document.addEventListener('visibilitychange', sync);
    const change = e => { paused = e.matches; sync(); };
    if (reduced.addEventListener) reduced.addEventListener('change', change);
    else if (reduced.addListener) reduced.addListener(change);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(port);
    }
    sync();
  });
})();
