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
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      function build() {
        const viewportWidth = track.parentElement.clientWidth;
        const progress = animation ? (animation.currentTime % animation.effect.getTiming().duration) / animation.effect.getTiming().duration : 0;
        animation?.cancel();
        group.replaceChildren(...originals.map(child => child.cloneNode(true)));
        while (group.getBoundingClientRect().width < viewportWidth + 80) {
          const copies = originals.map(child => {
            const copy = child.cloneNode(true);
            copy.setAttribute('aria-hidden', 'true');
            return copy;
          });
          group.append(...copies);
          if (!group.getBoundingClientRect().width) break;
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
        if (track.parentElement.clientWidth !== previousWidth) build();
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
