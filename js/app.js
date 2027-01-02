
/* =========================================================
   UDIN SAIPUDIN — DATA ANALYSIS PORTFOLIO
   APP.JS — MODULAR LOADER

   Sections:
   01. Home
   02. About
   03. Projects
   04. FAQ
   05. Contact

   Dashboard Gallery removed.
   Always starts from Home on initial load.
   ========================================================= */

(() => {
  "use strict";

  /* =====================================================
     01. DISABLE BROWSER SCROLL RESTORATION & MOBILE PINCH ZOOM
     ===================================================== */

  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  /* Lock Safari/iOS pinch-to-zoom gestures on mobile without affecting 1-finger scroll */
  const preventPinch = event => {
    if (window.matchMedia("(max-width: 767px), (orientation: landscape) and (max-width: 932px) and (max-height: 500px) and (pointer: coarse)").matches) {
      event.preventDefault();
    }
  };
  document.addEventListener("gesturestart", preventPinch, { passive: false });
  document.addEventListener("gesturechange", preventPinch, { passive: false });
  document.addEventListener("gestureend", preventPinch, { passive: false });

  /* Lock initial mobile viewport height in static px so iOS Chrome / Safari
     address bar collapse/expand NEVER elongates or jumps #home during scroll.
     Only refreshes when viewport WIDTH changes (e.g. device rotation). */
  let lockedMobileWidth = 0;
  function syncLockedMobileHeight() {
    const w = window.innerWidth;
    if (Math.abs(w - lockedMobileWidth) < 2) return;
    lockedMobileWidth = w;
    document.documentElement.style.setProperty("--mobile-vh", window.innerHeight + "px");
  }
  syncLockedMobileHeight();
  window.addEventListener("resize", syncLockedMobileHeight, { passive: true });
  window.addEventListener("orientationchange", () => {
    lockedMobileWidth = 0;
    window.setTimeout(syncLockedMobileHeight, 120);
  }, { passive: true });

  /* =====================================================
     02. REMOVE OLD HASH
     ===================================================== */

  if (window.location.hash) {
    history.replaceState(
      null,
      "",
      window.location.pathname +
      window.location.search
    );
  }

  /* =====================================================
     03. SECTION FILES

     Dashboard Gallery has been removed.
     ===================================================== */

  const sectionFiles = [
    {
      id: "home",
      file: "sections/home.html"
    },
    {
      id: "about",
      file: "sections/about.html"
    },
    {
      id: "projects",
      file: "sections/projects.html"
    },
    {
      id: "faq",
      file: "sections/faq5.html"
    },
    {
      id: "contact",
      file: "sections/contact.html?v=20261231-norewrite"
    }
  ];

  /* =====================================================
     04. SESSION VIEW STATE (RESTORE ON REFRESH, HOME ON FRESH VISIT)
     ===================================================== */

  const VIEW_STATE_KEY = "portfolioViewState_v1";
  const isReturningSession = document.documentElement.classList.contains("intro-skip");

  function readSavedViewState() {
    try {
      const raw = sessionStorage.getItem(VIEW_STATE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  const pendingRestore = isReturningSession ? readSavedViewState() : null;
  if (!isReturningSession) {
    try { sessionStorage.removeItem(VIEW_STATE_KEY); } catch (_) {}
  }

  let restoreFinished = false;
  let currentViewState = pendingRestore
    ? {
        scrollY: Number(pendingRestore.scrollY) || 0,
        sectionId: pendingRestore.sectionId || "home",
        sectionOffset: Number(pendingRestore.sectionOffset) || 0,
        projectIndex: Number(pendingRestore.projectIndex) || 0,
        modal: pendingRestore.modal && pendingRestore.modal.open ? { ...pendingRestore.modal } : null
      }
    : {
        scrollY: 0,
        sectionId: "home",
        sectionOffset: 0,
        projectIndex: 0,
        modal: null
      };

  function persistViewState(force = false) {
    if (!restoreFinished && !force) return;
    try {
      sessionStorage.setItem(VIEW_STATE_KEY, JSON.stringify(currentViewState));
    } catch (_) {}
  }

  function captureScrollState() {
    if (!restoreFinished) return;
    const scrollY = Math.max(0, Math.round(window.scrollY));
    let sectionId = "home";
    let sectionOffset = 0;

    if (scrollY > 25) {
      const threshold = scrollY + 140;
      for (const { id } of sectionFiles) {
        const el = document.getElementById(id);
        if (!el) continue;
        const secTop = Math.round(el.getBoundingClientRect().top + scrollY);
        if (secTop <= threshold) {
          sectionId = id;
          sectionOffset = Math.round(scrollY - secTop);
        }
      }
    }

    currentViewState.scrollY = scrollY;
    currentViewState.sectionId = sectionId;
    currentViewState.sectionOffset = sectionOffset;
    persistViewState();
  }

  window.portfolioSession = {
    getSavedProjectIndex() {
      return pendingRestore && Number.isFinite(Number(pendingRestore.projectIndex))
        ? Number(pendingRestore.projectIndex)
        : 0;
    },
    saveProjectIndex(idx) {
      if (!restoreFinished) return;
      currentViewState.projectIndex = Math.max(0, Number(idx) || 0);
      persistViewState();
    }
  };

  let userTouchedPage = false;
  const markUserInteracted = () => { userTouchedPage = true; };
  window.addEventListener("touchstart", markUserInteracted, { once: true, passive: true });
  window.addEventListener("wheel", markUserInteracted, { once: true, passive: true });
  window.addEventListener("pointerdown", markUserInteracted, { once: true, passive: true });
  window.addEventListener("keydown", e => {
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Space", "Home", "End"].includes(e.key)) {
      userTouchedPage = true;
    }
  }, { passive: true });

  function jumpScrollInstant(y) {
    const htmlEl = document.documentElement;
    const prevBehavior = htmlEl.style.scrollBehavior;
    htmlEl.style.scrollBehavior = "auto";
    window.scrollTo(0, y);
    htmlEl.scrollTop = y;
    document.body.scrollTop = y;
    htmlEl.style.scrollBehavior = prevBehavior;
  }

  function applyInitialPosition(allowWhenModalOpen = false) {
    if (userTouchedPage) return;
    if (!allowWhenModalOpen && document.body.classList.contains("case-study-open")) return;

    if (!pendingRestore) {
      jumpScrollInstant(0);
      return;
    }

    let targetY = Math.max(0, Number(pendingRestore.scrollY) || 0);
    if (pendingRestore.sectionId && pendingRestore.sectionId !== "home") {
      const secEl = document.getElementById(pendingRestore.sectionId);
      if (secEl && Number.isFinite(Number(pendingRestore.sectionOffset))) {
        const secTop = Math.round(secEl.getBoundingClientRect().top + window.scrollY);
        targetY = secTop + Number(pendingRestore.sectionOffset);
      }
    }

    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    targetY = Math.max(0, Math.min(Math.round(targetY), maxScroll));
    jumpScrollInstant(targetY);
    window.syncNavbarState?.();
  }

  let scrollSaveTimer = null;
  window.addEventListener("scroll", () => {
    if (!restoreFinished) return;
    if (scrollSaveTimer) clearTimeout(scrollSaveTimer);
    scrollSaveTimer = window.setTimeout(captureScrollState, 120);
  }, { passive: true });
  window.addEventListener("pagehide", captureScrollState);
  window.addEventListener("beforeunload", captureScrollState);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") captureScrollState();
  });

  if (!pendingRestore) {
    jumpScrollInstant(0);
  }

  /* =====================================================
     05. FETCH HTML
     ===================================================== */

  async function getHTML(path) {
    const separator = path.includes("?") ? "&" : "?";

    const response = await fetch(
      `${path}${separator}v=${Date.now()}`,
      {
        cache: "no-store"
      }
    );

    if (!response.ok) {
      throw new Error(
        `Cannot load ${path} — ${response.status}`
      );
    }

    return response.text();
  }

  /* =====================================================
     06. EXTRACT SECTION
     ===================================================== */

  function extractSection(html, expectedId) {
    const template = document.createElement("template");

    template.innerHTML = html.trim();

    const section = template.content.querySelector(
      `section#${expectedId}`
    );

    if (!section) {
      throw new Error(
        `section#${expectedId} not found`
      );
    }

    return section.outerHTML;
  }

  /* =====================================================
     07. PROJECT CASE STUDY MODAL

     Preserves the existing blank modal.
     Does not interfere with Projects Carousel.
     ===================================================== */

  function initProjects() {
    const projectsSection = document.getElementById(
      "projects"
    );

    if (!projectsSection) {
      return;
    }

    const caseStudyLinks =
      projectsSection.querySelectorAll(
        ".project-link"
      );

    if (!caseStudyLinks.length) {
      return;
    }

    /* Remove previous modal if reinitialized */

    document.querySelector(
      ".case-study-modal"
    )?.remove();

    /* Create modal */

    const modal = document.createElement("div");

    modal.className = "case-study-modal";

    modal.setAttribute(
      "aria-hidden",
      "true"
    );

    modal.innerHTML = `
      <div
        class="case-study-backdrop"
        aria-hidden="true"
      ></div>

      <div
        class="case-study-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Project case study"
      >

        <button
          class="case-study-close"
          type="button"
          aria-label="Close case study"
        ></button>

        <div class="case-study-content"></div>

      </div>
    `;

    document.body.appendChild(modal);

    /* Modal elements */

    const backdrop = modal.querySelector(
      ".case-study-backdrop"
    );

    const panel = modal.querySelector(
      ".case-study-panel"
    );

    const closeButton = modal.querySelector(
      ".case-study-close"
    );

    const content = modal.querySelector(
      ".case-study-content"
    );

    let previousFocus = null;
    let closeModeTimer = null;

    /* Remove existing arrows from Case Study links */

    caseStudyLinks.forEach(link => {
      const arrow = link.querySelector("span");

      if (arrow) {
        arrow.remove();
      }
    });

    /* =================================================
       OPEN CASE STUDY
       ================================================= */

    function openCaseStudy(trigger, mode = "slides", options = {}) {
      if (closeModeTimer) {
        clearTimeout(closeModeTimer);
        closeModeTimer = null;
      }

      const card = trigger?.closest?.(".project-tile");

      const projectTitle =
        card?.querySelector(
          ".pc-slide-title"
        )?.textContent?.trim() ||
        card?.querySelector(
          ".p6-title"
        )?.textContent?.trim() ||
        card?.querySelector(
          "h3"
        )?.textContent?.trim() ||
        "Project Case Study";

      const projectId =
        options.projectId ||
        trigger?.dataset?.project ||
        trigger?.dataset?.coverComments ||
        "project-01";

      const initialSlide = Math.max(0, Number(options.initialSlide) || 0);

      modal.dataset.projectTitle = projectTitle;
      modal.dataset.projectId = projectId;
      modal.classList.toggle("is-comments-modal", mode === "comments");
      modal.classList.remove("is-deck-modal");

      const onSlideChange = slideIdx => {
        currentViewState.modal = {
          open: true,
          projectId,
          mode,
          slideIndex: Math.max(0, Number(slideIdx) || 0)
        };
        persistViewState(true);
      };

      if (content) {
        content.replaceChildren();
        panel?.removeAttribute('aria-labelledby');
        panel?.setAttribute('aria-label', projectTitle);
        if (
          mode === "comments" &&
          typeof window.renderCaseStudyLightbox === 'function'
        ) {
          window.renderCaseStudyLightbox(content, projectId, projectTitle, {
            mode: "comments",
            initialSlide,
            onSlideChange,
            onClose: closeCaseStudy
          });
        } else if (
          mode === "slides" &&
          typeof window.renderCaseStudyDeck === 'function' &&
          window.renderCaseStudyDeck(content, projectId, projectTitle, {
            initialSlide,
            onSlideChange,
            onClose: closeCaseStudy
          })
        ) {
          modal.classList.add("is-deck-modal");
        }
      }

      currentViewState.modal = {
        open: true,
        projectId,
        mode,
        slideIndex: initialSlide
      };
      persistViewState(true);

      previousFocus = options.isRestore ? null : document.activeElement;

      modal.classList.add("is-open");

      modal.setAttribute(
        "aria-hidden",
        "false"
      );

      document.documentElement.classList.add(
        "modal-open",
        "case-study-open"
      );

      document.body.classList.add(
        "modal-open",
        "case-study-open"
      );

      /* True 1-screen fullscreen on mobile browsers that support Fullscreen API (e.g. Android Chrome);
         iOS Safari/Chrome stay untouched (Option 1), and desktop keeps framed lightbox. */
      const isMobileDeckViewport = window.matchMedia(
        "(max-width: 767px), (orientation: landscape) and (max-width: 932px) and (max-height: 520px) and (pointer: coarse)"
      ).matches;
      if (
        mode === "slides" &&
        modal.classList.contains("is-deck-modal") &&
        !options.isRestore &&
        isMobileDeckViewport
      ) {
        const reqFs = modal.requestFullscreen || modal.webkitRequestFullscreen;
        if (
          typeof reqFs === "function" &&
          !document.fullscreenElement &&
          !document.webkitFullscreenElement
        ) {
          try {
            const fsPromise = reqFs.call(modal, { navigationUI: "hide" });
            if (fsPromise && typeof fsPromise.catch === "function") {
              fsPromise.catch(() => {});
            }
          } catch (_) {}
        }
      }

      const initialFocus =
        mode === "comments"
          ? content?.querySelector(".cs-m08-panel")
          : (content?.querySelector(".cs-deck-viewport") || closeButton);

      initialFocus?.focus({ preventScroll: true });
      requestAnimationFrame(() => {
        if (modal.classList.contains('is-open')) initialFocus?.focus({ preventScroll: true });
      });
    }

    /* =================================================
       CLOSE CASE STUDY
       ================================================= */

    function closeCaseStudy() {
      if (!modal.classList.contains("is-open")) {
        return;
      }

      currentViewState.modal = null;
      persistViewState(true);

      modal.classList.remove("is-open");

      modal.setAttribute(
        "aria-hidden",
        "true"
      );

      document.documentElement.classList.remove(
        "modal-open",
        "case-study-open"
      );

      document.body.classList.remove(
        "modal-open",
        "case-study-open"
      );

      if (
        document.fullscreenElement === modal ||
        document.webkitFullscreenElement === modal
      ) {
        const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
        if (typeof exitFs === "function") {
          try {
            const exitPromise = exitFs.call(document);
            if (exitPromise && typeof exitPromise.catch === "function") {
              exitPromise.catch(() => {});
            }
          } catch (_) {}
        }
      }

      if (closeModeTimer) clearTimeout(closeModeTimer);
      closeModeTimer = setTimeout(() => {
        closeModeTimer = null;
        if (!modal.classList.contains("is-open")) {
          modal.classList.remove("is-comments-modal", "is-deck-modal");
          content?.replaceChildren();
        }
      }, 220);

      if (
        previousFocus &&
        typeof previousFocus.focus === "function"
      ) {
        previousFocus.focus({ preventScroll: true });
      }
    }

    /* =================================================
       CASE STUDY LINK & COVER COMMENTS CLICK
       ================================================= */

    caseStudyLinks.forEach(link => {
      link.addEventListener(
        "click",
        event => {
          event.preventDefault();

          openCaseStudy(link, "slides");
        }
      );
    });

    projectsSection.querySelectorAll("[data-cover-comments]").forEach(btn => {
      btn.addEventListener(
        "click",
        event => {
          event.preventDefault();
          event.stopPropagation();

          openCaseStudy(btn, "comments");
        }
      );
    });

    window.initProjectCoverEngagement?.();

    /* =================================================
       CLOSE BUTTON (X ONLY — BACKDROP CLICK DOES NOT CLOSE)
       ================================================= */

    closeButton?.addEventListener(
      "click",
      closeCaseStudy
    );

    /* =================================================
       FOCUS MANAGEMENT (TAB TRAP; X BUTTON REQUIRED TO CLOSE)
       ================================================= */

    modal.addEventListener(
      "keydown",
      event => {
        if (event.key === "Escape") {
          event.preventDefault();
          return;
        }

        if (event.key !== "Tab") {
          return;
        }

        const focusable = Array.from(
          modal.querySelectorAll(
            "button:not([disabled]), a[href], " +
            "input:not([disabled]), " +
            "textarea:not([disabled]), " +
            "select:not([disabled]), " +
            '[tabindex]:not([tabindex="-1"])'
          )
        ).filter(element => {
          return element.getClientRects().length > 0;
        });

        if (!focusable.length) {
          event.preventDefault();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (
          event.shiftKey &&
          document.activeElement === first
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    );

    /* Prevent click propagation from modal panel */

    panel?.addEventListener(
      "click",
      event => {
        event.stopPropagation();
      }
    );

    console.log(
      "PROJECTS:",
      caseStudyLinks.length,
      "case study links initialized"
    );

    if (pendingRestore?.modal?.open) {
      const savedModal = pendingRestore.modal;
      const savedId = savedModal.projectId || "project-01";
      const savedMode = savedModal.mode === "comments" ? "comments" : "slides";
      const trigger =
        savedMode === "comments"
          ? projectsSection.querySelector(`[data-cover-comments="${savedId}"]`)
          : projectsSection.querySelector(`.project-link[data-project="${savedId}"]`) ||
            caseStudyLinks[0];
      if (trigger) {
        openCaseStudy(trigger, savedMode, {
          projectId: savedId,
          initialSlide: Number(savedModal.slideIndex) || 0,
          isRestore: true
        });
      }
    }
  }

  /* =====================================================
     08. INIT APP
     ===================================================== */

  async function initApp() {
    const navbarRoot = document.getElementById(
      "navbar-root"
    );

    const mainRoot = document.getElementById(
      "main-root"
    );

    const footerRoot = document.getElementById(
      "footer-root"
    );

    if (
      !navbarRoot ||
      !mainRoot ||
      !footerRoot
    ) {
      console.error(
        "Portfolio root elements missing."
      );

      return;
    }

    if (!pendingRestore) {
      jumpScrollInstant(0);
    }

    try {
      /* =================================================
         LOAD COMPONENTS AND SECTIONS
         ================================================= */

      const navbarPromise = getHTML(
        "components/navbar.html"
      );

      const footerPromise = getHTML(
        "components/footer.html"
      );

      const sectionPromises = sectionFiles.map(
        async ({ id, file }) => {
          let html = await getHTML(file);
          if (id === 'about') {
            const certificates = await getHTML('sections/certificates.html');
            html = html.replace('<!-- CERTIFICATES -->', certificates);
          }

          return extractSection(html, id);
        }
      );

      const [
        navbarHTML,
        sectionHTML,
        footerHTML
      ] = await Promise.all([
        navbarPromise,
        Promise.all(sectionPromises),
        footerPromise
      ]);

      /* =================================================
         MOUNT CONTENT
         ================================================= */

      navbarRoot.innerHTML = navbarHTML.trim();

      mainRoot.innerHTML = sectionHTML.join("\n");

      footerRoot.innerHTML = footerHTML.trim();

      /* =================================================
         VERIFY SECTIONS
         ================================================= */

      console.log(
        "Mounted sections:",
        sectionFiles
          .map(({ id }) => id)
          .filter(id => document.getElementById(id))
      );

      console.log(
        "FAQ DOM:",
        document.querySelectorAll(
          "#faq .faq-item"
        ).length
      );

      console.log(
        "CONTACT DOM:",
        document.querySelectorAll(
          "#contact .contact-item"
        ).length
      );

      console.log(
        "PROJECT DOM:",
        document.querySelectorAll(
          "#projects .project-tile"
        ).length
      );

      /* =================================================
         INITIALIZE FEATURES
         ================================================= */

      applyInitialPosition(true);

      requestAnimationFrame(() => {
        applyInitialPosition(true);

        /* NAVBAR */

        window.initMarquees?.();
        window.initNavbar?.();

        /* PROJECT MODAL */

        initProjects();

        /*
           Projects Carousel is initialized
           by js/projects-carousel.js.

           Its observer detects the Projects
           section after this app mounts it.
        */

        /* FAQ */

        window.initFaq?.();

        /* CONTACT */

        window.initContact?.();

        /* FOOTER */

        window.initFooter?.();

        requestAnimationFrame(() => {
          applyInitialPosition();
          window.syncNavbarState?.();
          document.documentElement.classList.remove("is-restoring");
          document.documentElement.classList.add("app-ready");
          restoreFinished = true;
          captureScrollState();
        });
      });

      /* =================================================
         INITIAL SCROLL RESTORE GUARD

         Re-aligns after fonts/images settle during initial load.
         Stops immediately once the user interacts.
         ================================================= */

      document.fonts?.ready.then(() => applyInitialPosition());
      window.setTimeout(() => applyInitialPosition(), 50);
      window.setTimeout(() => applyInitialPosition(), 150);
      window.setTimeout(() => applyInitialPosition(), 300);
      window.setTimeout(() => applyInitialPosition(), 600);

    } catch (error) {
      document.documentElement.classList.remove("is-restoring");
      console.error(
        "Portfolio failed to load:",
        error
      );
    }
  }

  /* =====================================================
     09. PAGE SHOW
     ===================================================== */

  window.addEventListener(
    "pageshow",
    event => {
      if (event.persisted) return;
      applyInitialPosition();
    }
  );

  /* =====================================================
     10. WINDOW LOAD
     ===================================================== */

  window.addEventListener(
    "load",
    () => {
      applyInitialPosition();

      window.setTimeout(
        () => applyInitialPosition(),
        100
      );
    }
  );

  /* =====================================================
     11. START
     ===================================================== */

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initApp,
      {
        once: true
      }
    );
  } else {
    initApp();
  }

})();
