/* =========================================================
   FOOTER
   Visitor Counter + WIB Clock + Back Home
   ========================================================= */

(() => {


  /* =======================================================
     01. STORAGE KEYS
     ======================================================= */

  const VISITOR_COUNT_KEY =
    "portfolioVisitorCount_v2";


  const VISITOR_SESSION_KEY =
    "portfolioVisitorCountedSession_v2";



  /* =======================================================
     02. GLOBAL VISITOR COUNTER (SUPABASE + GRACEFUL FALLBACK)
     ======================================================= */

  function initVisitorCounter() {

    const visitorCount =
      document.getElementById(
        "visitorCount"
      );


    const visitorLabel =
      document.getElementById(
        "visitorLabel"
      );


    if (!visitorCount) {
      return;
    }

    function renderCount(n) {
      const safe = Math.max(0, Number(n) || 0);
      visitorCount.textContent = String(safe);
      if (visitorLabel) {
        visitorLabel.textContent = safe === 1 ? "Visitor" : "Visitors";
      }
    }

    let cachedCount = 0;
    try {
      const saved = Number(localStorage.getItem(VISITOR_COUNT_KEY));
      if (Number.isFinite(saved) && saved > 0) cachedCount = saved;
    } catch {}

    renderCount(cachedCount || 1);

    (async () => {
      if (!window.PortfolioDB) return;
      let alreadyCounted = false;
      try {
        alreadyCounted = Boolean(sessionStorage.getItem(VISITOR_SESSION_KEY));
      } catch {}

      let res;
      if (!alreadyCounted && typeof window.PortfolioDB.incrementVisitorCount === "function") {
        try { sessionStorage.setItem(VISITOR_SESSION_KEY, "1"); } catch {}
        res = await window.PortfolioDB.incrementVisitorCount();
      } else if (typeof window.PortfolioDB.fetchVisitorCount === "function") {
        res = await window.PortfolioDB.fetchVisitorCount();
      }

      if (res && res.ok && Number.isFinite(res.count)) {
        renderCount(res.count);
        try { localStorage.setItem(VISITOR_COUNT_KEY, String(res.count)); } catch {}
      }
    })();

  }



  /* =======================================================
     03. CURRENT WIB TIME
     ======================================================= */

  function getCurrentWIBTime() {

    const formatter =
      new Intl.DateTimeFormat(
        "en-GB",
        {
          timeZone:
            "Asia/Jakarta",

          hour:
            "2-digit",

          minute:
            "2-digit",

          hour12:
            false
        }
      );


    const time =
      formatter.format(
        new Date()
      );


    /*
       22:22
       menjadi
       22.22
    */

    return time.replace(
      ":",
      "."
    );

  }



  /* =======================================================
     04. UPDATE CLOCK
     ======================================================= */

  function updateFooterClock() {

    const footerTime =
      document.getElementById(
        "footerTime"
      );


    if (!footerTime) {
      return;
    }


    footerTime.textContent =
      `${getCurrentWIBTime()} WIB`;

  }



  /* =======================================================
     05. CLOCK INIT
     ======================================================= */

  function initFooterClock() {

    /*
       Cegah interval ganda.
    */

    if (
      window.__portfolioFooterClock
    ) {

      window.clearInterval(
        window.__portfolioFooterClock
      );

    }


    /*
       Tampilkan langsung,
       tidak perlu tunggu interval.
    */

    updateFooterClock();


    /*
       Karena yang ditampilkan hanya menit,
       update setiap 10 detik sudah cukup
       dan tetap terasa realtime.
    */

    window.__portfolioFooterClock =
      window.setInterval(
        updateFooterClock,
        10000
      );

  }



  /* =======================================================
     06. BACK HOME
     ======================================================= */

  function initBackHome() {

    const backHome =
      document.getElementById(
        "backHome"
      );


    if (!backHome) {
      return;
    }


    /*
       Jangan bind ulang.
    */

    if (
      backHome.dataset.footerBound ===
      "true"
    ) {

      return;

    }


    backHome.dataset.footerBound =
      "true";



    /* =====================================================
       VISIBILITY (CACHED + RAF THROTTLED — ZERO THRASH)
       ===================================================== */

    let lastShouldShow = null;
    let visibilityRAF = null;

    function applyVisibility() {
      visibilityRAF = null;

      const shouldShow =
        window.scrollY > 500;

      if (shouldShow === lastShouldShow) {
        return;
      }

      lastShouldShow = shouldShow;

      backHome.classList.toggle(
        "is-hidden",
        !shouldShow
      );
    }

    function updateVisibility() {
      if (visibilityRAF !== null) {
        return;
      }

      visibilityRAF = requestAnimationFrame(
        applyVisibility
      );
    }



    /* =====================================================
       SCROLL LISTENER
       ===================================================== */

    window.addEventListener(
      "scroll",
      updateVisibility,
      {
        passive: true
      }
    );



    /* =====================================================
       CLICK
       ===================================================== */

    backHome.addEventListener(
      "click",
      event => {

        event.preventDefault();

        if (typeof window.portfolioNavigate === "function") {
          window.portfolioNavigate("home");
          return;
        }

        window.scrollTo({
          top: 0,
          left: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth"
        });

      }
    );


    applyVisibility();

  }



  /* =======================================================
     07. ROAMING WAVING GHOST (ALL VIEWPORTS)
     Slow appear -> wave hand -> slow disappear -> 2s pause
     -> reappear at a new non-aligned open spot in footer,
     looping infinitely on Desktop, Laptop, Tablet & Mobile.
     ======================================================= */

  function initFooterMobileGhost() {

    const ghost = document.getElementById("footerMobileGhost");
    const footer = ghost ? ghost.closest(".site-footer") : null;

    if (!ghost || !footer) {
      return;
    }

    if (typeof window.__portfolioFooterGhostStop === "function") {
      window.__portfolioFooterGhostStop();
    }

    const FADE_IN_MS = 1150;
    const WAVE_HOLD_MS = 2300;
    const FADE_OUT_MS = 1150;
    const PAUSE_MS = 2000;

    let timerId = null;
    let resizeTimerId = null;
    let active = false;
    let footerInView = false;
    let footerObserver = null;
    let lastPos = null;
    let zoneBag = [];
    let lastViewportW = window.innerWidth;

    function clearTimer() {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      if (resizeTimerId !== null) {
        window.clearTimeout(resizeTimerId);
        resizeTimerId = null;
      }
    }

    /* Actual opaque ghost pixels inside logo/hantu.gif (480x480 canvas) */
    const VIS_L = 0.125;
    const VIS_T = 0.1125;
    const VIS_R = 0.9417;
    const VIS_B = 0.9229;
    const BOB_UP = 2.6;

    function getTightRect(el) {
      if (el.matches && el.matches(".footer-quote p, .footer-name, .footer-rights")) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const rr = range.getBoundingClientRect();
        if (rr.width > 0 && rr.height > 0) return rr;
      }
      return el.getBoundingClientRect();
    }

    function getForbiddenBoxes(footerRect) {
      const boxes = [];
      const selectors = [
        ".footer-name",
        ".footer-rights",
        ".footer-quote p",
        ".footer-quote cite",
        ".footer-stat"
      ];

      selectors.forEach(sel => {
        footer.querySelectorAll(sel).forEach(el => {
          const r = getTightRect(el);
          if (r.width <= 0 || r.height <= 0) return;
          boxes.push({
            left: (r.left - footerRect.left) - 2,
            top: (r.top - footerRect.top) - 1.5,
            right: (r.right - footerRect.left) + 2,
            bottom: (r.bottom - footerRect.top) + 1.5
          });
        });
      });

      const backHome = document.getElementById("backHome");
      if (backHome) {
        const bhr = backHome.getBoundingClientRect();
        if (bhr.width > 0 && bhr.height > 0) {
          const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          const footerTopAtBottom = footerRect.top - (maxScroll - window.scrollY);
          const relLeft = (bhr.left - footerRect.left) - 6;
          const relRight = (bhr.right - footerRect.left) + 6;
          const relTop = (bhr.top - footerTopAtBottom) - 6;
          const relBottom = (bhr.bottom - footerTopAtBottom) + 6;
          if (relRight > 0 && relLeft < footerRect.width && relBottom > 0 && relTop < footerRect.height) {
            boxes.push({ left: relLeft, top: relTop, right: relRight, bottom: relBottom });
          }
        }
      }

      return boxes;
    }

    function fitsCleanly(x, y, G, W, H, boxes) {
      const vl = x + G * VIS_L;
      const vt = y + G * VIS_T - BOB_UP;
      const vr = x + G * VIS_R;
      const vb = y + G * VIS_B;

      if (vl < 3 || vr > W - 3 || vt < 1 || vb > H - 1) {
        return false;
      }

      /* Stay cleanly inside the 36px top-left & top-right rounded corners */
      const R = 36;
      if (vt < R) {
        if (vl < R) {
          const dx = R - vl;
          const dy = R - vt;
          if (dx * dx + dy * dy > (R - 2) * (R - 2)) return false;
        }
        if (vr > W - R) {
          const dx = vr - (W - R);
          const dy = R - vt;
          if (dx * dx + dy * dy > (R - 2) * (R - 2)) return false;
        }
      }

      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        if (vl < b.right && vr > b.left && vt < b.bottom && vb > b.top) {
          return false;
        }
      }
      return true;
    }

    function discoverOpenZones(W, H, boxes) {
      /* Fine pixel-level scan bucketed into spatial zones across the ENTIRE footer
         so even snug margins (far-left beside UDIN, left/right of TIM BERNERS-LEE,
         below/above Visitor & WIB, far-right margin, plus every wide gap & mobile
         pocket) are discovered with zero overlap and visited fairly */
      const cols = W >= 1000 ? 14 : (W >= 768 ? 9 : 6);
      const rows = H >= 200 ? 6 : (H >= 130 ? 4 : 3);
      const sizes = H < 120 ? [42, 38, 34, 30, 27] : [42, 38, 34, 30];
      const cellW = W / cols;
      const cellH = H / rows;
      const buckets = new Map();

      const stepX = W >= 1000 ? 12 : 8;
      const stepY = 6;

      for (let si = 0; si < sizes.length; si++) {
        const G = sizes[si];
        for (let y = -4; y <= H - G + 6; y += stepY) {
          for (let x = -4; x <= W - G + 6; x += stepX) {
            if (!fitsCleanly(x, y, G, W, H, boxes)) continue;
            const cx = x + G * 0.53;
            const cy = y + G * 0.52;
            const c = Math.max(0, Math.min(cols - 1, Math.floor(cx / cellW)));
            const r = Math.max(0, Math.min(rows - 1, Math.floor(cy / cellH)));
            const key = `${c}:${r}`;
            let b = buckets.get(key);
            if (!b) {
              b = { c, r, bestSize: G, spots: [] };
              buckets.set(key, b);
            }
            /* Keep the largest clean size that fits this bucket */
            if (G === b.bestSize) {
              b.spots.push({ x: Math.round(x), y: Math.round(y), size: G });
            }
          }
        }
      }

      const zones = Array.from(buckets.values());

      /* Fisher-Yates shuffle so every open pocket across the footer is visited fairly */
      for (let i = zones.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = zones[i];
        zones[i] = zones[j];
        zones[j] = tmp;
      }

      return zones;
    }

    function pickSpot() {
      const footerRect = footer.getBoundingClientRect();
      const W = footerRect.width;
      const H = footerRect.height;

      if (W < 60 || H < 40) {
        return { x: 10, y: 6, size: 32 };
      }

      const boxes = getForbiddenBoxes(footerRect);
      if (!zoneBag.length) {
        zoneBag = discoverOpenZones(W, H, boxes);
      }

      const minDist = Math.min(200, Math.max(68, Math.hypot(W, H) * 0.2));

      if (zoneBag.length > 0) {
        let pickIdx = -1;
        for (let i = zoneBag.length - 1; i >= 0; i--) {
          const sample = zoneBag[i].spots[0];
          if (!lastPos || Math.hypot(sample.x - lastPos.x, sample.y - lastPos.y) >= minDist) {
            pickIdx = i;
            break;
          }
        }
        if (pickIdx === -1) {
          pickIdx = zoneBag.length - 1;
        }

        const zone = zoneBag.splice(pickIdx, 1)[0];
        const validNow = zone.spots.filter(s => fitsCleanly(s.x, s.y, s.size, W, H, boxes));
        const pool = validNow.length ? validNow : zone.spots;
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        lastPos = { x: chosen.x, y: chosen.y, size: chosen.size };
        return lastPos;
      }

      lastPos = { x: Math.round(W * 0.25), y: Math.max(4, H - 40), size: 34 };
      return lastPos;
    }

    function placeGhost(pos, onReady) {
      ghost.classList.remove("is-visible", "is-exiting");
      ghost.classList.add("is-resetting");
      ghost.style.setProperty("--ghost-size", `${pos.size}px`);
      ghost.style.left = `${pos.x}px`;
      ghost.style.top = `${pos.y}px`;
      ghost.dataset.phase = "hidden";
      requestAnimationFrame(() => {
        ghost.classList.remove("is-resetting");
        if (onReady) requestAnimationFrame(onReady);
      });
    }

    function runCycle() {
      if (!active || !footerInView) {
        return;
      }

      if (document.hidden) {
        timerId = window.setTimeout(runCycle, 1000);
        return;
      }

      const spot = pickSpot();
      placeGhost(spot, () => {
        if (!active || !footerInView) return;

        /* 1. Slow fade-in + wave hand */
        ghost.classList.add("is-visible");
        ghost.dataset.phase = "visible";

        /* 2. Stay visible waving hand, then slow fade-out */
        timerId = window.setTimeout(() => {
          if (!active) return;
          ghost.classList.remove("is-visible");
          ghost.classList.add("is-exiting");
          ghost.dataset.phase = "exiting";

          /* 3. After slow fade-out completes, wait exact 2 seconds hidden */
          timerId = window.setTimeout(() => {
            if (!active) return;
            ghost.classList.remove("is-exiting");
            ghost.dataset.phase = "pause";

            timerId = window.setTimeout(() => {
              if (!active || !footerInView) return;
              runCycle();
            }, PAUSE_MS);
          }, FADE_OUT_MS);
        }, FADE_IN_MS + WAVE_HOLD_MS);
      });
    }

    function start() {
      if (active) return;
      active = true;
      clearTimer();
      if (typeof IntersectionObserver !== "undefined") {
        footerObserver = new IntersectionObserver(entries => {
          const visible = Boolean(entries[0]?.isIntersecting);
          if (visible === footerInView) return;
          footerInView = visible;
          if (visible) {
            clearTimer();
            timerId = window.setTimeout(runCycle, 350);
          } else {
            clearTimer();
            ghost.classList.remove("is-visible", "is-exiting");
            ghost.dataset.phase = "hidden";
          }
        }, { rootMargin: "140px 0px" });
        footerObserver.observe(footer);
      } else {
        footerInView = true;
        timerId = window.setTimeout(runCycle, 450);
      }
    }

    function stop() {
      active = false;
      footerInView = false;
      clearTimer();
      if (footerObserver) {
        footerObserver.disconnect();
        footerObserver = null;
      }
      ghost.classList.remove("is-visible", "is-exiting", "is-resetting");
      ghost.dataset.phase = "idle";
    }

    function handleResize() {
      const nextW = window.innerWidth;
      if (Math.abs(nextW - lastViewportW) < 12) return;
      lastViewportW = nextW;
      if (!active) return;
      clearTimer();
      ghost.classList.remove("is-visible", "is-exiting");
      ghost.classList.add("is-resetting");
      ghost.dataset.phase = "hidden";
      lastPos = null;
      zoneBag = [];
      if (footerInView) {
        resizeTimerId = window.setTimeout(() => {
          if (!active || !footerInView) return;
          runCycle();
        }, 320);
      }
    }

    window.addEventListener("resize", handleResize, { passive: true });

    window.__portfolioFooterGhostStop = () => {
      stop();
      window.removeEventListener("resize", handleResize);
    };

    start();
  }



  /* =======================================================
     08. INIT FOOTER
     ======================================================= */

  window.initFooter =
    function initFooter() {

      initVisitorCounter();

      initFooterClock();

      initBackHome();

      initFooterMobileGhost();

    };

})();