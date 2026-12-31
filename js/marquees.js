/* Two identical, viewport-filling sequences make each loop visually seamless.
   Offscreen marquees & hero scroll hints pause automatically via IntersectionObserver
   to keep mobile scrolling smooth at 60-120fps. */
(() => {
  window.initMarquees = () => {
    for (const selector of ['#home .ticker-track', '#contact .contact-end-track']) {
      const track = document.querySelector(selector);
      if (!track || track.dataset.loopReady) continue;
      track.dataset.loopReady = 'true';
      const group = track.firstElementChild;
      if (!group) continue;
      const originals = [...group.children].map(child => child.cloneNode(true));
      let animation;
      let previousWidth = 0;
      let isInView = true;
      let rebuildTimer = 0;
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      function build() {
        const viewportWidth = track.parentElement.clientWidth;
        if (!viewportWidth) return;
        const progress = animation ? (animation.currentTime % animation.effect.getTiming().duration) / animation.effect.getTiming().duration : 0;
        animation?.cancel();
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
          animation = track.animate([{ transform: 'translateX(0)' }, { transform: `translateX(-${distance}px)` }], { duration, iterations: Infinity, easing: 'linear' });
          animation.currentTime = progress * duration;
          if (!isInView) animation.pause();
        }
        previousWidth = viewportWidth;
      }
      build();
      if (typeof IntersectionObserver !== 'undefined') {
        new IntersectionObserver(entries => {
          isInView = entries[0]?.isIntersecting ?? true;
          if (!animation) return;
          if (isInView) animation.play();
          else animation.pause();
        }, { rootMargin: '120px 0px' }).observe(track.parentElement);
      }
      new ResizeObserver(() => {
        const nextW = track.parentElement.clientWidth;
        if (Math.abs(nextW - previousWidth) < 8) return;
        if (rebuildTimer) window.clearTimeout(rebuildTimer);
        rebuildTimer = window.setTimeout(() => {
          rebuildTimer = 0;
          build();
        }, 180);
      }).observe(track.parentElement);
      document.fonts?.ready.then(build);
      reduced.addEventListener('change', build);
    }

    /* Pause decorative CSS animations while each section is offscreen */
    if (typeof IntersectionObserver !== 'undefined') {
      for (const secId of ['home', 'about', 'contact']) {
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
