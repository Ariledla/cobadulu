/* Two identical, viewport-filling sequences make each loop visually seamless.
   Offscreen marquees, SVG orbits & decorative animations pause automatically via
   IntersectionObserver and pause cleanly during browser zoom/resize so scrolling
   and zooming stay fast and crisp across every device. */
(() => {
  const marqueeAnims = [];
  let resizeFreezeBound = false;
  let resizeFreezeTimer = 0;
  let lastZoomW = 0;
  let lastZoomH = 0;

  function bindResizeFreeze() {
    if (resizeFreezeBound) return;
    resizeFreezeBound = true;
    lastZoomW = window.innerWidth;
    lastZoomH = window.innerHeight;
    const onResize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      if (Math.abs(nextW - lastZoomW) < 2 && Math.abs(nextH - lastZoomH) < 2) return;
      lastZoomW = nextW;
      lastZoomH = nextH;
      if (!document.documentElement.classList.contains('is-resizing')) {
        document.documentElement.classList.add('is-resizing');
        for (const item of marqueeAnims) {
          item.anim?.pause();
        }
      }
      if (resizeFreezeTimer) window.clearTimeout(resizeFreezeTimer);
      resizeFreezeTimer = window.setTimeout(() => {
        resizeFreezeTimer = 0;
        document.documentElement.classList.remove('is-resizing');
        for (const item of marqueeAnims) {
          if (item.inView && item.anim) item.anim.play();
        }
      }, 180);
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.visualViewport?.addEventListener('resize', onResize, { passive: true });
  }

  window.initMarquees = () => {
    bindResizeFreeze();

    for (const selector of ['#home .ticker-track', '#contact .contact-end-track']) {
      const track = document.querySelector(selector);
      if (!track || track.dataset.loopReady) continue;
      track.dataset.loopReady = 'true';
      const group = track.firstElementChild;
      if (!group) continue;
      const originals = [...group.children].map(child => child.cloneNode(true));
      const state = { anim: null, inView: true };
      marqueeAnims.push(state);
      let previousWidth = 0;
      let rebuildTimer = 0;
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      function build() {
        const viewportWidth = track.parentElement.clientWidth;
        if (!viewportWidth) return;
        const progress = state.anim ? (state.anim.currentTime % state.anim.effect.getTiming().duration) / state.anim.effect.getTiming().duration : 0;
        state.anim?.cancel();
        state.anim = null;
        group.replaceChildren(...originals.map(child => child.cloneNode(true)));
        const singleWidth = group.getBoundingClientRect().width;
        if (singleWidth > 0) {
          const neededCopies = Math.min(8, Math.max(0, Math.ceil((viewportWidth + 80) / singleWidth) - 1));
          if (neededCopies > 0) {
            const frag = document.createDocumentFragment();
            for (let c = 0; c < neededCopies; c++) {
              for (const child of originals) {
                const copy = child.cloneNode(true);
                copy.setAttribute('aria-hidden', 'true');
                frag.appendChild(copy);
              }
            }
            group.appendChild(frag);
          }
        }
        const duplicate = group.cloneNode(true);
        duplicate.setAttribute('aria-hidden', 'true');
        track.replaceChildren(group, duplicate);
        const distance = group.getBoundingClientRect().width;
        if (!reduced.matches && distance) {
          const duration = distance / 45 * 1000;
          state.anim = track.animate([{ transform: 'translateX(0)' }, { transform: `translateX(-${distance}px)` }], { duration, iterations: Infinity, easing: 'linear' });
          state.anim.currentTime = progress * duration;
          if (!state.inView || document.documentElement.classList.contains('is-resizing')) {
            state.anim.pause();
          }
        }
        previousWidth = viewportWidth;
      }
      build();
      if (typeof IntersectionObserver !== 'undefined') {
        new IntersectionObserver(entries => {
          state.inView = entries[0]?.isIntersecting ?? true;
          if (!state.anim) return;
          if (state.inView && !document.documentElement.classList.contains('is-resizing')) state.anim.play();
          else state.anim.pause();
        }, { rootMargin: '120px 0px' }).observe(track.parentElement);
      }
      new ResizeObserver(() => {
        const nextW = track.parentElement.clientWidth;
        if (Math.abs(nextW - previousWidth) < 8) return;
        if (rebuildTimer) window.clearTimeout(rebuildTimer);
        rebuildTimer = window.setTimeout(() => {
          rebuildTimer = 0;
          build();
        }, 240);
      }).observe(track.parentElement);
      document.fonts?.ready.then(build);
      reduced.addEventListener('change', build);
    }

    /* Pause decorative & SVG CSS animations while each section is offscreen */
    if (typeof IntersectionObserver !== 'undefined') {
      for (const secId of ['home', 'about', 'projects', 'contact', 'footer-root']) {
        const sec = document.getElementById(secId);
        if (!sec || sec.dataset.visObserved) continue;
        sec.dataset.visObserved = 'true';
        new IntersectionObserver(entries => {
          const visible = entries[0]?.isIntersecting ?? true;
          sec.classList.toggle('is-offscreen', !visible);
        }, { rootMargin: '120px 0px' }).observe(sec);
      }
    }
  };
})();
