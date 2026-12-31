/* ============================================================================
   ZOOM-OUT / ULTRAWIDE SIDE-MARGIN ROAMING GHOSTS (G02: 165px, up to 40 slots)
   Activates ONLY when wide empty cream margins open up on left & right of the
   centered content column (e.g. Ctrl - zoom out or ultrawide screens).
   At normal 100% laptop/monitor/tablet/mobile views, stays completely inactive
   (0 DOM nodes, 0 timers, 0 GPU cost).
   ============================================================================ */

(() => {
  const MAX_GHOSTS = 12;
  const MIN_WING_W = 190;
  const TARGET_SIZE = 156;
  const FADE_MS = 1150;
  const STAY_MIN = 2200;
  const STAY_MAX = 3600;
  const HIDE_MIN = 3200;
  const HIDE_MAX = 5200;

  let layer = null;
  let slots = [];
  let resizeTimer = 0;
  let lastBuiltWidth = 0;
  let booted = false;

  const reducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const rand = (min, max) => min + Math.random() * (max - min);

  function clearAll() {
    for (const s of slots) {
      if (s.timer) window.clearTimeout(s.timer);
      if (s.el) s.el.remove();
    }
    slots = [];
    if (layer) {
      layer.remove();
      layer = null;
    }
  }

  function measureZones(mainRoot) {
    const rootRect = mainRoot.getBoundingClientRect();
    const W = rootRect.width;
    const H = mainRoot.scrollHeight;
    if (W <= 0 || H <= 0) return null;

    // Measure actual centered content column edges across mounted sections
    const contentEls = [
      document.querySelector("#about .about-layout"),
      document.querySelector("#projects .shell"),
      document.querySelector("#faq .faq-wrap"),
      document.querySelector("#contact .contact-shell")
    ].filter(Boolean);

    if (!contentEls.length) return null;

    let contentL = Infinity;
    let contentR = -Infinity;
    for (const el of contentEls) {
      const r = el.getBoundingClientRect();
      if (r.width > 100) {
        if (r.left - rootRect.left < contentL) contentL = r.left - rootRect.left;
        if (r.right - rootRect.left > contentR) contentR = r.right - rootRect.left;
      }
    }

    const leftWingW = Math.floor(contentL - 56);
    const rightWingW = Math.floor(W - contentR - 56);
    const wingW = Math.min(leftWingW, rightWingW);

    if (wingW < MIN_WING_W) return null;

    // Scale smoothly up to G02 (165px) as margin widens
    const size = Math.round(Math.min(TARGET_SIZE, Math.max(88, wingW * 0.36)));

    // Detect full-width horizontal green marquee ribbons + navbar clearance
    // (Query ONLY the 2 known ribbons instead of scanning every DOM node!)
    const blockedY = [];
    const nav = document.querySelector("#navbar-root");
    const navH = nav ? Math.ceil(nav.getBoundingClientRect().height) : 84;
    blockedY.push({ t: 0, b: navH + 24 });

    for (const el of mainRoot.querySelectorAll("#home .ticker, #contact .contact-end-marquee")) {
      const r = el.getBoundingClientRect();
      if (r.height > 0) {
        const t = r.top - rootRect.top - 26;
        const b = r.bottom - rootRect.top + 26;
        blockedY.push({ t, b });
      }
    }

    // Also compute extra horizontal guard for Hero PORTFOLIO wordmark
    const heroTitle = document.querySelector("#home .portfolio-title");
    let heroBand = null;
    if (heroTitle) {
      const hr = heroTitle.getBoundingClientRect();
      heroBand = {
        t: hr.top - rootRect.top - 40,
        b: hr.bottom - rootRect.top + 40,
        l: hr.left - rootRect.left - 60,
        r: hr.right - rootRect.left + 60
      };
    }

    const leftBox = { x0: 40, x1: Math.max(40, contentL - 56) };
    const rightBox = { x0: Math.min(W - 40, contentR + 56), x1: W - 40 };

    // Estimate capacity so narrower zoom-outs (e.g. 67%) stay airy and 25%-33% gets full 40 ghosts
    const usableH = Math.max(400, H - navH - 220);
    const wingArea = wingW * usableH;
    const perGhostArea = (size * 1.45) * (size * 1.45);
    const perSideCap = Math.max(2, Math.min(MAX_GHOSTS / 2, Math.floor(wingArea / perGhostArea)));

    return {
      W,
      H,
      size,
      leftBox,
      rightBox,
      blockedY,
      heroBand,
      perSideCount: perSideCap
    };
  }

  function pickSpot(side, zones, activeSlots, ignoreSlot) {
    const box = side === 0 ? zones.leftBox : zones.rightBox;
    const sz = zones.size;
    if (box.x1 - box.x0 < sz + 10) return null;

    const minY = 96;
    const maxY = Math.max(minY + sz + 10, zones.H - sz - 56);
    const minDist = sz * 1.12 + 24;

    for (let attempt = 0; attempt < 90; attempt++) {
      const x = box.x0 + Math.random() * (box.x1 - box.x0 - sz);
      const y = minY + Math.random() * (maxY - minY);

      if (zones.blockedY.some(b => y + sz > b.t && y < b.b)) continue;

      if (
        zones.heroBand &&
        y + sz > zones.heroBand.t &&
        y < zones.heroBand.b &&
        x + sz > zones.heroBand.l &&
        x < zones.heroBand.r
      ) {
        continue;
      }

      const cx = x + sz * 0.5;
      const cy = y + sz * 0.5;
      let overlaps = false;
      for (const other of activeSlots) {
        if (other === ignoreSlot || !other.hasPos) continue;
        if (other.side !== side) continue;
        const dist = Math.hypot(cx - other.cx, cy - other.cy);
        if (dist < minDist) {
          overlaps = true;
          break;
        }
      }
      if (!overlaps) {
        return { x: Math.round(x), y: Math.round(y), cx, cy };
      }
    }
    return null;
  }

  function rebuild() {
    clearAll();
    if (reducedMotion()) return;

    const mainRoot = document.getElementById("main-root");
    if (!mainRoot) return;

    const zones = measureZones(mainRoot);
    if (!zones) return;

    layer = document.createElement("div");
    layer.id = "margin-ghosts-layer";
    layer.className = "margin-ghosts-layer";
    layer.setAttribute("aria-hidden", "true");
    mainRoot.appendChild(layer);

    const totalPerSide = zones.perSideCount;
    for (let side = 0; side < 2; side++) {
      for (let i = 0; i < totalPerSide; i++) {
        const img = document.createElement("img");
        img.src = "logo/hantu.gif";
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        img.draggable = false;
        img.className = "margin-ghost-item";
        img.style.width = zones.size + "px";
        img.style.height = zones.size + "px";
        layer.appendChild(img);

        const slot = {
          side,
          el: img,
          timer: 0,
          hasPos: false,
          cx: 0,
          cy: 0
        };
        slots.push(slot);
      }
    }

    const startSlotCycle = (slot, initialDelay) => {
      const schedule = (fn, ms) => {
        slot.timer = window.setTimeout(fn, ms);
      };

      const stepShow = () => {
        if (!layer || !slot.el.isConnected) return;
        if (document.hidden || document.documentElement.classList.contains("is-resizing")) {
          schedule(stepShow, rand(700, 1400));
          return;
        }

        const spot = pickSpot(slot.side, zones, slots, slot);
        if (!spot) {
          schedule(stepShow, rand(1200, 2400));
          return;
        }

        slot.hasPos = true;
        slot.cx = spot.cx;
        slot.cy = spot.cy;

        const flip = Math.random() > 0.5 ? -1 : 1;
        slot.el.style.left = spot.x + "px";
        slot.el.style.top = spot.y + "px";
        slot.el.style.setProperty("--mg-flip", String(flip));

        // Ensure clean hidden start frame without forcing synchronous layout reflow
        slot.el.classList.remove("is-visible", "is-leaving");
        requestAnimationFrame(() => {
          if (!layer || !slot.el.isConnected) return;
          requestAnimationFrame(() => {
            if (!layer || !slot.el.isConnected) return;
            slot.el.classList.add("is-visible");
          });
        });

        const stayMs = rand(STAY_MIN, STAY_MAX);
        schedule(() => {
          if (!layer || !slot.el.isConnected) return;
          slot.el.classList.remove("is-visible");
          slot.el.classList.add("is-leaving");

          schedule(() => {
            if (!layer || !slot.el.isConnected) return;
            slot.el.classList.remove("is-leaving");
            slot.hasPos = false;

            // Completely hidden for random 3s - 5s before reappearing at a new spot
            schedule(stepShow, rand(HIDE_MIN, HIDE_MAX));
          }, FADE_MS + 60);
        }, FADE_MS + stayMs);
      };

      schedule(stepShow, initialDelay);
    };

    // Completely random independent wake-up times across all slots (0.2s - 5.2s)
    for (const slot of slots) {
      startSlotCycle(slot, rand(200, 5200));
    }
  }

  function scheduleRebuild() {
    const nextW = window.innerWidth;
    if (lastBuiltWidth && Math.abs(nextW - lastBuiltWidth) < 24) return;
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resizeTimer = 0;
      lastBuiltWidth = window.innerWidth;
      rebuild();
    }, 380);
  }

  function boot() {
    if (booted) return;
    const mainRoot = document.getElementById("main-root");
    if (!mainRoot || !document.querySelector("#contact .contact-shell")) return;
    booted = true;
    lastBuiltWidth = window.innerWidth;
    rebuild();
    window.addEventListener("resize", scheduleRebuild, { passive: true });
  }

  function observeMount() {
    boot();
    if (booted) return;
    const root = document.getElementById("main-root");
    if (!root) return;
    const mo = new MutationObserver(() => {
      boot();
      if (booted) mo.disconnect();
    });
    mo.observe(root, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", observeMount, { once: true });
  } else {
    observeMount();
  }
})();
