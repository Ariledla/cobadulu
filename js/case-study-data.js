/* ============================================================================
   SELECTED WORK — 4:5 INSTAGRAM DATA CAROUSEL + P01 COMMENTS CONTROLLER
   Provides verified 6-card Olist Root Cause carousel (Project 01) plus clean
   3-card previews for Projects 02 & 03, interactive likes, swipe/keyboard nav,
   and P01 white comments panel (localStorage now, Supabase-ready adapter).
   ============================================================================ */
(() => {
  'use strict';

  const STORAGE_PREFIX = 'portfolioWorkEngagement_v1_';
  const PROFILE_STORAGE_KEY = 'portfolioVisitorProfile_v2';
  try { localStorage.removeItem('portfolioVisitorProfile_v1'); } catch {}

  const HEART_FILL = '<svg viewBox="0 0 24 24" fill="#FD6325" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z"/></svg>';
  const HEART_OUTLINE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 20.6l-1.35-1.23C5.8 14.95 2.6 12.05 2.6 8.5 2.6 5.65 4.82 3.5 7.6 3.5c1.62 0 3.18.78 4.4 2.05 1.22-1.27 2.78-2.05 4.4-2.05 2.78 0 5 2.15 5 5 0 3.55-3.2 6.45-8.05 10.87L12 20.6Z"/></svg>';
  const CHAT_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"/></svg>';
  const CHEV_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>';
  const CHEV_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>';
  const DECK_CHEV_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="14.2 18 8.2 12 14.2 6"/></svg>';
  const DECK_CHEV_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9.8 18 15.8 12 9.8 6"/></svg>';
  const DECK_INFO_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.5a2.4 2.4 0 0 1 4.6.8c0 1.5-2.2 1.9-2.2 3.2"/><circle cx="12" cy="17" r="0.6" fill="currentColor"/></svg>';
  const DECK_LINK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
  const DECK_EXT_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';
  const CLOSE_X_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>';
  const LOCK_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><path d="M17 10h-1V8a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2Zm-7-2a2 2 0 1 1 4 0v2h-4V8Z"/></svg>';
  const OWNER_STAR_SVG = '<svg viewBox="2 2 20 20" fill="currentColor" stroke="none" aria-hidden="true"><path d="M12 2C12.9 8.1 15.9 11.1 22 12C15.9 12.9 12.9 15.9 12 22C11.1 15.9 8.1 12.9 2 12C8.1 11.1 11.1 8.1 12 2Z"/></svg>';
  const OWNER_CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.8 4.8L19 7.5"/></svg>';
  const OWNER_NAME_KEY = 'udin saipudin';
  const AVATAR_PALETTE = ['#003E25', '#2E6495', '#7A2816', '#B57B3F', '#5E7C69', '#A84256'];

  const OLD_OWNER_P01_TEXT = 'Have any questions about the SQL model or Power BI Star Schema? Drop them here!';
  const SHORT_OWNER_P01_TEXT = 'Questions on the SQL or Power BI model? Drop them here!';

  const OWNER_PINNED_COMMENTS = {
    'project-01': {
      id: 'owner-pinned-p01',
      name: 'Udin Saipudin',
      initials: 'US',
      color: '#003E25',
      isOwner: true,
      pinned: true,
      text: SHORT_OWNER_P01_TEXT,
      likes: 0,
      liked: false,
      createdAt: '2026-12-31T00:00:00.000Z'
    }
  };

  function isOwnerName(name) {
    return String(name || '').trim().replace(/\s+/g, ' ').toLowerCase() === OWNER_NAME_KEY;
  }

  function loadLockedProfile() {
    try {
      const raw = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || 'null');
      if (raw && raw.locked && raw.name && raw.initials && raw.color) {
        return {
          name: String(raw.name).trim(),
          initials: String(raw.initials).trim().slice(0, 2).toUpperCase(),
          color: String(raw.color).trim(),
          locked: true
        };
      }
    } catch {}
    return null;
  }

  function saveLockedProfile(profile) {
    try {
      localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify({
          name: profile.name,
          initials: profile.initials,
          color: profile.color,
          locked: true,
          lockedAt: new Date().toISOString()
        })
      );
      window.dispatchEvent(new CustomEvent('portfolioProfileLocked', { detail: profile }));
    } catch {}
  }

  function isLightHex(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
    if (!/^[0-9a-fA-F]{6}$/.test(full)) return false;
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    return 0.299 * r + 0.587 * g + 0.114 * b > 175;
  }

  const PROJECTS = {
    'project-01': {
      title: 'Olist Low Review Root Cause Analysis',
      infoOverlay: {
        src: 'assets/case-studies/project-01/olist-info.webp?v=20270102-s2',
        alt: 'Cara Kerja Olist dan Validasi Data Analisis'
      },
      sources: [
        {
          title: 'Dataset Publik Olist (Kaggle)',
          subtitle: 'kaggle.com/datasets/olistbr/brazilian-ecommerce',
          url: 'https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce'
        }
      ],
      sourceContext: {
        heading: 'Apa itu Olist?',
        text: 'Olist adalah perusahaan perantara e-commerce di Brasil yang membantu toko kecil berjualan di banyak marketplace besar lewat satu sistem dan jaringan kurir.'
      },
      deckSlides: [
        { src: 'assets/case-studies/project-01/slide-01.webp?v=20270102-v12', alt: 'Slide 1: Mengapa 1.682 Toko Mendapat Bintang 1-2?' },
        { src: 'assets/case-studies/project-01/slide-02.webp?v=20270102-v12', alt: 'Slide 2: 12.272 Pesanan Bintang 1-2 Mengancam Penjualan, Toko Mitra, dan Pembeli' },
        { src: 'assets/case-studies/project-01/slide-03.webp?v=20270102-v7', alt: 'Slide 3: 75,2% Pembeli Bintang 1-2 Menulis Keluhan, Pengiriman Paling Banyak' },
        { src: 'assets/case-studies/project-01/slide-04.webp?v=20270102-v7', alt: 'Slide 4: Saat Paket Telat, 62,4% Pembeli Memberi Bintang 1-2' },
        { src: 'assets/case-studies/project-01/slide-05.webp?v=20270102-v7', alt: 'Slide 5: Pesanan Beda Toko Mencapai 47,2% Bintang 1-2 Meski Tercatat Tepat Waktu' },
        { src: 'assets/case-studies/project-01/slide-06.webp?v=20270102-v7', alt: 'Slide 6: Setelah Salah Kurir Dipisah, Hanya 6 Toko yang Bermasalah Terus' },
        { src: 'assets/case-studies/project-01/slide-07.webp?v=20270102-v7', alt: 'Slide 7: 3 Langkah Perbaikan Berdasarkan Dampak Terbesar' }
      ],
      slides: [
        /* SLIDE 1: THE STAKES */
        `
        <article class="cs-slide">
          <div class="cs-s-top">
            <div class="cs-s-meta">
              <span class="cs-s-kicker">CASE STUDY 01 · OLIST BRAZIL</span>
              <span class="cs-s-pg">1 / 6</span>
            </div>
            <h3 class="cs-s-title">Low Reviews on Delivered Orders</h3>
            <div class="cs-s-hero">
              <div class="cs-s-big">12.8%</div>
              <div class="cs-s-big-sub">
                <strong>12,272 orders rated ★1-2</strong>
                <span>out of 95,824 reviewed delivered orders</span>
              </div>
            </div>
            <div class="cs-stack-bar" aria-hidden="true">
              <span style="width:59.2%;background:#1D6F4B;"></span>
              <span style="width:19.7%;background:#4E8E6F;"></span>
              <span style="width:8.3%;background:#A89F8D;"></span>
              <span style="width:12.8%;background:#FD6325;"></span>
            </div>
            <div class="cs-stack-legend">
              <span><i style="background:#1D6F4B;"></i>★5 59.2%</span>
              <span><i style="background:#4E8E6F;"></i>★4 19.7%</span>
              <span><i style="background:#FD6325;"></i>★1-2 12.8%</span>
            </div>
          </div>
          <div class="cs-s-bot">
            <div class="cs-sec-head">
              <strong>What Is at Stake for Olist</strong>
              <span>Three measured losses from ★1-2 ratings (Sep 2016 - Aug 2018)</span>
            </div>
            <div class="cs-kpi">
              <div class="cs-kpi-top"><span class="cs-kpi-lbl">01 · GMV at Risk (BRL)</span><span class="cs-kpi-tag">15.1% of R$ 15.29M</span></div>
              <div class="cs-kpi-val is-orange">R$ 2,302,531</div>
              <div class="cs-track"><span style="width:61%;background:#D9511F;"></span></div>
            </div>
            <div class="cs-kpi">
              <div class="cs-kpi-top"><span class="cs-kpi-lbl">02 · Impacted Sellers</span><span class="cs-kpi-tag">56.7% of 2,965 active</span></div>
              <div class="cs-kpi-val">1,682 sellers</div>
              <div class="cs-track"><span style="width:57%;background:#003E25;"></span></div>
            </div>
            <div class="cs-kpi">
              <div class="cs-kpi-top"><span class="cs-kpi-lbl">03 · Repeat Purchase Drop</span><span class="cs-kpi-tag">Mature cohort, p &lt; 0.001</span></div>
              <div class="cs-kpi-val">-27.0%</div>
              <div class="cs-track"><span style="width:72%;background:#6A5D4D;"></span></div>
            </div>
            <div class="cs-s-foot">
              <span class="cs-s-tool">PostgreSQL</span>
              <span class="cs-s-tool">Power BI</span>
              <span class="cs-s-tool">Excel</span>
              <span class="cs-s-cue">Next: Voice of Customer &rarr;</span>
            </div>
          </div>
        </article>`,

        /* SLIDE 2: VOICE OF THE CUSTOMER */
        `
        <article class="cs-slide">
          <div class="cs-s-top">
            <div class="cs-s-meta">
              <span class="cs-s-kicker">COMPLAINT AUDIT · 9,234 COMMENTS</span>
              <span class="cs-s-pg">2 / 6</span>
            </div>
            <h3 class="cs-s-title">Why Customers Left ★1-2 Ratings</h3>
            <div class="cs-s-hero">
              <div class="cs-s-big">75.2%</div>
              <div class="cs-s-big-sub">
                <strong>9,234 written complaints</strong>
                <span>classified across 6 complaint categories (multi-label)</span>
              </div>
            </div>
          </div>
          <div class="cs-s-bot">
            <div class="cs-bar-list">
              <div class="cs-bar-item">
                <div class="cs-bar-row is-accent"><span>1. Late / Not Arrived</span><span>51.9% (4,794)</span></div>
                <div class="cs-track"><span style="width:100%;background:#D9511F;"></span></div>
              </div>
              <div class="cs-bar-item">
                <div class="cs-bar-row"><span>2. CS / Refund / Cancel</span><span>20.7% (1,915)</span></div>
                <div class="cs-track"><span style="width:40%;background:#7A6E5C;"></span></div>
              </div>
              <div class="cs-bar-item">
                <div class="cs-bar-row"><span>3. Missing / Partial Item</span><span>18.1% (1,667)</span></div>
                <div class="cs-track"><span style="width:35%;background:#003E25;"></span></div>
              </div>
              <div class="cs-bar-item">
                <div class="cs-bar-row"><span>4. Damaged / Poor Quality</span><span>17.0% (1,570)</span></div>
                <div class="cs-track"><span style="width:33%;background:#5A786A;"></span></div>
              </div>
              <div class="cs-bar-item">
                <div class="cs-bar-row"><span>5. Wrong Item Sent</span><span>11.6% (1,069)</span></div>
                <div class="cs-track"><span style="width:22%;background:#A59882;"></span></div>
              </div>
            </div>
            <div class="cs-note-box">
              <strong>Diagnostic focus:</strong> Top 2 verifiable operational drivers (<strong>Late Delivery 51.9%</strong> &amp; <strong>Missing Items 18.1%</strong>) were cross-checked directly against shipping timestamps and order tables.
            </div>
            <div class="cs-s-foot">
              <span class="cs-s-tool">Text Mining</span>
              <span class="cs-s-tool">9.2K Reviews</span>
              <span class="cs-s-cue">Next: Late Delivery Root Cause &rarr;</span>
            </div>
          </div>
        </article>`,

        /* SLIDE 3: ROOT CAUSE #1 LATE DELIVERY & REVIEW TRIGGER */
        `
        <article class="cs-slide">
          <div class="cs-s-top">
            <div class="cs-s-meta">
              <span class="cs-s-kicker">ROOT CAUSE #1 · LOGISTICS &amp; SYSTEM</span>
              <span class="cs-s-pg">3 / 6</span>
            </div>
            <h3 class="cs-s-title">Late Transit &amp; Early Review Flaw</h3>
            <div class="cs-s-hero">
              <div class="cs-s-big">6.7&times;</div>
              <div class="cs-s-big-sub">
                <strong>Higher ★1-2 rate when late</strong>
                <span>62.4% on late orders vs 9.3% on-time</span>
              </div>
            </div>
          </div>
          <div class="cs-s-bot">
            <div class="cs-stat-grid">
              <div class="cs-stat-box">
                <small>Transit Breakdown</small>
                <strong>93.4%</strong>
                <p>of late parcels took &gt;1.5&times; normal route median (33.8d actual vs 23.3d promise).</p>
              </div>
              <div class="cs-stat-box is-alert">
                <small>Premature Survey</small>
                <strong>74.5%</strong>
                <p>received survey <strong>before</strong> arrival (64.0% answered early &rarr; 81.6% ★1-2; controlled 3-7d late: 69.6% vs 28.0%).</p>
              </div>
            </div>
            <div class="cs-note-box">
              <strong>System bug exposed:</strong> Olist automatically triggers the review form <strong>+2 days past ETA (69.8% of late cases)</strong> without checking if the carrier delivered the package.
            </div>
            <div class="cs-note-box" style="border-left-color:#003E25;">
              <strong>Two distinct spikes:</strong> Nov 2017 was Black Friday volume (+63% orders); Feb-Mar 2018 was courier route disruption (late rate jumped to 18.7% despite lower volume).
            </div>
            <div class="cs-s-foot">
              <span class="cs-s-tool">Route SLA Audit</span>
              <span class="cs-s-tool">Timestamp Logic</span>
              <span class="cs-s-cue">Next: Missing Items &rarr;</span>
            </div>
          </div>
        </article>`,

        /* SLIDE 4: ROOT CAUSE #2 MISSING ITEMS */
        `
        <article class="cs-slide">
          <div class="cs-s-top">
            <div class="cs-s-meta">
              <span class="cs-s-kicker">ROOT CAUSE #2 · FULFILLMENT &amp; SCHEMA</span>
              <span class="cs-s-pg">4 / 6</span>
            </div>
            <h3 class="cs-s-title">Packing Errors vs Split Shipments</h3>
            <div class="cs-s-hero">
              <div class="cs-s-big">47.2%</div>
              <div class="cs-s-big-sub">
                <strong>★1-2 rate on multi-seller orders</strong>
                <span>4.2&times; worse than single-item orders (11.3%)</span>
              </div>
            </div>
          </div>
          <div class="cs-s-bot">
            <div class="cs-bar-list">
              <div class="cs-bar-item">
                <div class="cs-bar-row"><span>1 Item (Single Seller)</span><span>11.3% ★1-2</span></div>
                <div class="cs-track"><span style="width:24%;background:#4E8E6F;"></span></div>
              </div>
              <div class="cs-bar-item">
                <div class="cs-bar-row"><span>&gt;1 Item (Same Seller)</span><span>23.6% ★1-2</span></div>
                <div class="cs-track"><span style="width:50%;background:#003E25;"></span></div>
              </div>
              <div class="cs-bar-item">
                <div class="cs-bar-row is-accent"><span>&gt;1 Item (Different Sellers)</span><span>47.2% ★1-2</span></div>
                <div class="cs-track"><span style="width:100%;background:#D9511F;"></span></div>
              </div>
            </div>
            <div class="cs-stat-grid">
              <div class="cs-stat-box">
                <small>Same Seller Miscount</small>
                <strong>80.2%</strong>
                <p>of missing-item claims happen on &ge;2 units of the identical SKU.</p>
              </div>
              <div class="cs-stat-box is-alert">
                <small>Split-Parcel Blindspot</small>
                <strong>58.0%</strong>
                <p>claimed partial delivery despite 99.0% marked "On-Time" (1 timestamp/order).</p>
              </div>
            </div>
            <div class="cs-s-foot">
              <span class="cs-s-tool">Order Schema</span>
              <span class="cs-s-tool">SKU Qty Audit</span>
              <span class="cs-s-cue">Next: Fair Seller Roadmap &rarr;</span>
            </div>
          </div>
        </article>`,

        /* SLIDE 5: FAIR ATTRIBUTION & ACTION ROADMAP */
        `
        <article class="cs-slide">
          <div class="cs-s-top">
            <div class="cs-s-meta">
              <span class="cs-s-kicker">FAIR ATTRIBUTION · 259 ELIGIBLE SELLERS</span>
              <span class="cs-s-pg">5 / 6</span>
            </div>
            <h3 class="cs-s-title">Separating Courier vs Seller Fault</h3>
            <div class="cs-s-hero">
              <div class="cs-s-big">21 / 58</div>
              <div class="cs-s-big-sub">
                <strong>Flagged sellers saved (36%)</strong>
                <span>24.5% (2,860) bad reviews were pure courier delay</span>
              </div>
            </div>
          </div>
          <div class="cs-s-bot">
            <div class="cs-stat-grid">
              <div class="cs-stat-box is-alert">
                <small>Chronic Audit (XXX)</small>
                <strong>6 sellers</strong>
                <p>Consistently &ge;20% ★1-2 across all 3 seasons (38.6%-40.2% late handoff).</p>
              </div>
              <div class="cs-stat-box">
                <small>Already Improved</small>
                <strong>23 sellers</strong>
                <p>Recovered in recent season; do NOT penalize retroactively.</p>
              </div>
            </div>
            <div class="cs-action-list">
              <div class="cs-action-item is-p1">
                <span class="cs-action-num">1</span>
                <span><strong>Hold review prompt until delivery confirmed</strong> to eliminate premature ★1-2 ratings (fastest system fix).</span>
              </div>
              <div class="cs-action-item">
                <span class="cs-action-num">2</span>
                <span><strong>Per-package delivery tracking &amp; qty &ge;2 check</strong> to close split-shipment and miscount gaps.</span>
              </div>
              <div class="cs-action-item">
                <span class="cs-action-num">3</span>
                <span><strong>Courier-adjusted seller scoring:</strong> sanction 6 chronic offenders, protect 21 courier-victim sellers.</span>
              </div>
            </div>
            <div class="cs-s-foot">
              <span class="cs-s-tool">Tiered Policy</span>
              <span class="cs-s-tool">Hypothesis Tested</span>
              <span class="cs-s-cue">Next: SQL &amp; BI Proof &rarr;</span>
            </div>
          </div>
        </article>`,

        /* SLIDE 6: TECHNICAL PROOF (POSTGRESQL + POWER BI) */
        `
        <article class="cs-slide">
          <div class="cs-s-top">
            <div class="cs-s-meta">
              <span class="cs-s-kicker">TECHNICAL PROOF · SQL &amp; STAR SCHEMA</span>
              <span class="cs-s-pg">6 / 6</span>
            </div>
            <h3 class="cs-s-title">PostgreSQL Attribution &amp; Power BI</h3>
            <div class="cs-s-hero">
              <div class="cs-s-big">95.8K</div>
              <div class="cs-s-big-sub">
                <strong>Clean deduplicated grain</strong>
                <span>551 duplicate reviews removed; strict single-seller audit</span>
              </div>
            </div>
          </div>
          <div class="cs-s-bot">
            <pre class="cs-code-box"><span class="cs-code-cm">-- Fair courier vs seller split (05_analysis_3.sql)</span>
<span class="cs-code-kw">WITH</span> single_seller <span class="cs-code-kw">AS</span> (
  <span class="cs-code-kw">SELECT</span> order_id, <span class="cs-code-fn">MIN</span>(seller_id) <span class="cs-code-kw">AS</span> seller_id,
         <span class="cs-code-fn">MAX</span>(shipping_limit_date) <span class="cs-code-kw">AS</span> max_limit
  <span class="cs-code-kw">FROM</span> order_items <span class="cs-code-kw">GROUP BY</span> 1
  <span class="cs-code-kw">HAVING</span> <span class="cs-code-fn">COUNT</span>(<span class="cs-code-kw">DISTINCT</span> seller_id) = 1
)
<span class="cs-code-kw">SELECT</span> seller_id,
  <span class="cs-code-fn">SUM</span>(<span class="cs-code-kw">CASE WHEN</span> is_late = 1
       <span class="cs-code-kw">AND</span> carrier_date &lt;= max_limit
       <span class="cs-code-kw">THEN</span> 1 <span class="cs-code-kw">ELSE</span> 0 <span class="cs-code-kw">END</span>) <span class="cs-code-kw">AS</span> courier_only_late
<span class="cs-code-kw">FROM</span> vw_clean_orders
<span class="cs-code-kw">JOIN</span> single_seller <span class="cs-code-kw">USING</span> (order_id)
<span class="cs-code-kw">GROUP BY</span> 1;</pre>
            <div class="cs-action-list">
              <div class="cs-action-item">
                <span class="cs-action-num">BI</span>
                <span><strong>3-Page Power BI Star Schema:</strong> <code>fact_orders</code>, <code>dim_sellers_audit</code>, <code>dim_calendar</code> synced 100% to SQL outputs.</span>
              </div>
              <div class="cs-action-item">
                <span class="cs-action-num">QA</span>
                <span><strong>Disproved hypotheses:</strong> Seller tenure (flat 13.7%-14.4%) &amp; Office Furniture skewed 78.8% by 1 chronic seller.</span>
              </div>
            </div>
            <div class="cs-s-foot">
              <span class="cs-s-tool">PostgreSQL</span>
              <span class="cs-s-tool">Power BI</span>
              <span class="cs-s-tool">Python</span>
              <button type="button" class="cs-s-cue-btn" data-open-side-comments>End of Deck &middot; Share Feedback &rarr;</button>
            </div>
          </div>
        </article>`
      ]
    },

    'project-02': {
      title: 'Campaign Performance Analysis',
      slides: [
        `
        <article class="cs-slide">
          <div class="cs-s-top">
            <div class="cs-s-meta">
              <span class="cs-s-kicker">CASE STUDY 02 · MARKETING ANALYTICS</span>
              <span class="cs-s-pg">1 / 3</span>
            </div>
            <h3 class="cs-s-title">Campaign Performance Analysis</h3>
            <div class="cs-s-hero">
              <div class="cs-s-big">50K+</div>
              <div class="cs-s-big-sub">
                <strong>Customers evaluated</strong>
                <span>across 12 marketing campaigns over 6 months</span>
              </div>
            </div>
          </div>
          <div class="cs-s-bot">
            <div class="cs-sec-head">
              <strong>Project Scope &amp; Core Objective</strong>
              <span>Auditing spend efficiency across acquisition channels</span>
            </div>
            <div class="cs-stat-grid">
              <div class="cs-stat-box">
                <small>Campaigns</small>
                <strong>12</strong>
                <p>Multi-channel campaigns tracked across a 6-month window.</p>
              </div>
              <div class="cs-stat-box is-alert">
                <small>Key Finding</small>
                <strong>ROI Gap</strong>
                <p>High-traffic channels under-converted vs targeted lower-spend segments.</p>
              </div>
            </div>
            <div class="cs-note-box">
              <strong>Decision impact:</strong> Prioritized budget reallocation from broad awareness spend toward higher-converting customer segments.
            </div>
            <div class="cs-s-foot">
              <span class="cs-s-tool">Python</span>
              <span class="cs-s-tool">Excel</span>
              <span class="cs-s-tool">Statistics</span>
              <span class="cs-s-cue">Next: Methodology &rarr;</span>
            </div>
          </div>
        </article>`,
        `
        <article class="cs-slide">
          <div class="cs-s-top">
            <div class="cs-s-meta">
              <span class="cs-s-kicker">METHODOLOGY · SEGMENT DIAGNOSTIC</span>
              <span class="cs-s-pg">2 / 3</span>
            </div>
            <h3 class="cs-s-title">Funnel &amp; Segment Diagnostics</h3>
          </div>
          <div class="cs-s-bot">
            <div class="cs-action-list">
              <div class="cs-action-item is-p1">
                <span class="cs-action-num">1</span>
                <span><strong>Data cleaning &amp; cohort alignment:</strong> Standardized campaign attribution windows across 6 monthly reporting cycles.</span>
              </div>
              <div class="cs-action-item">
                <span class="cs-action-num">2</span>
                <span><strong>Traffic vs Conversion comparison:</strong> Benchmarked click volume against actual conversion rate and cost per acquisition.</span>
              </div>
              <div class="cs-action-item">
                <span class="cs-action-num">3</span>
                <span><strong>Statistical validation:</strong> Checked segment conversion lift before recommending budget shifts.</span>
              </div>
            </div>
            <div class="cs-s-foot">
              <span class="cs-s-tool">Python</span>
              <span class="cs-s-tool">Statistics</span>
              <span class="cs-s-cue">Next: Recommendations &rarr;</span>
            </div>
          </div>
        </article>`,
        `
        <article class="cs-slide">
          <div class="cs-s-top">
            <div class="cs-s-meta">
              <span class="cs-s-kicker">ACTIONABLE OUTCOME · BUDGET PLAN</span>
              <span class="cs-s-pg">3 / 3</span>
            </div>
            <h3 class="cs-s-title">Reallocation Priorities</h3>
          </div>
          <div class="cs-s-bot">
            <div class="cs-note-box">
              <strong>Core recommendation:</strong> Shift spend away from high-volume low-intent traffic toward proven targeted segments with stronger conversion ROI.
            </div>
            <div class="cs-note-box" style="border-left-color:#003E25;">
              <strong>Full interactive case study deck</strong> is being expanded with executive visual charts. Leave feedback in the Comments panel!
            </div>
            <div class="cs-s-foot">
              <span class="cs-s-tool">Excel</span>
              <span class="cs-s-tool">ROI Modeling</span>
              <span class="cs-s-cue">Share Feedback &rarr;</span>
            </div>
          </div>
        </article>`
      ]
    },

    'project-03': {
      title: 'Delivery Performance Analysis',
      slides: [
        `
        <article class="cs-slide">
          <div class="cs-s-top">
            <div class="cs-s-meta">
              <span class="cs-s-kicker">CASE STUDY 03 · OPERATIONS &amp; SLA</span>
              <span class="cs-s-pg">1 / 3</span>
            </div>
            <h3 class="cs-s-title">Delivery Performance Analysis</h3>
            <div class="cs-s-hero">
              <div class="cs-s-big">80K+</div>
              <div class="cs-s-big-sub">
                <strong>Deliveries audited</strong>
                <span>across 6 operating regions over 12 months</span>
              </div>
            </div>
          </div>
          <div class="cs-s-bot">
            <div class="cs-stat-grid">
              <div class="cs-stat-box">
                <small>Coverage</small>
                <strong>6 Regions</strong>
                <p>12-month operational SLA coverage across fulfillment lanes.</p>
              </div>
              <div class="cs-stat-box is-alert">
                <small>Core Link</small>
                <strong>SLA Impact</strong>
                <p>Isolated late-delivery thresholds directly driving rating drops.</p>
              </div>
            </div>
            <div class="cs-note-box">
              <strong>Deliverable:</strong> Operational SLA tracking views designed to flag route bottlenecks early and improve on-time reliability.
            </div>
            <div class="cs-s-foot">
              <span class="cs-s-tool">PostgreSQL</span>
              <span class="cs-s-tool">Python</span>
              <span class="cs-s-tool">Power BI</span>
              <span class="cs-s-cue">Next: SLA Breakdown &rarr;</span>
            </div>
          </div>
        </article>`,
        `
        <article class="cs-slide">
          <div class="cs-s-top">
            <div class="cs-s-meta">
              <span class="cs-s-kicker">DIAGNOSTIC FLOW · ROUTE BOTTLENECKS</span>
              <span class="cs-s-pg">2 / 3</span>
            </div>
            <h3 class="cs-s-title">Regional Bottleneck Audit</h3>
          </div>
          <div class="cs-s-bot">
            <div class="cs-action-list">
              <div class="cs-action-item is-p1">
                <span class="cs-action-num">1</span>
                <span><strong>SQL SLA aggregation:</strong> Computed promised vs actual transit days across 80K+ shipments and 6 regions.</span>
              </div>
              <div class="cs-action-item">
                <span class="cs-action-num">2</span>
                <span><strong>Threshold mapping:</strong> Quantified exact delay-day buckets where customer satisfaction drops sharply.</span>
              </div>
              <div class="cs-action-item">
                <span class="cs-action-num">3</span>
                <span><strong>Power BI monitoring:</strong> Built exception views to prioritize dispatch intervention on lagging lanes.</span>
              </div>
            </div>
            <div class="cs-s-foot">
              <span class="cs-s-tool">PostgreSQL</span>
              <span class="cs-s-tool">Power BI</span>
              <span class="cs-s-cue">Next: Operational Impact &rarr;</span>
            </div>
          </div>
        </article>`,
        `
        <article class="cs-slide">
          <div class="cs-s-top">
            <div class="cs-s-meta">
              <span class="cs-s-kicker">OPERATIONAL VALUE · SLA TRACKING</span>
              <span class="cs-s-pg">3 / 3</span>
            </div>
            <h3 class="cs-s-title">Reliability &amp; Monitoring</h3>
          </div>
          <div class="cs-s-bot">
            <div class="cs-note-box">
              <strong>Operational takeaway:</strong> Focusing corrective action on specific bottleneck regions protects customer ratings far more effectively than blanket SLA padding.
            </div>
            <div class="cs-note-box" style="border-left-color:#003E25;">
              <strong>Full visual case study expansion</strong> is in progress. Feel free to leave thoughts or questions in Comments!
            </div>
            <div class="cs-s-foot">
              <span class="cs-s-tool">SLA Ops</span>
              <span class="cs-s-tool">BI Dashboard</span>
              <span class="cs-s-cue">Share Feedback &rarr;</span>
            </div>
          </div>
        </article>`
      ]
    }
  };

  const LIKED_FLAGS_KEY = 'portfolioWorkLikedFlags_v1';

  function loadLikedFlags() {
    try {
      const raw = JSON.parse(localStorage.getItem(LIKED_FLAGS_KEY) || 'null');
      return {
        projects: raw && typeof raw.projects === 'object' && raw.projects ? raw.projects : {},
        comments: raw && typeof raw.comments === 'object' && raw.comments ? raw.comments : {}
      };
    } catch {
      return { projects: {}, comments: {} };
    }
  }

  function saveLikedFlags(flags) {
    try {
      localStorage.setItem(LIKED_FLAGS_KEY, JSON.stringify(flags));
    } catch {}
  }

  function loadState(projectId) {
    const flags = loadLikedFlags();
    let base = { liked: Boolean(flags.projects[projectId]), likes: 0, comments: [] };
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_PREFIX + projectId) || 'null');
      if (raw && typeof raw === 'object') {
        base = {
          liked: Boolean(flags.projects[projectId] ?? raw.liked),
          likes: Number.isFinite(raw.likes) ? raw.likes : 0,
          comments: Array.isArray(raw.comments) ? raw.comments : []
        };
      }
    } catch {}
    const pinnedOwner = OWNER_PINNED_COMMENTS[projectId];
    if (pinnedOwner && !base.comments.some(c => c && (c.id === pinnedOwner.id || (c.pinned && c.isOwner)))) {
      base.comments = [{ ...pinnedOwner }, ...base.comments];
    }
    base.comments = base.comments.map(c => ({
      ...c,
      liked: c && c.id != null ? Boolean(flags.comments[String(c.id)]) : Boolean(c?.liked)
    }));
    return base;
  }

  let activeModalSync = null;

  async function syncAllProjectsFromDB() {
    if (!window.PortfolioDB || typeof window.PortfolioDB.fetchAllProjectsEngagement !== 'function') {
      return;
    }
    const res = await window.PortfolioDB.fetchAllProjectsEngagement();
    if (!res.ok) return;
    const flags = loadLikedFlags();
    Object.keys(PROJECTS).forEach(pid => {
      const remote = res.byProject[pid];
      if (!remote) return;
      const merged = {
        liked: Boolean(flags.projects[pid]),
        likes: Number(remote.likes) || 0,
        comments: (remote.comments || []).map(c => ({
          ...c,
          liked: Boolean(flags.comments[String(c.id)])
        }))
      };
      saveState(pid, merged);
    });
    window.syncAllProjectCovers?.();
    if (typeof activeModalSync === 'function') activeModalSync();
  }

  function saveState(projectId, state) {
    try {
      localStorage.setItem(STORAGE_PREFIX + projectId, JSON.stringify(state));
    } catch {}
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'U';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function pickColor(name) {
    let h = 0;
    for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    return AVATAR_PALETTE[h % AVATAR_PALETTE.length];
  }

  function formatShortDate(iso) {
    try {
      return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return 'Just now';
    }
  }

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function syncCoverCard(projectId) {
    const id = projectId || 'project-01';
    const state = loadState(id);
    const wrap = document.querySelector(`#projects [data-project-engage="${id}"]`);
    if (!wrap) return;
    const likeBtn = wrap.querySelector('[data-cover-like]');
    const likeNum = wrap.querySelector('.p6-eng-num');
    const cLabel = wrap.querySelector('.p6-eng-clabel');
    if (likeBtn) {
      likeBtn.classList.toggle('is-liked', state.liked);
      likeBtn.setAttribute('aria-pressed', state.liked ? 'true' : 'false');
    }
    if (likeNum) likeNum.textContent = String(state.likes);
    if (cLabel) {
      const n = state.comments.length;
      cLabel.textContent = `${n} ${n === 1 ? 'Comment' : 'Comments'}`;
    }
  }

  window.syncAllProjectCovers = function syncAllProjectCovers() {
    Object.keys(PROJECTS).forEach(syncCoverCard);
  };

  window.initProjectCoverEngagement = function initProjectCoverEngagement() {
    window.syncAllProjectCovers();
    syncAllProjectsFromDB();
    const projectsSec = document.getElementById('projects');
    if (!projectsSec || projectsSec.dataset.coverEngageReady) return;
    projectsSec.dataset.coverEngageReady = 'true';

    projectsSec.addEventListener('click', async e => {
      const likeBtn = e.target.closest('[data-cover-like]');
      if (!likeBtn) return;
      e.preventDefault();
      e.stopPropagation();
      const id = likeBtn.dataset.coverLike || 'project-01';
      const state = loadState(id);
      const delta = state.liked ? -1 : 1;
      state.liked = !state.liked;
      state.likes = Math.max(0, state.likes + delta);
      const flags = loadLikedFlags();
      flags.projects[id] = state.liked;
      saveLikedFlags(flags);
      saveState(id, state);
      syncCoverCard(id);

      if (window.PortfolioDB && typeof window.PortfolioDB.toggleProjectLike === 'function') {
        const res = await window.PortfolioDB.toggleProjectLike(id, delta);
        if (res.ok) {
          const latest = loadState(id);
          latest.likes = res.likes;
          saveState(id, latest);
          syncCoverCard(id);
        }
      }
    });
  };

  window.renderCaseStudyLightbox = function renderCaseStudyLightbox(container, projectId, fallbackTitle, options = {}) {
    const id = projectId || 'project-01';
    const proj = PROJECTS[id] || PROJECTS['project-01'];
    const total = proj.slides.length;
    const isCommentsOnly = options.mode === 'comments';
    let index = 0;
    let state = loadState(id);

    const pad2 = n => String(n).padStart(2, '0');

    container.innerHTML = `
      <div class="cs-lightbox ${isCommentsOnly ? 'is-comments-only' : ''}" data-project-id="${escapeHtml(id)}">
        <div class="cs-carousel-col">
          <div class="cs-card-viewport" role="region" aria-roledescription="carousel" aria-label="${escapeHtml(proj.title || fallbackTitle || 'Case study slides')}">
            <div class="cs-card-track">${proj.slides.join('')}</div>
          </div>

          <div class="cs-ctrl-bar">
            <div class="cs-stepper" aria-label="Slide navigation">
              <button type="button" class="cs-step-btn cs-prev-btn" aria-label="Previous slide" disabled>${CHEV_L}</button>
              <span class="cs-step-count">${pad2(1)} / ${pad2(total)}</span>
              <button type="button" class="cs-step-btn cs-next-btn" aria-label="Next slide" ${total <= 1 ? 'disabled' : ''}>${CHEV_R}</button>
            </div>
            <button type="button" class="cs-ctrl-comments-btn" data-toggle-side-comments aria-expanded="false">
              ${CHAT_SVG}
              <span>Comments</span>
            </button>
          </div>
        </div>

        <aside class="cs-comments-wrap" aria-label="Project comments">
          <div class="cs-m08-panel" tabindex="-1">
            <div class="cs-m08-head">
              <div class="cs-m08-head-left">
                <div class="cs-m08-title-row">
                  <h4>Comments</h4>
                  <div class="cs-orbit-count" aria-label="Total comments">
                    <svg class="cs-orbit-border" aria-hidden="true">
                      <rect class="cs-orbit-track" pathLength="100"></rect>
                      <rect class="cs-orbit-arcs" pathLength="100"></rect>
                      <rect class="cs-orbit-dots" pathLength="100"></rect>
                    </svg>
                    <span class="cs-orbit-dot" aria-hidden="true"></span>
                    <span class="cs-orbit-num">${state.comments.length}</span>
                  </div>
                </div>
                <p class="cs-m08-sub">${escapeHtml(proj.title || fallbackTitle || '')}</p>
              </div>
              <div class="cs-m08-head-actions">
                <button type="button" class="cs-m08-like ${state.liked ? 'is-liked' : ''}" aria-pressed="${state.liked ? 'true' : 'false'}" aria-label="Like project">
                  <svg class="cs-orbit-border" aria-hidden="true">
                    <rect class="cs-orbit-track" pathLength="100"></rect>
                    <rect class="cs-orbit-arcs" pathLength="100"></rect>
                    <rect class="cs-orbit-dots" pathLength="100"></rect>
                  </svg>
                  <span class="cs-m08-like-icon">${state.liked ? HEART_FILL : HEART_OUTLINE}</span>
                  <span class="cs-m08-like-num">${state.likes}</span>
                </button>
                <button type="button" class="cs-m08-hide" aria-label="Hide comments">${CHEV_R}</button>
                <button type="button" class="cs-m08-close" aria-label="Close comments">${CLOSE_X_SVG}</button>
              </div>
            </div>

            <div class="cs-m08-well"></div>

            <form class="cs-m08-form" novalidate autocomplete="off" writingsuggestions="false" data-ms-editor="false">
              <div class="cs-m08-composer">
                <div class="cs-m08-row-top">
                  <span class="cs-m08-av-preview" aria-hidden="true">U</span>
                  <input type="text" class="cs-p01-name-inp" maxlength="36" placeholder="Your name..." autocomplete="off" spellcheck="false" writingsuggestions="false" data-ms-editor="false" aria-label="Your name">
                  <span class="cs-m08-lock-badge" hidden>${LOCK_SVG}<span>Locked</span></span>
                </div>
                <div class="cs-m08-row-bot">
                  <input type="text" class="cs-p01-msg-inp" maxlength="240" placeholder="Write a comment..." autocomplete="off" spellcheck="false" writingsuggestions="false" data-ms-editor="false" aria-label="Write a comment">
                  <button type="submit" class="cs-m08-post">Post</button>
                </div>
              </div>
              <p class="cs-m08-lock-note">${LOCK_SVG}<span>Your avatar &amp; name stay permanent on this browser after your first post.</span></p>
              <p class="cs-p01-err" hidden></p>
            </form>
          </div>
        </aside>
      </div>
    `;

    const root = container.querySelector('.cs-lightbox');
    const viewport = root.querySelector('.cs-card-viewport');
    const track = root.querySelector('.cs-card-track');
    const prevBtn = root.querySelector('.cs-prev-btn');
    const nextBtn = root.querySelector('.cs-next-btn');
    const countEl = root.querySelector('.cs-step-count');
    const orbitNum = root.querySelector('.cs-orbit-num');
    const modalLikeBtn = root.querySelector('.cs-m08-like');
    const modalLikeIcon = root.querySelector('.cs-m08-like-icon');
    const modalLikeNum = root.querySelector('.cs-m08-like-num');
    const hideBtn = root.querySelector('.cs-m08-hide');
    const closeM08Btn = root.querySelector('.cs-m08-close');
    const listEl = root.querySelector('.cs-m08-well');
    const formEl = root.querySelector('.cs-m08-form');
    const topRow = root.querySelector('.cs-m08-row-top');
    const avPreview = root.querySelector('.cs-m08-av-preview');
    const nameInp = root.querySelector('.cs-p01-name-inp');
    const lockBadge = root.querySelector('.cs-m08-lock-badge');
    const lockNote = root.querySelector('.cs-m08-lock-note');
    const msgInp = root.querySelector('.cs-p01-msg-inp');
    const errEl = root.querySelector('.cs-p01-err');

    let lockedProfile = loadLockedProfile();

    function applyM08LockedProfile(profile) {
      if (!profile || !profile.locked) return;
      lockedProfile = profile;
      topRow.classList.add('is-locked');
      avPreview.textContent = profile.initials;
      avPreview.style.background = profile.color;
      avPreview.classList.toggle('is-light-bg', isLightHex(profile.color));
      nameInp.value = profile.name;
      nameInp.readOnly = true;
      nameInp.tabIndex = -1;
      if (lockBadge) lockBadge.hidden = false;
      if (lockNote) {
        lockNote.classList.add('is-locked');
        lockNote.innerHTML = `${LOCK_SVG}<span>Profile permanently locked on this browser for future comments.</span>`;
      }
    }

    if (lockedProfile) {
      applyM08LockedProfile(lockedProfile);
    }

    const onProfileLocked = e => {
      if (!root.isConnected) return;
      const incoming = e.detail || loadLockedProfile();
      if (incoming && incoming.locked) applyM08LockedProfile(incoming);
    };
    window.removeEventListener('portfolioProfileLocked', window.__csProfileLockHandler);
    window.__csProfileLockHandler = onProfileLocked;
    window.addEventListener('portfolioProfileLocked', onProfileLocked);

    function updateSlide(nextIdx, instant = false) {
      index = Math.max(0, Math.min(total - 1, nextIdx));
      if (instant) {
        track.style.transition = 'none';
      }
      track.style.transform = `translate3d(-${index * 100}%, 0, 0)`;
      if (instant) {
        void track.offsetWidth;
        track.style.transition = '';
      }
      countEl.textContent = `${pad2(index + 1)} / ${pad2(total)}`;
      prevBtn.disabled = index === 0;
      nextBtn.disabled = index === total - 1;
      if (typeof options.onSlideChange === 'function') {
        options.onSlideChange(index);
      }
    }

    function renderComments() {
      const n = state.comments.length;
      orbitNum.textContent = String(n);
      syncCoverCard(id);

      if (!n) {
        listEl.innerHTML = `
          <div class="cs-m08-empty">
            <img class="cs-m08-ghost" src="logo/hantu.gif" alt="" aria-hidden="true" draggable="false">
            <strong>Still quiet here...</strong>
            <p>Say hello or drop feedback about this analysis below!</p>
          </div>
        `;
        return;
      }

      listEl.innerHTML = state.comments.map((c, idx) => {
        const owner = Boolean(c.isOwner) || isOwnerName(c.name);
        const avBg = owner ? '#003E25' : (c.color || '#003E25');
        const avTxt = owner ? 'US' : (c.initials || getInitials(c.name));
        const displayText = owner && c.pinned && c.text === OLD_OWNER_P01_TEXT ? SHORT_OWNER_P01_TEXT : c.text;
        return `
        <article class="cs-p01-card ${owner ? 'is-owner' : ''}" data-cidx="${idx}">
          <div class="cs-p01-av ${!owner && isLightHex(avBg) ? 'is-light-bg' : ''}" style="background:${escapeHtml(avBg)};">${escapeHtml(avTxt)}${owner ? `<span class="cs-owner-check" aria-hidden="true">${OWNER_CHECK_SVG}</span>` : ''}</div>
          <div class="cs-p01-cbody">
            <div class="cs-p01-ctop">
              <span class="cs-p01-cname">${escapeHtml(c.name)}</span>
              ${owner ? `<span class="cs-owner-badge">${OWNER_STAR_SVG}<span>OWNER</span></span>` : ''}
              ${owner ? '' : `<span class="cs-p01-ctime">&middot; ${escapeHtml(formatShortDate(c.createdAt))}</span>`}
            </div>
            <p class="cs-p01-cmsg">${escapeHtml(displayText)}</p>
          </div>
          <button type="button" class="cs-p01-cheart ${c.liked ? 'is-liked' : ''}" data-like-comment="${idx}" aria-label="Like comment">
            ${c.liked ? HEART_FILL : HEART_OUTLINE}
            <span>${c.likes || 0}</span>
          </button>
        </article>
      `;
      }).join('');
    }

    function setSideCommentsOpen(open) {
      root.classList.toggle('is-comments-open', open);
      const toggleBtn = root.querySelector('[data-toggle-side-comments]');
      if (toggleBtn) {
        toggleBtn.classList.toggle('is-active', open);
        toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      if (open && window.innerWidth < 900) {
        setTimeout(() => {
          root.querySelector('.cs-comments-wrap')?.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }, 160);
      }
    }

    prevBtn.addEventListener('click', () => updateSlide(index - 1));
    nextBtn.addEventListener('click', () => updateSlide(index + 1));

    function refreshModalFromState() {
      state = loadState(id);
      modalLikeBtn.classList.toggle('is-liked', state.liked);
      modalLikeBtn.setAttribute('aria-pressed', state.liked ? 'true' : 'false');
      modalLikeIcon.innerHTML = state.liked ? HEART_FILL : HEART_OUTLINE;
      modalLikeNum.textContent = String(state.likes);
      renderComments();
    }

    activeModalSync = () => {
      if (!root.isConnected) {
        activeModalSync = null;
        return;
      }
      refreshModalFromState();
    };

    modalLikeBtn.addEventListener('click', async () => {
      const delta = state.liked ? -1 : 1;
      state.liked = !state.liked;
      state.likes = Math.max(0, state.likes + delta);
      const flags = loadLikedFlags();
      flags.projects[id] = state.liked;
      saveLikedFlags(flags);
      saveState(id, state);
      modalLikeBtn.classList.toggle('is-liked', state.liked);
      modalLikeBtn.setAttribute('aria-pressed', state.liked ? 'true' : 'false');
      modalLikeIcon.innerHTML = state.liked ? HEART_FILL : HEART_OUTLINE;
      modalLikeNum.textContent = String(state.likes);
      syncCoverCard(id);

      if (window.PortfolioDB && typeof window.PortfolioDB.toggleProjectLike === 'function') {
        const res = await window.PortfolioDB.toggleProjectLike(id, delta);
        if (res.ok) {
          state.likes = res.likes;
          saveState(id, state);
          modalLikeNum.textContent = String(state.likes);
          syncCoverCard(id);
        }
      }
    });

    nameInp.addEventListener('input', () => {
      if (lockedProfile) return;
      const val = nameInp.value.trim();
      const color = val ? pickColor(val) : '#003E25';
      avPreview.textContent = val ? getInitials(val) : 'U';
      avPreview.style.background = color;
      avPreview.classList.toggle('is-light-bg', isLightHex(color));
    });

    root.addEventListener('click', e => {
      if (e.target.closest('[data-open-side-comments]')) {
        setSideCommentsOpen(true);
      } else if (e.target.closest('[data-toggle-side-comments]')) {
        setSideCommentsOpen(!root.classList.contains('is-comments-open'));
      }
    });

    hideBtn.addEventListener('click', () => setSideCommentsOpen(false));
    closeM08Btn.addEventListener('click', () => {
      activeModalSync = null;
      if (typeof options.onClose === 'function') options.onClose();
    });

    listEl.addEventListener('click', async e => {
      const btn = e.target.closest('[data-like-comment]');
      if (!btn) return;
      const idx = Number(btn.dataset.likeComment);
      const item = state.comments[idx];
      if (!item) return;
      const delta = item.liked ? -1 : 1;
      item.liked = !item.liked;
      item.likes = Math.max(0, (item.likes || 0) + delta);
      const flags = loadLikedFlags();
      if (item.id != null) {
        flags.comments[String(item.id)] = item.liked;
        saveLikedFlags(flags);
      }
      saveState(id, state);
      renderComments();

      if (
        item.id != null &&
        Number.isFinite(Number(item.id)) &&
        window.PortfolioDB &&
        typeof window.PortfolioDB.toggleCommentLike === 'function'
      ) {
        const res = await window.PortfolioDB.toggleCommentLike(item.id, delta);
        if (res.ok) {
          item.likes = res.likes;
          saveState(id, state);
          renderComments();
        }
      }
    });

    let postingComment = false;
    const postBtn = formEl.querySelector('.cs-m08-post');

    formEl.addEventListener('submit', async e => {
      e.preventDefault();
      if (postingComment) return;
      const activeProfile = loadLockedProfile() || lockedProfile;
      const name = activeProfile ? activeProfile.name : nameInp.value.trim();
      const text = msgInp.value.trim();
      if (name.length < 2) {
        errEl.textContent = 'Please enter your name (min. 2 characters).';
        errEl.hidden = false;
        nameInp.focus();
        return;
      }
      if (isOwnerName(name)) {
        errEl.textContent = 'The name "Udin Saipudin" is reserved for the portfolio owner.';
        errEl.hidden = false;
        if (!activeProfile) nameInp.focus();
        return;
      }
      if (text.length < 3) {
        errEl.textContent = 'Please write a short comment (min. 3 characters).';
        errEl.hidden = false;
        msgInp.focus();
        return;
      }
      errEl.hidden = true;
      const initials = activeProfile ? activeProfile.initials : getInitials(name);
      const color = activeProfile ? activeProfile.color : pickColor(name);

      postingComment = true;
      const prevPostLabel = postBtn ? postBtn.textContent : 'Post';
      if (postBtn) {
        postBtn.disabled = true;
        postBtn.textContent = '...';
      }

      try {
        let inserted = null;
        if (window.PortfolioDB && typeof window.PortfolioDB.insertProjectComment === 'function') {
          const res = await window.PortfolioDB.insertProjectComment({
            projectId: id,
            name,
            initials,
            color,
            text
          });
          if (!res.ok) {
            errEl.textContent =
              res.code === '42501'
                ? 'The name "Udin Saipudin" is reserved for the portfolio owner.'
                : 'Could not post right now. Please try again.';
            errEl.hidden = false;
            return;
          }
          inserted = res.row;
        }

        if (!activeProfile) {
          lockedProfile = { name, initials, color, locked: true };
          saveLockedProfile(lockedProfile);
          applyM08LockedProfile(lockedProfile);
        }

        const entry = inserted
          ? { ...inserted, liked: false }
          : {
              id: Date.now(),
              name,
              initials,
              color,
              isOwner: false,
              text,
              likes: 0,
              liked: false,
              createdAt: new Date().toISOString()
            };
        const firstIsPinned = Boolean(state.comments[0]?.pinned);
        if (firstIsPinned) {
          state.comments.splice(1, 0, entry);
        } else {
          state.comments.unshift(entry);
        }
        saveState(id, state);
        msgInp.value = '';
        renderComments();
        listEl.scrollTop = 0;
        syncAllProjectsFromDB();
      } finally {
        postingComment = false;
        if (postBtn) {
          postBtn.disabled = false;
          postBtn.textContent = prevPostLabel || 'Post';
        }
      }
    });

    /* Touch swipe left/right on 4:5 carousel card */
    let startX = 0;
    let startY = 0;
    let tracking = false;
    viewport.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      startX = e.clientX;
      startY = e.clientY;
      tracking = true;
    });
    viewport.addEventListener('pointerup', e => {
      if (!tracking) return;
      tracking = false;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        if (dx < 0) updateSlide(index + 1);
        else updateSlide(index - 1);
      }
    });
    viewport.addEventListener('pointercancel', () => { tracking = false; });

    /* Keyboard Left / Right arrow navigation while modal is open */
    const onKey = e => {
      if (isCommentsOnly) return;
      const modal = container.closest('.case-study-modal');
      if (!modal || !modal.classList.contains('is-open')) return;
      if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); updateSlide(index + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); updateSlide(index - 1); }
    };
    window.removeEventListener('keydown', window.__csKeyHandler);
    window.__csKeyHandler = onKey;
    window.addEventListener('keydown', onKey);

    renderComments();
    if (!isCommentsOnly) {
      const startIdx = Math.max(0, Math.min(total - 1, Number(options.initialSlide) || 0));
      updateSlide(startIdx, startIdx > 0);
    }
    syncAllProjectsFromDB();
  };

  window.renderCaseStudyDeck = function renderCaseStudyDeck(container, projectId, fallbackTitle, options = {}) {
    const id = projectId || 'project-01';
    const proj = PROJECTS[id];
    if (!proj || !Array.isArray(proj.deckSlides) || !proj.deckSlides.length) {
      return false;
    }

    const slides = proj.deckSlides;
    const total = slides.length;
    const initialSlide = Math.max(0, Math.min(total - 1, Number(options.initialSlide) || 0));
    const infoOverlay = proj.infoOverlay || null;
    const sources = Array.isArray(proj.sources) ? proj.sources : [];
    const sourceContext = proj.sourceContext || null;
    const hasInfo = Boolean(infoOverlay && infoOverlay.src);
    const hasSources = sources.length > 0;
    let index = initialSlide;

    const sourceItemsHtml = sources.map(item => `
      <a class="cs-deck-src-item" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
        <span class="cs-deck-src-copy">
          <strong class="cs-deck-src-name">${escapeHtml(item.title)}</strong>
          <span class="cs-deck-src-url">${escapeHtml(item.subtitle || item.url)}</span>
        </span>
        <span class="cs-deck-src-ext" aria-hidden="true">${DECK_EXT_SVG}</span>
      </a>
    `).join('') + (sourceContext ? `
      <div class="cs-deck-src-context">
        <strong class="cs-deck-src-ctx-h">${escapeHtml(sourceContext.heading)}</strong>
        <p class="cs-deck-src-ctx-p">${escapeHtml(sourceContext.text)}</p>
      </div>
    ` : '');

    container.innerHTML = `
      <div class="cs-deck-shell">
        <div class="cs-deck-row">
          <button type="button" class="cs-deck-nav is-prev" aria-label="Previous slide" ${initialSlide === 0 ? 'disabled' : ''}>${DECK_CHEV_L}</button>

          <div class="cs-deck-viewport" tabindex="-1" role="region" aria-roledescription="carousel" aria-label="${escapeHtml(proj.title || fallbackTitle || 'Case study slides')}">
            <div class="cs-deck-stage">
              <div class="cs-deck-track">
                ${slides.map((s, i) => `
                  <div class="cs-deck-slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${total}">
                    <img class="cs-deck-img" src="${escapeHtml(s.src)}" alt="${escapeHtml(s.alt || '')}" draggable="false" loading="eager" decoding="async">
                  </div>
                `).join('')}
              </div>
            </div>

            ${hasInfo ? `
              <div class="cs-deck-overlay" aria-hidden="true">
                <img class="cs-deck-overlay-img" src="${escapeHtml(infoOverlay.src)}" alt="${escapeHtml(infoOverlay.alt || 'Tentang Olist')}" draggable="false" loading="eager" decoding="async">
                <button type="button" class="cs-deck-overlay-back" aria-label="Kembali ke slide">${DECK_CHEV_L}<span>Kembali</span></button>
              </div>
            ` : ''}

            ${(hasInfo || hasSources) ? `
              <div class="cs-deck-mobile-tools">
                ${hasInfo ? `<button type="button" class="cs-deck-mtool is-info" data-toggle-deck-info aria-expanded="false" aria-label="Apa itu Olist?">${DECK_INFO_SVG}</button>` : ''}
                ${hasSources ? `<button type="button" class="cs-deck-mtool is-source" data-toggle-deck-source aria-expanded="false" aria-label="Sumber dan konteks data">${DECK_LINK_SVG}</button>` : ''}
              </div>
            ` : ''}

            ${hasSources ? `
              <div class="cs-deck-src-scrim" aria-hidden="true">
                <div class="cs-deck-src-sheet" role="dialog" aria-label="Sumber dan Konteks Data">
                  <div class="cs-deck-src-head">
                    <span class="cs-deck-src-title">Sumber &amp; Konteks Data</span>
                    <button type="button" class="cs-deck-src-close" aria-label="Tutup sumber">${CLOSE_X_SVG}</button>
                  </div>
                  <div class="cs-deck-src-list">${sourceItemsHtml}</div>
                </div>
              </div>
            ` : ''}

            <div class="cs-deck-swipe-hint ${initialSlide === 0 ? '' : 'is-hidden'}" aria-hidden="true">
              <span>Geser</span>${DECK_CHEV_R}
            </div>

            <button type="button" class="cs-deck-close" aria-label="Close case study">${CLOSE_X_SVG}</button>
          </div>

          <div class="cs-deck-rail-counter" aria-live="polite">
            <span class="cs-deck-cur">${initialSlide + 1}</span><span class="cs-deck-sep">/</span><span class="cs-deck-tot">${total}</span>
          </div>

          <button type="button" class="cs-deck-nav is-next" aria-label="Next slide" ${total <= 1 || initialSlide === total - 1 ? 'disabled' : ''}>${DECK_CHEV_R}</button>
        </div>

        <div class="cs-deck-nums" role="tablist" aria-label="Slide navigation">
          ${slides.map((_, i) => `
            <button type="button" class="cs-deck-num ${i === initialSlide ? 'is-active' : ''}" data-deck-goto="${i}" role="tab" aria-selected="${i === initialSlide ? 'true' : 'false'}" aria-label="Go to slide ${i + 1}">${i + 1}</button>
          `).join('')}

          ${hasInfo ? `<button type="button" class="cs-deck-tool is-info" data-toggle-deck-info aria-expanded="false">${DECK_INFO_SVG}<span>Olist?</span></button>` : ''}

          ${hasSources ? `
            <div class="cs-deck-src-wrap">
              <button type="button" class="cs-deck-tool is-source" data-toggle-deck-source aria-expanded="false">${DECK_LINK_SVG}<span>Sumber</span></button>
              <div class="cs-deck-src-pop" role="dialog" aria-label="Sumber dan Konteks Data" aria-hidden="true">
                <div class="cs-deck-src-title">Sumber &amp; Konteks Data</div>
                <div class="cs-deck-src-list">${sourceItemsHtml}</div>
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    const shell = container.querySelector('.cs-deck-shell');
    const viewport = container.querySelector('.cs-deck-viewport');
    const track = container.querySelector('.cs-deck-track');
    const prevBtn = container.querySelector('.cs-deck-nav.is-prev');
    const nextBtn = container.querySelector('.cs-deck-nav.is-next');
    const deckCloseBtn = container.querySelector('.cs-deck-close');
    const curEl = container.querySelector('.cs-deck-cur');
    const swipeHintEl = container.querySelector('.cs-deck-swipe-hint');
    const numBtns = Array.from(container.querySelectorAll('.cs-deck-num'));
    const infoBtns = Array.from(container.querySelectorAll('[data-toggle-deck-info]'));
    const sourceBtns = Array.from(container.querySelectorAll('[data-toggle-deck-source]'));
    const infoOverlayEl = container.querySelector('.cs-deck-overlay');
    const infoBackBtn = container.querySelector('.cs-deck-overlay-back');
    const srcPop = container.querySelector('.cs-deck-src-pop');
    const srcScrim = container.querySelector('.cs-deck-src-scrim');
    const srcCloseBtn = container.querySelector('.cs-deck-src-close');

    function setInfoOpen(open) {
      if (!hasInfo) return;
      if (open) setSourceOpen(false);
      shell.classList.toggle('is-info-open', open);
      infoOverlayEl?.setAttribute('aria-hidden', open ? 'false' : 'true');
      infoBtns.forEach(b => {
        b.classList.toggle('is-active', open);
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    function setSourceOpen(open) {
      if (!hasSources) return;
      if (open) setInfoOpen(false);
      shell.classList.toggle('is-source-open', open);
      srcPop?.setAttribute('aria-hidden', open ? 'false' : 'true');
      srcScrim?.setAttribute('aria-hidden', open ? 'false' : 'true');
      sourceBtns.forEach(b => {
        b.classList.toggle('is-active', open);
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    function goTo(nextIdx, instant = false) {
      if (shell.classList.contains('is-info-open')) setInfoOpen(false);
      if (shell.classList.contains('is-source-open')) setSourceOpen(false);
      index = Math.max(0, Math.min(total - 1, nextIdx));
      if (instant) {
        track.style.transition = 'none';
      }
      track.style.transform = `translate3d(-${index * 100}%, 0, 0)`;
      if (instant) {
        void track.offsetWidth;
        track.style.transition = '';
      }
      prevBtn.disabled = index === 0;
      nextBtn.disabled = index === total - 1;
      if (curEl) curEl.textContent = String(index + 1);
      swipeHintEl?.classList.toggle('is-hidden', index > 0);
      numBtns.forEach((btn, i) => {
        const active = i === index;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (typeof options.onSlideChange === 'function') {
        options.onSlideChange(index);
      }
    }

    prevBtn.addEventListener('click', () => goTo(index - 1));
    nextBtn.addEventListener('click', () => goTo(index + 1));
    deckCloseBtn?.addEventListener('click', () => {
      setInfoOpen(false);
      setSourceOpen(false);
      if (typeof options.onClose === 'function') options.onClose();
    });
    numBtns.forEach(btn => {
      btn.addEventListener('click', () => goTo(Number(btn.dataset.deckGoto || 0)));
    });
    infoBtns.forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        setInfoOpen(!shell.classList.contains('is-info-open'));
      });
    });
    infoBackBtn?.addEventListener('click', () => setInfoOpen(false));
    sourceBtns.forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        setSourceOpen(!shell.classList.contains('is-source-open'));
      });
    });
    srcCloseBtn?.addEventListener('click', () => setSourceOpen(false));
    srcScrim?.addEventListener('click', e => {
      if (e.target === srcScrim) setSourceOpen(false);
    });

    /* Close Desktop Sumber popover when clicking outside */
    const onOutsideClick = e => {
      if (!shell.isConnected) return;
      if (!shell.classList.contains('is-source-open')) return;
      if (e.target.closest('.cs-deck-src-wrap, .cs-deck-src-sheet, [data-toggle-deck-source]')) return;
      setSourceOpen(false);
    };
    document.removeEventListener('click', window.__csDeckOutsideHandler);
    window.__csDeckOutsideHandler = onOutsideClick;
    document.addEventListener('click', onOutsideClick);

    /* Touch / pointer swipe (automatically maps axis when rotated 90deg on mobile portrait) */
    let startX = 0;
    let startY = 0;
    let tracking = false;
    const isPortraitRotated = () =>
      window.matchMedia('(max-width: 767px) and (orientation: portrait)').matches;

    viewport.addEventListener('pointerdown', e => {
      if (shell.classList.contains('is-info-open') || shell.classList.contains('is-source-open')) return;
      if (e.target.closest('button, a')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      startX = e.clientX;
      startY = e.clientY;
      tracking = true;
    });
    viewport.addEventListener('pointerup', e => {
      if (!tracking) return;
      tracking = false;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (isPortraitRotated()) {
        /* When rotated 90deg CW (phone tilted left), natural left-right swipe runs along screen Y */
        if (Math.abs(dy) > 28 && Math.abs(dy) > Math.abs(dx) * 1.15) {
          if (dy < 0) goTo(index + 1);
          else goTo(index - 1);
        }
      } else if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        if (dx < 0) goTo(index + 1);
        else goTo(index - 1);
      }
    });
    viewport.addEventListener('pointercancel', () => { tracking = false; });

    /* Keyboard arrow navigation */
    const onDeckKey = e => {
      if (!viewport.isConnected) return;
      const modal = container.closest('.case-study-modal');
      if (!modal || !modal.classList.contains('is-open')) return;
      if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index - 1); }
    };
    window.removeEventListener('keydown', window.__csDeckKeyHandler);
    window.__csDeckKeyHandler = onDeckKey;
    window.addEventListener('keydown', onDeckKey);

    goTo(initialSlide, true);
    return true;
  };
})();
