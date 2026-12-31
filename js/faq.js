/* Animate native details without losing keyboard or reduced-motion support. */
(() => {
  function initFaq() {
    const root = document.getElementById('faq');
    if (!root || root.dataset.faqInitialized === 'true') return;
    const list = root.querySelector('.faq-list');
    const items = [...root.querySelectorAll('.faq-item')];
    const desired = new WeakMap();
    const animations = new WeakMap();
    const answerAnimations = new WeakMap();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    function reserveListHeight() {
      if (!list || !items.length) return;
      const width = list.getBoundingClientRect().width;
      if (width < 40) return;

      const probeList = list.cloneNode(true);
      probeList.removeAttribute('id');
      probeList.style.cssText =
        'position:fixed !important;visibility:hidden !important;pointer-events:none !important;' +
        `left:-9999px !important;top:0 !important;width:${width}px !important;max-width:${width}px !important;` +
        'min-height:0 !important;height:auto !important;';
      const probeItems = [...probeList.querySelectorAll('.faq-item')];
      probeItems.forEach(el => {
        el.open = false;
        el.style.removeProperty('height');
        el.style.removeProperty('--faq-row-height');
        const ans = el.querySelector('.faq-answer');
        ans?.style.removeProperty('height');
      });
      root.querySelector('.faq-wrap')?.append(probeList);

      const closedHeight = probeList.getBoundingClientRect().height;
      let maxHeight = closedHeight;
      for (const el of probeItems) {
        el.open = true;
        const summary = el.querySelector('summary');
        const ans = el.querySelector('.faq-answer');
        if (summary && ans) {
          const sh = Math.ceil(summary.getBoundingClientRect().height);
          el.style.setProperty('--faq-row-height', sh + 'px');
          ans.style.height = Math.ceil(ans.getBoundingClientRect().height) + 'px';
        }
        maxHeight = Math.max(maxHeight, probeList.getBoundingClientRect().height);
        el.open = false;
        el.style.removeProperty('--faq-row-height');
        ans?.style.removeProperty('height');
      }
      probeList.remove();
      const minH = Math.ceil(maxHeight + 2);
      list.style.minHeight = minH + 'px';
      const extraReserve = Math.max(0, minH - Math.ceil(closedHeight));
      root.style.setProperty('--faq-extra-reserve', extraReserve + 'px');
    }

    function equalizeRows(item) {
      item.style.removeProperty('--faq-row-height');
      const answer = item.querySelector('.faq-answer');
      answer?.style.removeProperty('height');
      if (!item.open) return;
      const summary = item.querySelector('summary');
      if (!summary || !answer) return;
      const height = Math.ceil(summary.getBoundingClientRect().height);
      item.style.setProperty('--faq-row-height', height + 'px');
      answer.style.height = Math.ceil(answer.getBoundingClientRect().height) + 'px';
    }

    function transition(item, expanded) {
      const summary = item.querySelector('summary');
      if (!summary) return;
      desired.set(item, expanded);
      summary.setAttribute('aria-expanded', String(expanded));
      const from = item.getBoundingClientRect().height;
      const answer = item.querySelector('.faq-answer');
      const answerOpacity = answer ? getComputedStyle(answer).opacity : '1';
      const phone = window.matchMedia('(width < 768px), (orientation: landscape) and (width <= 932px) and (height <= 500px) and (pointer: coarse)').matches;
      // Preserve the answer's layout while only its outer clip gets shorter.
      const answerHeight = answer?.getBoundingClientRect().height;
      animations.get(item)?.cancel();
      animations.delete(item);
      answerAnimations.get(item)?.cancel();
      answerAnimations.delete(item);

      // Measure the actual closed card without collapsing the live document.
      // An open summary can be taller because its height matches the answer.
      const probe = item.cloneNode(true);
      probe.open = false;
      probe.removeAttribute('id');
      probe.style.cssText = `position:fixed;visibility:hidden;pointer-events:none;left:0;top:0;width:${item.getBoundingClientRect().width}px;height:auto;`;
      root.querySelector('.faq-list').append(probe);
      const collapsed = probe.getBoundingClientRect().height;
      probe.remove();

      if (reduced.matches || !item.animate) {
        answer?.style.removeProperty('height');
        answer?.style.removeProperty('flex-shrink');
        item.open = expanded;
        equalizeRows(item);
        return;
      }
      // Keep the answer rendered throughout both opening and closing.
      item.open = true;
      if (expanded) equalizeRows(item);
      if (answer) {
        answer.style.height = Math.ceil(expanded ? answer.getBoundingClientRect().height : answerHeight) + 'px';
        answer.style.flexShrink = '0';
      }
      const to = expanded ? item.getBoundingClientRect().height : collapsed;
      const animation = item.animate(
        [{ height: from + 'px' }, { height: to + 'px' }],
        { duration: 420, easing: 'cubic-bezier(.25, .1, .25, 1)', fill: 'both' }
      );
      animations.set(item, animation);
      if (answer) {
        const fade = answer.animate(
          [{ opacity: expanded && from <= collapsed + 1 ? 0 : Number(answerOpacity) }, { opacity: expanded ? 1 : 0 }],
          {
            duration: expanded ? (phone ? 160 : 340) : 240,
            delay: expanded && phone ? 420 : 0,
            easing: 'ease-out',
            fill: 'both'
          }
        );
        answerAnimations.set(item, fade);
        fade.onfinish = () => {
          if (answerAnimations.get(item) !== fade) return;
          if (!desired.get(item)) return;
          answerAnimations.delete(item);
          fade.cancel();
        };
      }
      animation.onfinish = () => {
        if (animations.get(item) !== animation) return;
        item.open = desired.get(item);
        if (!item.open) item.style.removeProperty('--faq-row-height');
        animations.delete(item);
        animation.cancel();
        if (!item.open || !phone) {
          answerAnimations.get(item)?.cancel();
          answerAnimations.delete(item);
        }
        if (answer) {
          if (!item.open) answer.style.removeProperty('height');
          answer.style.removeProperty('flex-shrink');
        }
      };
    }

    for (const item of items) {
      item.open = false;
      desired.set(item, false);
      const summary = item.querySelector('summary');
      if (!summary) continue;
      summary.setAttribute('aria-expanded', 'false');
      summary.addEventListener('click', event => {
        event.preventDefault();
        const expand = !desired.get(item);
        if (expand) {
          for (const other of items) {
            if (other !== item && desired.get(other)) transition(other, false);
          }
        }
        transition(item, expand);
      });
    }
    document.addEventListener('click', event => {
      if (event.target.closest('#faq .faq-item')) return;
      for (const item of items) {
        if (desired.get(item)) transition(item, false);
      }
    });
    root.dataset.faqInitialized = 'true';
    let previousWidth = root.clientWidth;
    let previousVH = window.innerHeight;
    let resizeTimer = 0;
    const scheduleReserve = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = 0;
        requestAnimationFrame(() => {
          items.forEach(equalizeRows);
          reserveListHeight();
        });
      }, 220);
    };
    reserveListHeight();
    new ResizeObserver(() => {
      const nextW = root.clientWidth;
      if (Math.abs(nextW - previousWidth) < 6) return;
      previousWidth = nextW;
      scheduleReserve();
    }).observe(root);
    window.addEventListener('resize', () => {
      const nextW = root.clientWidth;
      const nextH = window.innerHeight;
      if (Math.abs(nextW - previousWidth) < 6 && Math.abs(nextH - previousVH) < 6) return;
      previousWidth = nextW;
      previousVH = nextH;
      scheduleReserve();
    }, { passive: true });
    document.fonts?.ready.then(() => {
      items.forEach(equalizeRows);
      reserveListHeight();
    });
    window.addEventListener('load', reserveListHeight, { once: true });
  }
  window.initFaq = initFaq;
})();
