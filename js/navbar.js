
/* =========================================================
   UDIN SAIPUDIN — DATA ANALYSIS PORTFOLIO
   NAVBAR — FINAL SECTION POSITIONING

   SECTIONS:
   01. HOME
   02. ABOUT
   03. PROJECTS
   04. FAQ
   05. CONTACT

   Dashboard Gallery removed.

   Desktop destinations follow the visible navbar and section landmarks.
   Small screens retain a readable heading offset below the navigation.
   ========================================================= */

(() => {
  "use strict";

  /* =====================================================
     01. SECTION IDS
     ===================================================== */

  const SECTION_IDS = [
    "home",
    "about",
    "projects",
    "faq",
    "contact"
  ];

  /* =====================================================
     02. VISUAL POSITION CONFIGURATION
     ===================================================== */

  const SECTION_VIEW = {
    about: {
      selectors: [
        ".about-name",
        ".intro-block .about-name",
        "h1"
      ],
      top: 163
    },

    projects: {
      selectors: [
        ".projects-title",
        ".projects-heading h2",
        ".project-heading h2",
        ".section-title",
        "h1",
        "h2"
      ],
      top: 190
    },

    faq: {
      selectors: [
        ".faq-heading h2",
        ".faq-heading",
        "h2"
      ],
      top: 155
    }
  };

  /* =====================================================
     03. STATE
     ===================================================== */

  let scrollRAF = null;

  let navigationLocked = false;

  let navigationUnlockTimer = null;

  let settleTimer1 = null;
  let settleTimer2 = null;
  let settleTimer3 = null;

  let initializedRoot = null;
  let currentActiveId = null;
  let isScrolledState = null;

  function syncScrolledState() {
    const scrolled = window.scrollY > 24;
    if (scrolled === isScrolledState) return;
    isScrolledState = scrolled;
    document.documentElement.classList.toggle("is-scrolled", scrolled);
  }

  /* Cached section positions so scroll handler does ZERO DOM layout reads */
  let metricsCache = null;
  let metricsRAF = null;

  function refreshMetricsCache() {
    metricsRAF = null;
    const navRoot = getNavbarRoot();
    if (navRoot) {
      const rootH = Math.ceil(navRoot.getBoundingClientRect().height);
      if (rootH > 0) {
        document.documentElement.style.setProperty("--nav-actual-h", rootH + "px");
      }
    }
    const navbar = getNavbarElement();
    const navRect = navbar ? navbar.getBoundingClientRect() : null;
    const refOffset = navRect ? Math.max(100, navRect.bottom + 25) : 130;
    const scrollY = window.scrollY;
    const maxScroll = Math.max(0, getDocumentHeight() - window.innerHeight);
    const tops = [];
    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) {
        tops.push({ id, top: el.getBoundingClientRect().top + scrollY });
      }
    }
    metricsCache = { refOffset, maxScroll, tops };
  }

  function scheduleMetricsRefresh() {
    if (metricsRAF !== null) return;
    metricsRAF = requestAnimationFrame(refreshMetricsCache);
  }

  /* =====================================================
     04. NAVBAR ROOT
     ===================================================== */

  function getNavbarRoot() {
    return document.getElementById(
      "navbar-root"
    );
  }

  /* =====================================================
     05. NAVBAR ELEMENT
     ===================================================== */

  function getNavbarElement() {
    const root = getNavbarRoot();

    if (!root) {
      return null;
    }

    return (
      root.querySelector("nav") ||
      root.querySelector(".navbar") ||
      root.querySelector(".nav-shell") ||
      root.querySelector(".navbar-shell") ||
      root.querySelector(".nav-container") ||
      root.firstElementChild
    );
  }

  /* =====================================================
     06. DOCUMENT HEIGHT
     ===================================================== */

  function getDocumentHeight() {
    return Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
      document.documentElement.offsetHeight,
      document.body.offsetHeight,
      document.documentElement.clientHeight,
      document.body.clientHeight
    );
  }

  /* =====================================================
     07. MAXIMUM SCROLL
     ===================================================== */

  function getMaximumScrollTop() {
    return Math.max(
      0,
      getDocumentHeight() - window.innerHeight
    );
  }

  /* =====================================================
     08. ABSOLUTE ELEMENT TOP
     ===================================================== */

  function getAbsoluteTop(element) {
    if (!element) {
      return 0;
    }

    const rect = element.getBoundingClientRect();

    return window.scrollY + rect.top;
  }

  /* =====================================================
     09. CLAMP SCROLL
     ===================================================== */

  function clampScroll(value) {
    return Math.min(
      Math.max(0, Math.round(value)),
      getMaximumScrollTop()
    );
  }

  /* =====================================================
     10. FIND VISUAL ANCHOR
     ===================================================== */

  function findAnchor(section, selectors) {
    if (!section || !selectors) {
      return section;
    }

    for (const selector of selectors) {
      const element = section.querySelector(selector);

      if (element) {
        return element;
      }
    }

    return section;
  }

  /* =====================================================
     11. VISUAL SECTION DESTINATION
     ===================================================== */

  function getVisualDestination(targetId) {
    const section = document.getElementById(
      targetId
    );

    if (!section) {
      return null;
    }

    const config = SECTION_VIEW[targetId];
    const navbar = getNavbarRoot()?.querySelector('.nav-pill') || getNavbarElement();
    const navbarRect = navbar?.getBoundingClientRect();
    const navbarBottom = navbarRect?.bottom || 0;
    const visibleOffset = Math.max(0, navbarBottom) + 16;

    if (window.matchMedia('(min-width: 768px) and (height > 500px), (width > 932px), (min-width: 768px) and (pointer: fine)').matches && navbarRect) {
      if (targetId === 'about') {
        return clampScroll(getAbsoluteTop(section));
      }
      if (targetId === 'contact') {
        const contactShell = section.querySelector('.contact-shell') || section;
        return clampScroll(getAbsoluteTop(contactShell) - navbarBottom - 26);
      }
      if (targetId === 'projects' || targetId === 'faq') {
        const anchor = findAnchor(section, SECTION_VIEW[targetId].selectors);
        const gap = targetId === 'projects' ? 24 : 44;
        return clampScroll(getAbsoluteTop(anchor) - navbarBottom - gap);
      }
    }

    if (targetId === 'about') {
      return clampScroll(getAbsoluteTop(section));
    }

    if (!config) {
      return clampScroll(
        getAbsoluteTop(section) - visibleOffset
      );
    }

    const anchor = findAnchor(
      section,
      config.selectors
    );

    const anchorTop = getAbsoluteTop(anchor);

    return clampScroll(
      anchorTop - Math.max(config.top, visibleOffset)
    );
  }

  /* =====================================================
     12. GET DESTINATION
     ===================================================== */

  function getDestination(targetId) {
    if (targetId === "home") {
      return 0;
    }

    return getVisualDestination(targetId);
  }

  /* =====================================================
     13. ACTIVE LINK
     ===================================================== */

  function setActiveLink(targetId) {
    if (targetId === currentActiveId) {
      return;
    }

    const root = getNavbarRoot();

    if (!root) {
      return;
    }

    currentActiveId = targetId;

    const modal = document.getElementById("mobile-nav-modal");
    const links = [
      ...root.querySelectorAll('a[href^="#"]'),
      ...(modal ? modal.querySelectorAll('.mobile-nav-links a[href^="#"]') : [])
    ];

    links.forEach(link => {
      const href = link.getAttribute("href");

      const active = href === `#${targetId}`;

      link.classList.toggle(
        "active",
        active
      );

      link.classList.toggle(
        "is-active",
        active
      );

      if (active) {
        link.setAttribute(
          "aria-current",
          "page"
        );
      } else {
        link.removeAttribute(
          "aria-current"
        );
      }
    });
  }

  /* =====================================================
     14. CLEAR SETTLE TIMERS
     ===================================================== */

  function clearSettleTimers() {
    if (settleTimer1) {
      clearTimeout(settleTimer1);
      settleTimer1 = null;
    }

    if (settleTimer2) {
      clearTimeout(settleTimer2);
      settleTimer2 = null;
    }

    if (settleTimer3) {
      clearTimeout(settleTimer3);
      settleTimer3 = null;
    }
  }

  /* =====================================================
     15. EXACT POSITION CORRECTION
     ===================================================== */

  function settlePosition(targetId) {
    const destination = getDestination(
      targetId
    );

    if (destination === null) {
      return;
    }

    const difference = Math.abs(
      window.scrollY - destination
    );

    if (difference <= 2) {
      return;
    }

    window.scrollTo({
      top: destination,
      left: 0,
      behavior: "auto"
    });
  }

  /* =====================================================
     16. SMOOTH SCROLL (ZERO MID-FLIGHT HARD SNAPPING)
     ===================================================== */

  let scrollEndHandler = null;

  function clearScrollEndListener() {
    if (scrollEndHandler) {
      window.removeEventListener("scrollend", scrollEndHandler);
      scrollEndHandler = null;
    }
  }

  function scrollToTarget(targetId) {
    const destination = getDestination(
      targetId
    );

    if (destination === null) {
      console.warn(
        `Navigation target #${targetId} not found.`
      );

      return;
    }

    clearSettleTimers();
    clearScrollEndListener();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
      top: destination,
      left: 0,
      behavior: reducedMotion ? "auto" : "smooth"
    });

    /* Home always lands cleanly at y=0; no post-scroll snap needed.
       For other sections, only unlock once native smooth scroll finishes
       so mobile scroll-up/down animations are never cut mid-flight. */
    const finishNavigation = () => {
      clearSettleTimers();
      clearScrollEndListener();
      if (navigationUnlockTimer) {
        clearTimeout(navigationUnlockTimer);
        navigationUnlockTimer = null;
      }
      navigationLocked = false;
      refreshMetricsCache();
      syncScrolledState();
      updateActiveSection();
    };

    if ("onscrollend" in window) {
      scrollEndHandler = finishNavigation;
      window.addEventListener("scrollend", scrollEndHandler, { once: true });
    }

    settleTimer1 = window.setTimeout(finishNavigation, 1100);
  }

  /* =====================================================
     17. LOCK ACTIVE STATE WHILE NAVIGATING
     ===================================================== */

  function lockNavigation() {
    navigationLocked = true;

    if (navigationUnlockTimer) {
      clearTimeout(
        navigationUnlockTimer
      );
    }

    navigationUnlockTimer = window.setTimeout(
      () => {
        navigationLocked = false;
        updateActiveSection();
      },
      1200
    );
  }

  /* =====================================================
     18. NAVIGATE TO SECTION
     ===================================================== */

  function navigateTo(targetId) {
    if (!SECTION_IDS.includes(targetId)) {
      return;
    }

    if (!document.getElementById(targetId)) {
      console.warn(
        `Navigation target #${targetId} not found.`
      );

      return;
    }

    closeMobileMenu();

    setActiveLink(targetId);

    lockNavigation();

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollToTarget(targetId);
      });
    });
  }

  /* =====================================================
     19. HANDLE NAV CLICK
     ===================================================== */

  function handleNavClick(event) {
    const link = event.currentTarget;

    const href = link.getAttribute(
      "href"
    );

    if (!href || !href.startsWith("#")) {
      return;
    }

    const targetId = href.substring(1);

    if (!SECTION_IDS.includes(targetId)) {
      return;
    }

    event.preventDefault();

    navigateTo(targetId);
  }

  /* =====================================================
     20. NAVBAR REFERENCE LINE
     ===================================================== */

  function getReferenceLine() {
    const navbar = getNavbarElement();

    if (!navbar) {
      return 130;
    }

    const rect = navbar.getBoundingClientRect();

    return Math.max(
      100,
      rect.bottom + 25
    );
  }

  /* =====================================================
     21. ACTIVE SECTION DURING MANUAL SCROLL
         Pure arithmetic on cached metrics — ZERO layout reads!
     ===================================================== */

  function updateActiveSection() {
    if (navigationLocked) {
      return;
    }

    if (!metricsCache) {
      refreshMetricsCache();
    }

    const currentScroll = window.scrollY;

    /* HOME */

    if (currentScroll <= 25) {
      syncScrolledState();
    setActiveLink("home");
      return;
    }

    /* CONTACT */

    if (metricsCache.maxScroll - currentScroll <= 80) {
      setActiveLink("contact");
      return;
    }

    /* OTHER SECTIONS */

    const threshold = currentScroll + metricsCache.refOffset;

    let activeId = "home";

    for (let i = 0; i < metricsCache.tops.length; i++) {
      if (metricsCache.tops[i].top <= threshold) {
        activeId = metricsCache.tops[i].id;
      }
    }

    setActiveLink(activeId);
  }

  /* =====================================================
     22. WINDOW SCROLL HANDLER
     ===================================================== */

  function handleWindowScroll() {
    if (scrollRAF !== null) {
      return;
    }

    scrollRAF = requestAnimationFrame(() => {
      scrollRAF = null;
      syncScrolledState();
      if (!navigationLocked) {
        updateActiveSection();
      }
    });
  }

  function cancelProgrammaticScroll() {
    if (!navigationLocked && !settleTimer1 && !settleTimer2 && !settleTimer3 && !scrollEndHandler) {
      return;
    }
    clearSettleTimers();
    clearScrollEndListener();
    if (navigationUnlockTimer) {
      clearTimeout(navigationUnlockTimer);
      navigationUnlockTimer = null;
    }
    navigationLocked = false;
  }

  /* =====================================================
     23. RESIZE HANDLER (IGNORE iOS ADDRESS BAR HEIGHT NOISE)
     ===================================================== */

  let lastResizeWidth = window.innerWidth;
  let resizeTimer = 0;

  function handleWindowResize() {
    const nextWidth = window.innerWidth;
    if (Math.abs(nextWidth - lastResizeWidth) < 2) {
      return;
    }
    lastResizeWidth = nextWidth;
    closeMobileMenu();
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resizeTimer = 0;
      scheduleMetricsRefresh();
      syncScrolledState();
      if (!navigationLocked) {
        requestAnimationFrame(updateActiveSection);
      }
    }, 140);
  }

  /* =====================================================
     23B. MOBILE D-SHAPED POPUP MENU CONTROLLER
     ===================================================== */

  function openMobileMenu() {
    const modal = document.getElementById("mobile-nav-modal");
    const toggle = document.querySelector("#navbar-root .mobile-menu-toggle");
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    toggle?.setAttribute("aria-expanded", "true");
    toggle?.setAttribute("aria-label", "Close navigation menu");
  }

  function closeMobileMenu() {
    const modal = document.getElementById("mobile-nav-modal");
    const toggle = document.querySelector("#navbar-root .mobile-menu-toggle");
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    toggle?.setAttribute("aria-expanded", "false");
    toggle?.setAttribute("aria-label", "Open navigation menu");
  }

  function initMobileMenu(root) {
    const toggle = root.querySelector(".mobile-menu-toggle");
    let modal = root.querySelector("#mobile-nav-modal") || document.getElementById("mobile-nav-modal");
    if (!toggle || !modal) return;

    /* Mount modal directly on document.body so fixed navbar transforms/containment never clip it */
    if (modal.parentElement !== document.body) {
      document.querySelectorAll("body > #mobile-nav-modal").forEach(el => {
        if (el !== modal) el.remove();
      });
      document.body.appendChild(modal);
    }

    /* Sync Resume link URL with desktop Resume link */
    const desktopResume = root.querySelector(".resume-link");
    const mobileResume = modal.querySelector(".mobile-nav-resume");
    if (desktopResume && mobileResume) {
      const href = desktopResume.getAttribute("href");
      if (href) mobileResume.setAttribute("href", href);
      if (desktopResume.getAttribute("target")) {
        mobileResume.setAttribute("target", desktopResume.getAttribute("target"));
      }
      if (desktopResume.getAttribute("rel")) {
        mobileResume.setAttribute("rel", desktopResume.getAttribute("rel"));
      }
    }

    if (modal.dataset.menuBound === "true") return;
    modal.dataset.menuBound = "true";

    toggle.addEventListener("click", () => {
      if (modal.classList.contains("is-open")) closeMobileMenu();
      else openMobileMenu();
    });

    modal.querySelectorAll("[data-mobile-nav-close]").forEach(el => {
      el.addEventListener("click", closeMobileMenu);
    });

    modal.querySelectorAll('.mobile-nav-links a[href^="#"]').forEach(link => {
      link.addEventListener("click", event => {
        const href = link.getAttribute("href");
        const targetId = href ? href.substring(1) : "";
        if (!SECTION_IDS.includes(targetId)) return;
        event.preventDefault();
        closeMobileMenu();
        navigateTo(targetId);
      });
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMobileMenu();
    });
  }

  /* =====================================================
     24. INIT NAVBAR
     ===================================================== */

  function initNavbar() {
    const root = getNavbarRoot();

    if (!root) {
      return;
    }

    const links = root.querySelectorAll(
      'a[href^="#"]'
    );

    if (!links.length) {
      return;
    }

    /*
       Avoid listener duplication even if
       initNavbar() runs more than once.
    */

    if (initializedRoot === root) {
      return;
    }

    initializedRoot = root;

    /* NAVIGATION LINKS */

    links.forEach(link => {
      const href = link.getAttribute(
        "href"
      );

      if (!href || !href.startsWith("#")) {
        return;
      }

      const targetId = href.substring(1);

      if (!SECTION_IDS.includes(targetId)) {
        return;
      }

      link.addEventListener(
        "click",
        handleNavClick
      );
    });

    /* MANUAL SCROLL */

    window.addEventListener(
      "scroll",
      handleWindowScroll,
      { passive: true }
    );

    window.addEventListener(
      "touchstart",
      cancelProgrammaticScroll,
      { passive: true }
    );

    window.addEventListener(
      "wheel",
      cancelProgrammaticScroll,
      { passive: true }
    );

    /* RESIZE */

    window.addEventListener(
      "resize",
      handleWindowResize,
      { passive: true }
    );

    root.dataset.navbarInitialized = "true";

    /* Keep section top cache updated if FAQ/About height changes */
    refreshMetricsCache();
    document.fonts?.ready.then(scheduleMetricsRefresh);
    const mainRoot = document.getElementById("main-root");
    if (mainRoot && typeof ResizeObserver !== "undefined") {
      let lastH = mainRoot.offsetHeight;
      new ResizeObserver(() => {
        const nextH = mainRoot.offsetHeight;
        if (Math.abs(nextH - lastH) > 4) {
          lastH = nextH;
          scheduleMetricsRefresh();
        }
      }).observe(mainRoot);
    }

    /* Wire mobile d-shaped popup menu */
    initMobileMenu(root);

    /* Wire mobile Hero CTA (#projects) to same smooth navigation */
    const heroCta = document.querySelector("#home .hero-mobile-cta[href='#projects']");
    if (heroCta && !heroCta.dataset.navBound) {
      heroCta.dataset.navBound = "true";
      heroCta.addEventListener("click", event => {
        event.preventDefault();
        navigateTo("projects");
      });
    }

    syncScrolledState();
    updateActiveSection();

    console.log(
      "Navbar visual navigation ready."
    );
  }

  /* =====================================================
     25. EXPOSE TO APP
     ===================================================== */

  window.initNavbar = initNavbar;

  window.syncNavbarState = function() {
    refreshMetricsCache();
    syncScrolledState();
    updateActiveSection();
  };

  /* =====================================================
     26. GLOBAL PROGRAMMATIC NAVIGATION
     ===================================================== */

  window.portfolioNavigate = function(targetId) {
    navigateTo(targetId);
  };

})();
