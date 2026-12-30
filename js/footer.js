/* =========================================================
   FOOTER
   Visitor Counter + WIB Clock + Back Home
   ========================================================= */

(() => {


  /* =======================================================
     01. STORAGE KEYS
     ======================================================= */

  const VISITOR_COUNT_KEY =
    "portfolioVisitorCount";


  const VISITOR_SESSION_KEY =
    "portfolioVisitorCountedSession";



  /* =======================================================
     02. VISITOR COUNTER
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


    let count = 0;


    try {

      const savedCount =
        Number(
          localStorage.getItem(
            VISITOR_COUNT_KEY
          )
        );


      count =
        Number.isFinite(savedCount)
          ? savedCount
          : 0;


      const alreadyCounted =
        sessionStorage.getItem(
          VISITOR_SESSION_KEY
        );


      /*
         Tambah visitor hanya sekali
         dalam satu browser session.
      */

      if (!alreadyCounted) {

        count += 1;


        localStorage.setItem(
          VISITOR_COUNT_KEY,
          String(count)
        );


        sessionStorage.setItem(
          VISITOR_SESSION_KEY,
          "1"
        );

      }


    } catch (error) {

      count = 1;

    }


    visitorCount.textContent =
      String(count);


    /*
       Grammar:
       1 Visitor
       2 Visitors
    */

    if (visitorLabel) {

      visitorLabel.textContent =
        count === 1
          ? "Visitor"
          : "Visitors";

    }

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
    let lastPos = null;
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

    function getTightRect(el) {
      if (el.matches && el.matches(".footer-quote p")) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const rr = range.getBoundingClientRect();
        if (rr.width > 0 && rr.height > 0) return rr;
      }
      return el.getBoundingClientRect();
    }

    function getForbiddenBoxes(footerRect) {
      const boxes = [];
      const pad = 6;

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
            left: (r.left - footerRect.left) - pad,
            top: (r.top - footerRect.top) - pad,
            right: (r.right - footerRect.left) + pad,
            bottom: (r.bottom - footerRect.top) + pad
          });
        });
      });

      /* Keep clear of floating Back Home button where it overlaps footer at page bottom */
      const backHome = document.getElementById("backHome");
      if (backHome) {
        const bhr = backHome.getBoundingClientRect();
        if (bhr.width > 0 && bhr.height > 0) {
          const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          const footerTopAtBottom = footerRect.top - (maxScroll - window.scrollY);
          const relLeft = (bhr.left - footerRect.left) - 10;
          const relRight = (bhr.right - footerRect.left) + 10;
          const relTop = (bhr.top - footerTopAtBottom) - 10;
          const relBottom = (bhr.bottom - footerTopAtBottom) + 10;
          if (relRight > 0 && relLeft < footerRect.width && relBottom > 0 && relTop < footerRect.height) {
            boxes.push({
              left: relLeft,
              top: relTop,
              right: relRight,
              bottom: relBottom
            });
          }
        }
      }

      return boxes;
    }

    function overlapsAny(x, y, size, boxes) {
      const right = x + size;
      const bottom = y + size;
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        if (x < b.right && right > b.left && y < b.bottom && bottom > b.top) {
          return true;
        }
      }
      return false;
    }

    function pickSpot() {
      const footerRect = footer.getBoundingClientRect();
      const W = footerRect.width;
      const H = footerRect.height;
      const G = ghost.offsetWidth || 44;

      if (W < G + 20 || H < G + 16) {
        return { x: 16, y: Math.max(6, H - G - 6) };
      }

      const boxes = getForbiddenBoxes(footerRect);
      const isTallMobile = H >= 200;
      const minX = 14;
      const maxX = Math.max(minX, W - G - 14);
      const minY = isTallMobile ? 12 : 8;
      const maxY = Math.max(minY, H - G - (isTallMobile ? 6 : 8));

      const card = footer.querySelector(".footer-card");
      const cardRect = card ? card.getBoundingClientRect() : null;
      const lowerStartY = cardRect
        ? Math.min(maxY, Math.max(minY, (cardRect.bottom - footerRect.top) + 4))
        : Math.max(minY, H - 58);

      const candidates = [];

      /* On tall mobile footer: 65% varied spots in lower band + 35% open corners.
         On desktop/laptop/tablet: roam freely across all open pockets in the footer. */
      for (let i = 0; i < 140; i++) {
        const useLower = isTallMobile && i < 90;
        const x = minX + Math.random() * (maxX - minX);
        const y = useLower
          ? lowerStartY + Math.random() * Math.max(1, maxY - lowerStartY)
          : minY + Math.random() * (maxY - minY);

        /* Stay clear of the 36px rounded top-left & top-right corners */
        if (y < 24 && (x < 22 || x + G > W - 22)) {
          continue;
        }

        if (!overlapsAny(x, y, G, boxes)) {
          candidates.push({ x: Math.round(x), y: Math.round(y) });
        }
      }

      if (candidates.length > 0) {
        let pool = candidates;

        if (lastPos) {
          const minDist = Math.min(180, Math.max(85, W * 0.22));
          const farAndStaggered = candidates.filter(p => {
            const dx = p.x - lastPos.x;
            const dy = p.y - lastPos.y;
            return Math.hypot(dx, dy) >= minDist && Math.abs(dy) >= 8;
          });

          if (farAndStaggered.length > 0) {
            pool = farAndStaggered;
          } else {
            const farOnly = candidates.filter(
              p => Math.hypot(p.x - lastPos.x, p.y - lastPos.y) >= minDist * 0.55
            );
            if (farOnly.length > 0) {
              pool = farOnly;
            }
          }
        }

        const chosen = pool[Math.floor(Math.random() * pool.length)];
        lastPos = { x: chosen.x, y: chosen.y };
        return lastPos;
      }

      /* Guaranteed non-aligned fallback spots */
      const safeMaxX = Math.max(minX, W - 122 - G);
      const span = Math.max(0, safeMaxX - minX);
      const fallbacks = [
        { x: Math.round(minX + span * 0.06), y: Math.round(maxY - 4) },
        { x: Math.round(minX + span * 0.42), y: Math.round(Math.max(minY, maxY - 22)) },
        { x: Math.round(minX + span * 0.85), y: Math.round(maxY - 10) },
        { x: Math.round(minX + span * 0.22), y: Math.round(Math.max(minY, maxY - 26)) }
      ];

      let nextIdx = Math.floor(Math.random() * fallbacks.length);
      if (lastPos && Math.hypot(fallbacks[nextIdx].x - lastPos.x, fallbacks[nextIdx].y - lastPos.y) < 30) {
        nextIdx = (nextIdx + 1) % fallbacks.length;
      }
      lastPos = fallbacks[nextIdx];
      return lastPos;
    }

    function placeGhost(pos) {
      ghost.classList.remove("is-visible", "is-exiting");
      ghost.classList.add("is-resetting");
      ghost.style.left = `${pos.x}px`;
      ghost.style.top = `${pos.y}px`;
      ghost.dataset.phase = "hidden";
      void ghost.offsetWidth;
      ghost.classList.remove("is-resetting");
    }

    function runCycle() {
      if (!active) {
        return;
      }

      if (document.hidden) {
        timerId = window.setTimeout(runCycle, 1000);
        return;
      }

      const spot = pickSpot();
      placeGhost(spot);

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
            if (!active) return;
            runCycle();
          }, PAUSE_MS);
        }, FADE_OUT_MS);
      }, FADE_IN_MS + WAVE_HOLD_MS);
    }

    function start() {
      if (active) return;
      active = true;
      clearTimer();
      timerId = window.setTimeout(runCycle, 450);
    }

    function stop() {
      active = false;
      clearTimer();
      ghost.classList.remove("is-visible", "is-exiting", "is-resetting");
      ghost.dataset.phase = "idle";
    }

    function handleResize() {
      const nextW = window.innerWidth;
      if (Math.abs(nextW - lastViewportW) < 4) return;
      lastViewportW = nextW;
      if (!active) return;
      clearTimer();
      ghost.classList.remove("is-visible", "is-exiting");
      ghost.classList.add("is-resetting");
      ghost.dataset.phase = "hidden";
      lastPos = null;
      resizeTimerId = window.setTimeout(() => {
        if (!active) return;
        runCycle();
      }, 220);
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