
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
     04. FORCE HOME POSITION (NEVER INTERRUPT USER SCROLL)
     ===================================================== */

  let userTouchedPage = false;
  const markUserInteracted = () => { userTouchedPage = true; };
  window.addEventListener("touchstart", markUserInteracted, { once: true, passive: true });
  window.addEventListener("wheel", markUserInteracted, { once: true, passive: true });
  window.addEventListener("pointerdown", markUserInteracted, { once: true, passive: true });

  function forceHome() {
    if (userTouchedPage) return;

    window.scrollTo(0, 0);

    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }

  forceHome();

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

    function openCaseStudy(trigger, mode = "slides") {
      if (closeModeTimer) {
        clearTimeout(closeModeTimer);
        closeModeTimer = null;
      }

      const card = trigger.closest(".project-tile");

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
        trigger.dataset.project ||
        trigger.dataset.coverComments ||
        "project-01";

      modal.dataset.projectTitle = projectTitle;
      modal.dataset.projectId = projectId;
      modal.classList.toggle("is-comments-modal", mode === "comments");
      modal.classList.remove("is-deck-modal");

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
            onClose: closeCaseStudy
          });
        } else if (
          mode === "slides" &&
          typeof window.renderCaseStudyDeck === 'function' &&
          window.renderCaseStudyDeck(content, projectId, projectTitle)
        ) {
          modal.classList.add("is-deck-modal");
        }
      }

      previousFocus = document.activeElement;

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

      const initialFocus =
        mode === "comments"
          ? content?.querySelector(".cs-m08-panel")
          : closeButton;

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
        previousFocus.focus();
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

    forceHome();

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

      forceHome();

      requestAnimationFrame(() => {
        forceHome();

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
          forceHome();

          document.documentElement.classList.add(
            "app-ready"
          );
        });
      });

      /* =================================================
         INITIAL SCROLL RESTORE GUARD

         Only runs during initial loading.
         Does not block normal navigation later.
         ================================================= */

      window.setTimeout(forceHome, 50);
      window.setTimeout(forceHome, 150);
      window.setTimeout(forceHome, 300);
      window.setTimeout(forceHome, 600);

    } catch (error) {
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
    () => {
      forceHome();
    }
  );

  /* =====================================================
     10. WINDOW LOAD
     ===================================================== */

  window.addEventListener(
    "load",
    () => {
      forceHome();

      window.setTimeout(
        forceHome,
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
