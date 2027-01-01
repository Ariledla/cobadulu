(() => {
  const JOURNEY_DETAILS = {
    telkom: {
      org: 'Telkom University',
      stamp: 'EDUCATION',
      stampClass: 'stamp-edu',
      role: 'Bachelor of Data Science',
      isWork: false,
      period: 'Sep 2023 – Present',
      logo: 'logo/telkom.png',
      summary:
        'Final-year Data Science undergraduate focusing on analytical problem solving, relational databases, statistical reasoning, and business-oriented dashboard storytelling.',
      bullets: [
        'Coursework in SQL database management, statistical analysis, data visualization, and exploratory modeling.',
        'Completed end-to-end portfolio analytics projects covering data cleaning, diagnostic root cause analysis, and executive reporting.',
        'Focused on bridging raw datasets into actionable business recommendations for operations and BI decision making.'
      ],
      tags: ['SQL', 'Python', 'Statistics', 'Power BI', 'Excel', 'Data Storytelling']
    },
    'dibimbing-exp': {
      org: 'Dibimbing',
      stamp: 'EXPERIENCE',
      stampClass: 'stamp-exp',
      role: 'R&D Data Analyst',
      isWork: true,
      period: 'Nov 2025 – Feb 2026',
      logo: 'logo/dibimbing.png',
      summary:
        'Supported the R&D Product team by analyzing internal product-needs survey data (960 respondents, 112 questions) to assess market feasibility across 4 candidate programs and guide launch priorities.',
      bullets: [
        'Cleaned, deduplicated, and normalized multi-aspect survey responses across 6 research dimensions in Python (Pandas), resolving missing values and inconsistent entries into an analysis-ready dataset.',
        'Profiled respondent demographics, learning preferences, and adoption potential to build a GO / HOLD / NO-GO feasibility framework informing program format, schedule, and pricing direction.',
        'Built a reusable interactive BI dashboard template and executive insight deck enabling the R&D team to evaluate future survey waves without manual rework.'
      ],
      tags: ['Python (Pandas)', 'Google Colab', 'Data Cleaning', 'Survey Analytics', 'Market Feasibility', 'BI Dashboard']
    },
    'dibimbing-camp': {
      org: 'Dibimbing',
      stamp: 'BOOTCAMP',
      stampClass: 'stamp-camp',
      role: 'Data Science & Analyst',
      isWork: false,
      period: 'Mar 2025 – Oct 2025',
      logo: 'logo/dibimbing.png',
      summary:
        'Intensive applied Data Science & Analytics program covering end-to-end analytical workflows from SQL extraction and Python exploration to interactive BI dashboards.',
      bullets: [
        'Built practical analytical workflows using PostgreSQL, Python (Pandas), Microsoft Excel, Power BI, and Looker Studio.',
        'Trained in framing ambiguous business problems into measurable KPIs, diagnostic root cause investigations, and prioritized recommendations.',
        'Delivered structured executive slide decks and interactive dashboards reviewed by industry practitioners.'
      ],
      tags: ['PostgreSQL', 'Python', 'Power BI', 'Looker Studio', 'Root Cause Analysis', 'Executive Deck']
    }
  };

  function openJourneyModal(id) {
    const data = JOURNEY_DETAILS[id];
    const dialog = document.getElementById('journey-detail-dialog');
    if (!data || !dialog) return;

    const img = document.getElementById('journey-modal-img');
    const title = document.getElementById('journey-modal-title');
    const stamp = document.getElementById('journey-modal-stamp');
    const role = document.getElementById('journey-modal-role');
    const period = document.getElementById('journey-modal-period');
    const summary = document.getElementById('journey-modal-summary');
    const bullets = document.getElementById('journey-modal-bullets');
    const tags = document.getElementById('journey-modal-tags');

    if (img) { img.src = data.logo; img.alt = data.org; }
    if (title) title.textContent = data.org;
    if (stamp) {
      stamp.textContent = data.stamp;
      stamp.className = 'about-stamp ' + data.stampClass;
    }
    if (role) {
      role.textContent = data.role;
      role.className = 'journey-modal-role' + (data.isWork ? ' is-work' : '');
    }
    if (period) period.textContent = data.period;
    if (summary) summary.textContent = data.summary;
    if (bullets) {
      bullets.innerHTML = '';
      data.bullets.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        bullets.appendChild(li);
      });
    }
    if (tags) {
      tags.innerHTML = '';
      data.tags.forEach(tag => {
        const span = document.createElement('span');
        span.textContent = tag;
        tags.appendChild(span);
      });
    }

    if (!dialog.open) {
      dialog.showModal();
      const card = dialog.querySelector('.journey-modal-card');
      if (card) {
        card.scrollTop = 0;
        card.focus({ preventScroll: true });
      }
    }
  }

  function closeJourneyModal() {
    const dialog = document.getElementById('journey-detail-dialog');
    if (dialog?.open) dialog.close();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  function syncAboutFolderLock() {
    const folder = document.querySelector('#about .about-folder');
    const body = folder?.querySelector('.about-folder-body');
    const journeyPanel = folder?.querySelector('#about-panel-journey');
    if (!folder || !body || !journeyPanel) return;

    const wasHidden = journeyPanel.hidden;
    const certPanel = folder.querySelector('#about-panel-certs');
    const certWasHidden = certPanel ? certPanel.hidden : true;

    body.style.removeProperty('--about-folder-lock-h');
    folder.style.removeProperty('--about-row-lock-h');

    if (wasHidden) {
      journeyPanel.hidden = false;
      if (certPanel) certPanel.hidden = true;
    }

    const journeyCard = journeyPanel.querySelector('.about-journey-card');
    const rowH = journeyCard ? Math.ceil(journeyCard.getBoundingClientRect().height) : 0;
    const folderH = Math.ceil(body.getBoundingClientRect().height);

    if (wasHidden) {
      journeyPanel.hidden = true;
      if (certPanel) certPanel.hidden = certWasHidden;
    }

    if (folderH > 0) body.style.setProperty('--about-folder-lock-h', folderH + 'px');
    if (rowH > 0) folder.style.setProperty('--about-row-lock-h', rowH + 'px');
  }

  let resizeTimer = 0;
  let folderSyncInited = false;
  let lastAboutW = 0;

  function queueSyncFolderLock(immediate) {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    if (immediate === true) {
      resizeTimer = 0;
      requestAnimationFrame(syncAboutFolderLock);
      return;
    }
    resizeTimer = window.setTimeout(() => {
      resizeTimer = 0;
      requestAnimationFrame(syncAboutFolderLock);
    }, 180);
  }

  function initFolderSync() {
    if (folderSyncInited) return;
    const about = document.getElementById('about');
    if (!about || !about.querySelector('.about-journey-card')) return;
    folderSyncInited = true;
    lastAboutW = about.clientWidth;
    syncAboutFolderLock();
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => queueSyncFolderLock(true)).catch(() => {});
    }
    window.addEventListener('resize', () => {
      const nextW = about.clientWidth;
      if (Math.abs(nextW - lastAboutW) < 4) return;
      lastAboutW = nextW;
      queueSyncFolderLock(false);
    }, { passive: true });
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => {
        const nextW = about.clientWidth;
        if (Math.abs(nextW - lastAboutW) < 4) return;
        lastAboutW = nextW;
        queueSyncFolderLock(false);
      });
      ro.observe(about);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(initFolderSync, 150));
  } else {
    setTimeout(initFolderSync, 150);
  }
  const waitApp = new MutationObserver(() => {
    if (document.querySelector('#about .about-journey-card')) {
      waitApp.disconnect();
      initFolderSync();
    }
  });
  waitApp.observe(document.documentElement, { childList: true, subtree: true });

  document.addEventListener('click', event => {
    // 1. Interactive retro folder tabs in About section
    const tabTrigger = event.target.closest('[data-folder-tab]');
    if (tabTrigger) {
      syncAboutFolderLock();
      const folder = tabTrigger.closest('.about-folder');
      const target = tabTrigger.dataset.folderTab;
      if (folder && target) {
        folder.querySelectorAll('.about-folder-tab').forEach(btn => {
          const active = btn.dataset.folderTab === target;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        folder.querySelectorAll('[data-folder-panel]').forEach(panel => {
          const active = panel.dataset.folderPanel === target;
          panel.classList.toggle('is-active', active);
          panel.hidden = !active;
        });
      }
      return;
    }

    // 2. Journey Detail Modal open (via button or clicking timeline card)
    const detailBtn = event.target.closest('[data-journey-detail]');
    if (detailBtn) {
      openJourneyModal(detailBtn.dataset.journeyDetail);
      return;
    }
    const journeyCard = event.target.closest('.about-journey-card');
    if (journeyCard) {
      const row = journeyCard.closest('[data-journey-id]');
      if (row?.dataset.journeyId) openJourneyModal(row.dataset.journeyId);
      return;
    }

    // 3. Journey Detail Modal close (strictly via X button only; blurred backdrop stays open)
    if (event.target.closest('[data-journey-close]')) {
      closeJourneyModal();
      return;
    }

    // 4. Certificate modal preview (button OR anywhere on cert row)
    const button = event.target.closest('[data-certificate-preview]') ||
      event.target.closest('.about-cert-row')?.querySelector('[data-certificate-preview]');
    if (!button) return;
    const section = button.closest('.certificates-section');
    const dialog = section?.querySelector('.certificate-dialog');
    if (!dialog) return;
    dialog.setAttribute('aria-label', button.dataset.certificatePreview + ' preview');
    dialog.showModal();
  });

  // Prevent Esc / native cancel from dismissing Journey or Certificate dialogs without clicking X
  document.addEventListener('cancel', event => {
    const target = event.target;
    if (
      target instanceof HTMLDialogElement &&
      (target.id === 'journey-detail-dialog' || target.classList.contains('certificate-dialog'))
    ) {
      event.preventDefault();
    }
  }, true);
})();
