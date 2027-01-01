/* =========================================================
   CONTACT
   Form + Comments + Avatar + Canva-like HSV Color Picker
   + Step Guidance Blink
   ========================================================= */

(() => {

  const LEGACY_STORAGE_KEYS = [
    "portfolioContactMessages",
    "portfolioContactMessages_v2"
  ];

  const LEGACY_PROFILE_KEYS = [
    "portfolioVisitorProfile_v1"
  ];

  const STORAGE_KEY =
    "portfolioContactMessages_v3";

  const PROFILE_STORAGE_KEY =
    "portfolioVisitorProfile_v2";

  const OWNER_NAME_KEY = "udin saipudin";

  const OWNER_STAR_SVG =
    '<svg viewBox="2 2 20 20" fill="currentColor" stroke="none" aria-hidden="true"><path d="M12 2C12.9 8.1 15.9 11.1 22 12C15.9 12.9 12.9 15.9 12 22C11.1 15.9 8.1 12.9 2 12C8.1 11.1 11.1 8.1 12 2Z"/></svg>';

  const OWNER_CHECK_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.8 4.8L19 7.5"/></svg>';

  const OWNER_PIN_SVG =
    '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><g transform="rotate(45 12 12)"><rect x="7.5" y="2" width="9" height="3.2" rx="1.6"/><path d="M9.4 4.8h5.2l.8 6H8.6l.8-6Z"/><rect x="5.5" y="10.2" width="13" height="3.4" rx="1.7"/><path d="M10.8 13.4h2.4l-.8 7.6a.4.4 0 0 1-.8 0l-.8-7.6Z"/></g></svg>';

  const OLD_OWNER_CONTACT_TEXT =
    "Welcome! Thanks for stopping by my portfolio. Feel free to leave feedback, ask a question, or just say hi here!";

  const SHORT_OWNER_CONTACT_TEXT =
    "Thanks for visiting! Drop feedback or say hi below.";

  const OWNER_PINNED_MESSAGE = {
    id: "owner-pinned-welcome",
    name: "Udin Saipudin",
    initials: "US",
    color: "#003E25",
    isOwner: true,
    pinned: true,
    createdAt: "2026-12-31T00:00:00.000Z",
    message: SHORT_OWNER_CONTACT_TEXT
  };

  function isOwnerName(name) {
    return (
      String(name || "")
        .trim()
        .replace(/\s+/g, " ")
        .toLowerCase() === OWNER_NAME_KEY
    );
  }

  /* One-time cleanup of old demo/test messages & test profile lock */
  try {
    LEGACY_STORAGE_KEYS.forEach(k => localStorage.removeItem(k));
    LEGACY_PROFILE_KEYS.forEach(k => localStorage.removeItem(k));
  } catch {}

  function loadLockedProfile() {
    try {
      const raw = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || "null");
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
      window.dispatchEvent(
        new CustomEvent("portfolioProfileLocked", { detail: profile })
      );
    } catch {}
  }

  function isLightColorHex(hex) {
    const rgb = hexToRgb(hex);
    if (!rgb) return false;
    return 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b > 175;
  }

  let initializedSection = null;


  /* =======================================================
     01. HELPERS
     ======================================================= */

  function clamp(value, min, max) {

    return Math.min(
      max,
      Math.max(
        min,
        value
      )
    );

  }


  function rgbToHex(r, g, b) {

    const convert =
      value =>
        Math.round(
          clamp(
            value,
            0,
            255
          )
        )
          .toString(16)
          .padStart(
            2,
            "0"
          );

    return (
      "#" +
      convert(r) +
      convert(g) +
      convert(b)
    ).toUpperCase();

  }


  function hexToRgb(hex) {

    let clean =
      String(hex || "")
        .trim()
        .replace("#", "");


    if (
      /^[0-9a-fA-F]{3}$/.test(clean)
    ) {

      clean =
        clean
          .split("")
          .map(char => char + char)
          .join("");

    }


    if (
      !/^[0-9a-fA-F]{6}$/.test(clean)
    ) {

      return null;

    }


    return {

      r:
        parseInt(
          clean.slice(0, 2),
          16
        ),

      g:
        parseInt(
          clean.slice(2, 4),
          16
        ),

      b:
        parseInt(
          clean.slice(4, 6),
          16
        )

    };

  }


  function rgbToHsv(r, g, b) {

    r /= 255;
    g /= 255;
    b /= 255;


    const max =
      Math.max(r, g, b);

    const min =
      Math.min(r, g, b);

    const delta =
      max - min;


    let h = 0;


    if (delta !== 0) {

      if (max === r) {

        h =
          60 *
          (
            ((g - b) / delta) %
            6
          );

      }

      else if (max === g) {

        h =
          60 *
          (
            ((b - r) / delta) +
            2
          );

      }

      else {

        h =
          60 *
          (
            ((r - g) / delta) +
            4
          );

      }

    }


    if (h < 0) {

      h += 360;

    }


    const s =
      max === 0
        ? 0
        : delta / max;


    return {

      h,

      s:
        s * 100,

      v:
        max * 100

    };

  }


  function hsvToRgb(h, s, v) {

    h =
      ((h % 360) + 360) %
      360;


    s =
      clamp(
        s,
        0,
        100
      ) / 100;


    v =
      clamp(
        v,
        0,
        100
      ) / 100;


    const c =
      v * s;


    const x =
      c *
      (
        1 -
        Math.abs(
          ((h / 60) % 2) -
          1
        )
      );


    const m =
      v - c;


    let r = 0;
    let g = 0;
    let b = 0;


    if (h < 60) {

      r = c;
      g = x;

    }

    else if (h < 120) {

      r = x;
      g = c;

    }

    else if (h < 180) {

      g = c;
      b = x;

    }

    else if (h < 240) {

      g = x;
      b = c;

    }

    else if (h < 300) {

      r = x;
      b = c;

    }

    else {

      r = c;
      b = x;

    }


    return {

      r:
        (r + m) * 255,

      g:
        (g + m) * 255,

      b:
        (b + m) * 255

    };

  }


  function hsvToHex(h, s, v) {

    const rgb =
      hsvToRgb(
        h,
        s,
        v
      );


    return rgbToHex(
      rgb.r,
      rgb.g,
      rgb.b
    );

  }


  /* =======================================================
     02. INIT CONTACT
     ======================================================= */

  function initContact() {

    const contact =
      document.getElementById(
        "contact"
      );


    if (!contact) {

      return;

    }


    /*
       Hindari bind dua kali.
    */

    if (
      initializedSection ===
      contact
    ) {

      return;

    }


    initializedSection =
      contact;


    /* =====================================================
       ELEMENTS
       ===================================================== */

    const form =
      contact.querySelector(
        "#contactForm"
      );


    const nameInput =
      contact.querySelector(
        "#contactName"
      );


    const messageInput =
      contact.querySelector(
        "#contactMessage"
      );


    const initialsInput =
      contact.querySelector(
        "#contactInitials"
      );


    const avatarPreview =
      contact.querySelector(
        "#profilePreviewAvatar"
      );


    const profileBuilder =
      contact.querySelector(
        ".profile-builder"
      );

    const profileHelper =
      contact.querySelector(
        "#profileBuilderHelper"
      );

    const profileLockNote =
      contact.querySelector(
        "#profileLockNote"
      );

    const profileLockBadge =
      contact.querySelector(
        "#profileLockBadge"
      );

    const nameLockBadge =
      contact.querySelector(
        "#contactNameLockBadge"
      );


    const presetButtons =
      Array.from(
        contact.querySelectorAll(
          ".avatar-color"
        )
      );


    const customButton =
      contact.querySelector(
        "#customColorButton"
      );


    const popover =
      contact.querySelector(
        "#customColorPopover"
      );


    const svPicker =
      contact.querySelector(
        "#svPicker"
      );


    const svCursor =
      contact.querySelector(
        "#svPickerCursor"
      );


    const hueSlider =
      contact.querySelector(
        "#hueSlider"
      );


    const hexInput =
      contact.querySelector(
        "#customHexInput"
      );


    const hexPreview =
      contact.querySelector(
        "#hexColorPreview"
      );


    const commentsEmpty =
      contact.querySelector(
        "#commentsEmpty"
      );


    const commentsList =
      contact.querySelector(
        "#commentsList"
      );


    const commentCount =
      contact.querySelector(
        "#commentCount"
      );


    if (
      !form ||
      !nameInput ||
      !messageInput ||
      !initialsInput ||
      !avatarPreview ||
      !profileBuilder
    ) {

      return;

    }


    /* =====================================================
       STATE
       ===================================================== */

    let currentColor =
      "#003E25";

    let draftColor =
      currentColor;


    const initialRgb =
      hexToRgb(
        currentColor
      );


    let hsv =
      rgbToHsv(
        initialRgb.r,
        initialRgb.g,
        initialRgb.b
      );


    /* =====================================================
       03. STEP GUIDANCE BLINK

       FLOW:

       NAME kosong
       -> Message normal
       -> Profile normal

       NAME ada isi
       MESSAGE kosong
       -> Message kedip merah

       NAME ada isi
       MESSAGE ada isi
       -> Message berhenti kedip
       -> Profile Builder kedip merah

       MESSAGE dihapus
       -> Profile berhenti kedip
       -> Message kedip lagi

       NAME dihapus
       -> Semua berhenti
       ===================================================== */

    const GUIDANCE_BLINK_CLASS =
      "is-guidance-blink";


    function hasText(element) {

      return Boolean(
        element &&
        element.value.trim()
      );

    }


    function syncFormGuidance() {

      const hasName =
        hasText(
          nameInput
        );


      const hasMessage =
        hasText(
          messageInput
        );


      /*
         NAME SUDAH ADA
         MESSAGE BELUM ADA

         -> Message blink.
      */

      messageInput.classList.toggle(

        GUIDANCE_BLINK_CLASS,

        !isProfileLocked &&
        hasName &&
        !hasMessage

      );


      /*
         NAME + MESSAGE SUDAH ADA

         -> Profile Builder blink.
      */

      profileBuilder.classList.toggle(

        GUIDANCE_BLINK_CLASS,

        !isProfileLocked &&
        hasName &&
        hasMessage

      );

    }


    /*
       REALTIME.
    */

    nameInput.addEventListener(
      "input",
      syncFormGuidance
    );


    messageInput.addEventListener(
      "input",
      syncFormGuidance
    );


    /*
       Untuk autofill / paste / browser change.
    */

    nameInput.addEventListener(
      "change",
      syncFormGuidance
    );


    messageInput.addEventListener(
      "change",
      syncFormGuidance
    );


    /*
       Jika form di-reset.
    */

    form.addEventListener(
      "reset",
      () => {

        requestAnimationFrame(
          syncFormGuidance
        );

      }
    );


    /* =====================================================
       04. INITIALS (AUTO FROM NAME + MANUAL OVERRIDE)
       ===================================================== */

    let isProfileLocked = false;
    let lockedProfile = loadLockedProfile();
    let userEditedInitials = false;

    function deriveInitialsFromName(name) {
      const words = String(name || "")
        .trim()
        .replace(/[^a-zA-Z0-9\s]/g, "")
        .split(/\s+/)
        .filter(Boolean);
      if (!words.length) return "";
      if (words.length >= 2) {
        return (words[0][0] + words[1][0]).toUpperCase();
      }
      return words[0].slice(0, 2).toUpperCase();
    }

    function normalizeInitials(value, fallbackName = "") {
      const clean = String(value || "")
        .replace(/[^a-zA-Z0-9]/g, "")
        .slice(0, 2)
        .toUpperCase();
      if (clean) return clean;
      const derived = deriveInitialsFromName(fallbackName);
      return derived || "AB";
    }

    function syncInitialsFromName() {
      if (isProfileLocked || userEditedInitials) return;
      const derived = deriveInitialsFromName(nameInput.value);
      initialsInput.value = derived;
      avatarPreview.textContent = derived;
    }

    function updateInitials() {
      if (isProfileLocked) return;
      const clean = String(initialsInput.value || "")
        .replace(/[^a-zA-Z0-9]/g, "")
        .slice(0, 2)
        .toUpperCase();
      initialsInput.value = clean;
      avatarPreview.textContent = clean;
    }

    nameInput.addEventListener("input", syncInitialsFromName);
    nameInput.addEventListener("change", syncInitialsFromName);

    initialsInput.addEventListener("focus", () => {
      if (isProfileLocked) {
        initialsInput.blur();
        return;
      }
      initialsInput.select();
    });

    initialsInput.addEventListener("blur", () => {
      if (isProfileLocked) return;
      const clean = String(initialsInput.value || "")
        .replace(/[^a-zA-Z0-9]/g, "")
        .slice(0, 2)
        .toUpperCase();
      if (!clean) {
        userEditedInitials = false;
        syncInitialsFromName();
      } else {
        initialsInput.value = clean;
        avatarPreview.textContent = clean;
      }
    });

    initialsInput.addEventListener("input", () => {
      if (isProfileLocked) return;
      const clean = initialsInput.value
        .replace(/[^a-zA-Z0-9]/g, "")
        .slice(0, 2)
        .toUpperCase();
      initialsInput.value = clean;
      userEditedInitials = Boolean(clean);
      avatarPreview.textContent = clean;
    });


    /* =====================================================
       05. APPLY AVATAR COLOR
       ===================================================== */

    function applyAvatarColor(
      color,
      {
        updateHSV = true,
        clearPreset = false
      } = {}
    ) {

      const rgb =
        hexToRgb(
          color
        );


      if (!rgb) {

        return;

      }


      currentColor =
        rgbToHex(
          rgb.r,
          rgb.g,
          rgb.b
        );


      avatarPreview.style.backgroundColor =
        currentColor;

      const editorEl = avatarPreview.closest('.avatar-circle-editor');
      if (editorEl) {
        const lum = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
        editorEl.classList.toggle('is-light-bg', lum > 175);
      }


      if (hexPreview) {

        hexPreview.style.backgroundColor =
          currentColor;

      }


      if (hexInput) {

        hexInput.value =
          currentColor.slice(1);

      }


      if (updateHSV) {

        hsv =
          rgbToHsv(
            rgb.r,
            rgb.g,
            rgb.b
          );

      }


      if (clearPreset) {
        const upper = currentColor.toUpperCase();
        presetButtons.forEach(button => {
          button.classList.toggle(
            "is-active",
            (button.dataset.color || "").toUpperCase() === upper
          );
        });
      }

      updatePickerUI();

    }


    /* =====================================================
       06. PICKER UI (DRAFT PREVIEW ONLY — AVATAR CHANGES ON ✓)
       ===================================================== */

    function updatePickerUI(exactHex) {

      if (!svPicker) {

        return;

      }


      svPicker.style.backgroundColor =
        `hsl(${hsv.h} 100% 50%)`;


      if (hueSlider) {

        hueSlider.value =
          String(
            Math.round(
              hsv.h
            )
          );

      }


      if (svCursor) {

        svCursor.style.left =
          `clamp(9px, ${clamp(
            hsv.s,
            0,
            100
          )}%, calc(100% - 9px))`;


        svCursor.style.top =
          `clamp(9px, ${100 -
          clamp(
            hsv.v,
            0,
            100
          )}%, calc(100% - 9px))`;

      }


      const hex = exactHex || hsvToHex(
        hsv.h,
        hsv.s,
        hsv.v
      );

      draftColor = hex;

      if (hexPreview) {

        hexPreview.style.backgroundColor =
          hex;

      }


      if (
        hexInput &&
        document.activeElement !==
        hexInput
      ) {

        hexInput.value =
          hex.slice(1);

      }

    }


    /* =====================================================
       07. PRESET COLORS
       ===================================================== */

    presetButtons.forEach(
      button => {

        button.addEventListener(
          "click",
          () => {

            const color =
              button.dataset.color;


            if (!color) {

              return;

            }


            presetButtons.forEach(
              preset => {

                preset.classList.remove(
                  "is-active"
                );

              }
            );


            button.classList.add(
              "is-active"
            );


            applyAvatarColor(
              color
            );

          }
        );

      }
    );


    /* =====================================================
       08. OPEN / CLOSE COLOR PICKER
       ===================================================== */

    let pickerAnimation = null;
    let pickerClosing = false;
    const pickerReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function positionPicker() {
      if (!popover?.classList.contains('is-open') || pickerClosing) return;
      const button = customButton.getBoundingClientRect();
      if (button.bottom <= 0 || button.top >= window.innerHeight) {
        closePicker();
        return;
      }
      const box = popover.getBoundingClientRect();
      const availableHeight = window.innerHeight;
      const mobile = window.matchMedia('(width < 768px), (orientation: landscape) and (width <= 932px) and (height <= 500px) and (pointer: coarse)').matches;
      popover.style.left = (mobile
        ? Math.max(12, (window.innerWidth - box.width) / 2)
        : Math.max(12, Math.min(button.right - box.width, window.innerWidth - box.width - 12))) + 'px';
      const below = button.bottom + 10;
      const top = below + box.height <= availableHeight - 12 ? below : button.top - box.height - 10;
      popover.style.top = Math.max(12, Math.min(top, availableHeight - box.height - 12)) + 'px';
    }
    let pickerListenersBound = false;
    function bindPickerListeners() {
      if (pickerListenersBound) return;
      pickerListenersBound = true;
      window.addEventListener('resize', positionPicker);
      window.addEventListener('scroll', positionPicker, { passive: true });
    }
    function unbindPickerListeners() {
      if (!pickerListenersBound) return;
      pickerListenersBound = false;
      window.removeEventListener('resize', positionPicker);
      window.removeEventListener('scroll', positionPicker);
    }
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]');
      if (link && link.getAttribute('href') !== '#contact') closePicker();
    });
    new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) closePicker();
    }).observe(contact);

    function openPicker() {

      if (
        !popover ||
        !customButton
      ) {

        return;

      }


      const wasVisible = popover.classList.contains('is-open');
      const opacity = wasVisible ? getComputedStyle(popover).opacity : '0';
      pickerAnimation?.cancel();
      pickerClosing = false;
      popover.style.pointerEvents = '';
      popover.classList.add(
        "is-open"
      );


      customButton.setAttribute(
        "aria-expanded",
        "true"
      );


      const committedRgb = hexToRgb(currentColor);
      if (committedRgb) {
        hsv = rgbToHsv(committedRgb.r, committedRgb.g, committedRgb.b);
      }
      draftColor = currentColor;
      if (hexInput) {
        hexInput.value = currentColor.slice(1);
      }
      updatePickerUI(currentColor);
      if (popover.showPopover) {
        popover.setAttribute('popover', 'manual');
        if (!popover.matches(':popover-open')) popover.showPopover();
      }
      positionPicker();
      bindPickerListeners();
      if (!pickerReducedMotion.matches) {
        pickerAnimation = popover.animate([{ opacity: Number(opacity) }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
      }

    }


    function closePicker() {

      if (
        !popover ||
        !customButton
      ) {

        return;

      }


      if (pickerClosing || !popover.classList.contains('is-open')) return;
      const opacity = getComputedStyle(popover).opacity;
      pickerAnimation?.cancel();
      pickerClosing = true;
      popover.style.pointerEvents = 'none';
      const finishClose = () => {
        if (!pickerClosing) return;
        if (popover.hidePopover && popover.matches(':popover-open')) popover.hidePopover();
        popover.classList.remove('is-open');
        unbindPickerListeners();
        pickerClosing = false;
        pickerAnimation?.cancel();
        pickerAnimation = null;
        popover.style.pointerEvents = '';
      };
      if (pickerReducedMotion.matches) finishClose();
      else {
        pickerAnimation = popover.animate([{ opacity: Number(opacity) }, { opacity: 0 }], { duration: 240, easing: 'ease-out', fill: 'forwards' });
        pickerAnimation.onfinish = finishClose;
      }


      customButton.setAttribute(
        "aria-expanded",
        "false"
      );

    }


    customButton?.addEventListener(
      "click",
      event => {

        event.stopPropagation();


        if (
          !pickerClosing && popover?.classList.contains(
            "is-open"
          )
        ) {

          closePicker();

        }

        else {

          openPicker();

        }

      }
    );


    popover?.addEventListener(
      "click",
      event => {

        event.stopPropagation();

      }
    );


    document.addEventListener(
      "click",
      event => {

        if (
          !contact.contains(
            event.target
          )
        ) {

          closePicker();

          return;

        }


        if (
          popover &&
          customButton &&
          !popover.contains(
            event.target
          ) &&
          !customButton.contains(
            event.target
          )
        ) {

          closePicker();

        }

      }
    );


    document.addEventListener(
      "keydown",
      event => {

        if (
          event.key ===
          "Escape"
        ) {

          closePicker();

        }

      }
    );


    /* =====================================================
       09. SATURATION / VALUE POINTER
       ===================================================== */

    function updateSVFromPointer(event) {

      if (!svPicker) {

        return;

      }


      const rect =
        svPicker.getBoundingClientRect();


      const x =
        clamp(
          event.clientX -
          rect.left,
          0,
          rect.width
        );


      const y =
        clamp(
          event.clientY -
          rect.top,
          0,
          rect.height
        );


      hsv.s =
        rect.width === 0
          ? 0
          : (
              x /
              rect.width
            ) * 100;


      hsv.v =
        rect.height === 0
          ? 0
          : 100 -
            (
              y /
              rect.height
            ) * 100;


      updatePickerUI();

    }


    svPicker?.addEventListener(
      "pointerdown",
      event => {

        svPicker.setPointerCapture(
          event.pointerId
        );


        updateSVFromPointer(
          event
        );

      }
    );


    svPicker?.addEventListener(
      "pointermove",
      event => {

        if (
          svPicker.hasPointerCapture(
            event.pointerId
          )
        ) {

          updateSVFromPointer(
            event
          );

        }

      }
    );


    /* =====================================================
       10. KEYBOARD SUPPORT — SV FIELD
       ===================================================== */

    svPicker?.addEventListener(
      "keydown",
      event => {

        let changed =
          false;


        const step =
          event.shiftKey
            ? 5
            : 1;


        if (
          event.key ===
          "ArrowLeft"
        ) {

          hsv.s -=
            step;

          changed =
            true;

        }


        if (
          event.key ===
          "ArrowRight"
        ) {

          hsv.s +=
            step;

          changed =
            true;

        }


        if (
          event.key ===
          "ArrowUp"
        ) {

          hsv.v +=
            step;

          changed =
            true;

        }


        if (
          event.key ===
          "ArrowDown"
        ) {

          hsv.v -=
            step;

          changed =
            true;

        }


        if (changed) {

          event.preventDefault();


          hsv.s =
            clamp(
              hsv.s,
              0,
              100
            );


          hsv.v =
            clamp(
              hsv.v,
              0,
              100
            );


          updatePickerUI();

        }

      }
    );


    /* =====================================================
       11. HUE
       ===================================================== */

    hueSlider?.addEventListener(
      "input",
      () => {

        hsv.h =
          Number(
            hueSlider.value
          );


        updatePickerUI();

      }
    );


    /* =====================================================
       12. HEX INPUT
       ===================================================== */

    const eyedropper = contact.querySelector('.color-eyedropper');
    const confirmColorBtn = contact.querySelector('#customColorConfirm');
    const nativeColor = contact.querySelector('.native-color-fallback');

    function commitCustomColor() {
      const raw = (hexInput?.value || '').replace(/[^0-9a-fA-F]/g, '').slice(0, 6).toUpperCase();
      let committed = draftColor || currentColor;
      if (raw.length === 6) {
        committed = '#' + raw;
      } else if (raw.length === 3) {
        committed = '#' + raw[0] + raw[0] + raw[1] + raw[1] + raw[2] + raw[2];
      }
      applyAvatarColor(committed, { updateHSV: true, clearPreset: true });
      closePicker();
    }

    confirmColorBtn?.addEventListener('click', commitCustomColor);
    eyedropper?.addEventListener('click', async () => {
      if (!window.EyeDropper) {
        nativeColor.value = draftColor || currentColor;
        nativeColor.click();
        return;
      }
      try {
        const result = await new window.EyeDropper().open();
        hexInput.value = result.sRGBHex.replace('#', '');
        applyHexInput();
      } catch (error) {
        if (error.name !== 'AbortError') console.warn('Color selection unavailable', error);
      }
    });
    nativeColor?.addEventListener('input', () => {
      hexInput.value = nativeColor.value.slice(1);
      applyHexInput();
    });

    const hexField = contact.querySelector('.hex-value-field');
    hexField?.addEventListener('click', (e) => {
      if (e.target !== hexInput) hexInput?.focus();
    });

    function applyHexInput({ commitShorthand = false } = {}) {
      if (!hexInput) return;

      const raw = hexInput.value
        .replace(/[^0-9a-fA-F]/g, "")
        .slice(0, 6)
        .toUpperCase();

      let fullHex = null;
      if (raw.length === 6) {
        fullHex = raw;
      } else if (raw.length === 3) {
        fullHex = raw[0] + raw[0] + raw[1] + raw[1] + raw[2] + raw[2];
      }

      hexInput.value = (commitShorthand && fullHex) ? fullHex : raw;

      if (!fullHex) return;

      const rgb = hexToRgb(fullHex);
      if (!rgb) return;

      hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
      updatePickerUI("#" + fullHex);
    }

    hexInput?.addEventListener("input", () => applyHexInput());

    hexInput?.addEventListener("paste", (event) => {
      const text = event.clipboardData?.getData("text");
      if (!text) return;
      event.preventDefault();
      hexInput.value = text.replace(/[^0-9a-fA-F]/g, "").slice(0, 6).toUpperCase();
      applyHexInput({ commitShorthand: true });
    });

    hexInput?.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        commitCustomColor();
      }
    });

    hexInput?.addEventListener("blur", () => {
      const raw = hexInput.value.replace(/[^0-9a-fA-F]/g, "");
      if (raw.length === 3 || raw.length === 6) {
        applyHexInput({ commitShorthand: true });
      } else {
        hexInput.value = (draftColor || currentColor).slice(1);
      }
    });


    /* =====================================================
       13. COMMENTS STORAGE
       ===================================================== */

    function getMessages() {

      try {

        const saved =
          JSON.parse(
            localStorage.getItem(
              STORAGE_KEY
            ) ||
            "[]"
          );


        return Array.isArray(
          saved
        )
          ? saved
          : [];

      }

      catch (error) {

        return [];

      }

    }


    function saveMessages(messages) {

      try {

        localStorage.setItem(

          STORAGE_KEY,

          JSON.stringify(
            messages
          )

        );

      }

      catch (error) {

        /*
           Storage unavailable.
           UI tetap bekerja.
        */

      }

    }


    /* =====================================================
       14. COMMENT CARD
       ===================================================== */

    function createCommentCard(message) {

      const owner =
        Boolean(message.isOwner) ||
        isOwnerName(message.name);

      const card =
        document.createElement(
          "article"
        );


      card.className =
        owner
          ? "comment-card is-owner"
          : "comment-card";


      const avatar =
        document.createElement(
          "div"
        );


      avatar.className =
        "comment-avatar";


      avatar.textContent =
        owner
          ? "US"
          : normalizeInitials(
              message.initials,
              message.name
            );


      avatar.style.backgroundColor =
        owner
          ? "#003E25"
          : (message.color || "#004636");

      if (!owner && isLightColorHex(message.color || "#004636")) {
        avatar.classList.add("is-light-bg");
      }

      if (owner) {
        const check = document.createElement("span");
        check.className = "comment-owner-check";
        check.setAttribute("aria-hidden", "true");
        check.innerHTML = OWNER_CHECK_SVG;
        avatar.appendChild(check);
      }


      const body =
        document.createElement(
          "div"
        );


      body.className =
        "comment-body";


      const name =
        document.createElement(
          "strong"
        );


      name.className =
        "comment-name";


      name.textContent =
        message.name;


      const nameGroup =
        document.createElement("div");
      nameGroup.className = "comment-name-group";
      nameGroup.append(name);

      if (owner) {
        const badge = document.createElement("span");
        badge.className = "comment-owner-badge";
        badge.innerHTML = `${OWNER_STAR_SVG}<span>OWNER</span>`;
        nameGroup.append(badge);
      }


      const text =
        document.createElement(
          "p"
        );


      text.className =
        "comment-message";


      text.textContent =
        owner && message.pinned && message.message === OLD_OWNER_CONTACT_TEXT
          ? SHORT_OWNER_CONTACT_TEXT
          : message.message;


      const header = document.createElement('div');
      header.className = 'comment-header';
      header.append(nameGroup);

      const metaRight = document.createElement('div');
      metaRight.className = 'comment-meta-right';

      if (owner) {
        if (message.pinned) {
          const pin = document.createElement('span');
          pin.className = 'comment-pin-tag';
          pin.innerHTML = `${OWNER_PIN_SVG}<span>Pinned</span>`;
          metaRight.append(pin);
        }
      } else {
        const date = new Date(message.createdAt ?? message.id);
        if (!Number.isNaN(date.getTime())) {
          const time = document.createElement('time');
          time.className = 'comment-date';
          time.dateTime = date.toISOString();
          time.textContent = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
          metaRight.append(time);
        }
      }

      if (metaRight.childNodes.length) {
        header.append(metaRight);
      }
      body.append(header, text);


      card.append(
        avatar,
        body
      );


      return card;

    }


    /* =====================================================
       15. RENDER COMMENTS
       ===================================================== */

    function renderMessages() {

      if (
        !commentsList ||
        !commentsEmpty ||
        !commentCount
      ) {

        return;

      }


      const savedMessages =
        getMessages();

      const hasPinned = savedMessages.some(m => m && m.pinned);
      const allMessages = hasPinned
        ? savedMessages
        : [OWNER_PINNED_MESSAGE, ...savedMessages];


      commentCount.textContent =
        String(
          allMessages.length
        );


      commentsList.innerHTML =
        "";


      commentsEmpty.hidden =
        true;


      commentsList.hidden =
        false;


      allMessages.forEach(
        message => {

          commentsList.appendChild(
            createCommentCard(
              message
            )
          );

        }
      );

    }

    async function syncMessagesFromDB() {
      if (!window.PortfolioDB || typeof window.PortfolioDB.fetchContactMessages !== "function") {
        return;
      }
      const res = await window.PortfolioDB.fetchContactMessages();
      if (res.ok && Array.isArray(res.rows) && res.rows.length > 0) {
        saveMessages(res.rows);
        renderMessages();
      }
    }

    let formNotice = form.querySelector("#contactFormNotice");
    if (!formNotice) {
      formNotice = document.createElement("p");
      formNotice.id = "contactFormNotice";
      formNotice.className = "contact-form-notice";
      formNotice.hidden = true;
      const submitBtnEl = form.querySelector('button[type="submit"]');
      if (submitBtnEl) submitBtnEl.before(formNotice);
      else form.appendChild(formNotice);
    }

    function showFormNotice(msg) {
      if (!formNotice) return;
      if (!msg) {
        formNotice.hidden = true;
        formNotice.textContent = "";
      } else {
        formNotice.textContent = msg;
        formNotice.hidden = false;
      }
    }


    /* =====================================================
       16. SUBMIT (LIVE SUPABASE + PERMANENT PROFILE LOCK)
       ===================================================== */

    let isSubmitting = false;

    form.addEventListener(
      "submit",
      async event => {

        event.preventDefault();
        if (isSubmitting) return;


        const activeProfile =
          loadLockedProfile() || lockedProfile;

        const name =
          activeProfile
            ? activeProfile.name
            : nameInput.value.trim();


        const message =
          messageInput.value.trim();

        showFormNotice("");


        /*
           Belum lengkap.
        */

        if (
          !name ||
          !message
        ) {

          if (!name) {

            nameInput.focus();

          }

          else {

            messageInput.focus();

          }


          syncFormGuidance();


          return;

        }

        if (isOwnerName(name)) {
          showFormNotice("The name \"Udin Saipudin\" is reserved for the portfolio owner.");
          if (!activeProfile) nameInput.focus();
          return;
        }


        const initials =
          activeProfile
            ? activeProfile.initials
            : normalizeInitials(
                initialsInput.value,
                name
              );

        const avatarColor =
          activeProfile
            ? activeProfile.color
            : currentColor;

        const submitBtn = form.querySelector('button[type="submit"]');
        const prevBtnText = submitBtn ? submitBtn.textContent : "";

        isSubmitting = true;
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Sending...";
        }

        try {
          let insertedRow = null;

          if (window.PortfolioDB && typeof window.PortfolioDB.insertContactMessage === "function") {
            const res = await window.PortfolioDB.insertContactMessage({
              name,
              initials,
              color: avatarColor,
              message
            });

            if (!res.ok) {
              if (res.code === "42501") {
                showFormNotice("The name \"Udin Saipudin\" is reserved for the portfolio owner.");
              } else {
                showFormNotice("Could not send right now. Please check your connection and try again.");
              }
              return;
            }
            insertedRow = res.row;
          }

          if (!activeProfile) {
            lockedProfile = {
              name,
              initials,
              color: avatarColor,
              locked: true
            };
            saveLockedProfile(lockedProfile);
          }

          const current = getMessages();
          const hasPinned = current.some(m => m && m.pinned);
          const baseList = hasPinned ? [...current] : [OWNER_PINNED_MESSAGE, ...current];
          const newEntry = insertedRow || {
            id: Date.now(),
            name,
            message,
            initials,
            color: avatarColor,
            isOwner: false,
            pinned: false,
            createdAt: new Date().toISOString()
          };

          const firstPinnedIdx = baseList.findIndex(m => m && m.pinned);
          if (firstPinnedIdx === 0) {
            baseList.splice(1, 0, newEntry);
          } else {
            baseList.unshift(newEntry);
          }

          saveMessages(baseList.slice(0, 50));

          messageInput.value = "";

          applyLockedProfileState(
            lockedProfile || activeProfile
          );

          syncFormGuidance();
          renderMessages();
          syncMessagesFromDB();
        } finally {
          isSubmitting = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = prevBtnText || "Send Message";
          }
        }

      }
    );


    /* =====================================================
       17. PERMANENT PROFILE LOCK + INITIAL STATE
       ===================================================== */

    function applyLockedProfileState(profile) {
      if (!profile || !profile.locked) return;
      isProfileLocked = true;
      lockedProfile = profile;
      userEditedInitials = true;

      closePicker();

      nameInput.value = profile.name;
      nameInput.readOnly = true;
      nameInput.tabIndex = -1;
      nameInput.classList.add("is-profile-locked");

      initialsInput.value = profile.initials;
      initialsInput.readOnly = true;
      initialsInput.tabIndex = -1;
      avatarPreview.textContent = profile.initials;

      applyAvatarColor(profile.color, { updateHSV: true, clearPreset: true });

      profileBuilder.classList.add("is-profile-locked");
      profileBuilder.classList.remove(GUIDANCE_BLINK_CLASS);

      if (profileLockBadge) profileLockBadge.hidden = false;
      if (nameLockBadge) nameLockBadge.hidden = false;
      if (profileHelper) {
        profileHelper.textContent = "Avatar & name saved for future messages";
      }
      if (profileLockNote) {
        profileLockNote.textContent = "Permanently locked on this browser. Just write your message to post again.";
      }
    }

    window.addEventListener("portfolioProfileLocked", event => {
      if (!contact.isConnected) return;
      const incoming = event.detail || loadLockedProfile();
      if (incoming && incoming.locked) {
        applyLockedProfileState(incoming);
        syncFormGuidance();
      }
    });

    if (lockedProfile) {
      applyLockedProfileState(lockedProfile);
    } else {
      updateInitials();
      applyAvatarColor(
        currentColor
      );
    }


    /*
       Pastikan ketika halaman baru dibuka:
       tidak ada blink.
    */

    syncFormGuidance();


    renderMessages();
    syncMessagesFromDB();


    /* =====================================================
       17B. ORGANIC RANDOM GLOSSY SHINE ON 4 SOCIAL CARDS
       Each card independently glides slowly (2.6s), then
       disappears completely for a random 3s - 5s pause.
       ===================================================== */

    const shineEls = Array.from(
      contact.querySelectorAll(".contact-list .contact-shine")
    );

    if (
      shineEls.length &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const SWEEP_MS = 4000;
      const PAUSE_MIN = 3000;
      const PAUSE_MAX = 5000;
      const randPause = () => PAUSE_MIN + Math.random() * (PAUSE_MAX - PAUSE_MIN);

      let contactVisible = true;
      const shineIo = new IntersectionObserver(
        entries => {
          contactVisible = Boolean(entries[0]?.isIntersecting);
        },
        { threshold: 0.01 }
      );
      shineIo.observe(contact);

      shineEls.forEach(el => {
        const runSweep = () => {
          if (!el.isConnected) return;
          if (!contactVisible || document.hidden) {
            window.setTimeout(runSweep, 800 + Math.random() * 800);
            return;
          }

          el.classList.remove("is-shining");
          void el.offsetWidth;
          el.classList.add("is-shining");

          window.setTimeout(() => {
            if (!el.isConnected) return;
            el.classList.remove("is-shining");
            window.setTimeout(runSweep, randPause());
          }, SWEEP_MS + 60);
        };

        window.setTimeout(runSweep, 150 + Math.random() * 3450);
      });
    }

  }


  /* =======================================================
     18. PUBLIC INIT
     ======================================================= */

  window.initContact =
    initContact;


  /* =======================================================
     19. AUTO INIT

     Contact dimount dinamis oleh app.js.
     Observer menunggu #contact tersedia.
     ======================================================= */

  function observeContactMount() {

    initContact();


    const root =
      document.getElementById(
        "main-root"
      );


    if (!root) {

      return;

    }


    const observer =
      new MutationObserver(
        () => {

          initContact();

        }
      );


    observer.observe(
      root,
      {

        childList:
          true,

        subtree:
          true

      }
    );

  }


  /* =======================================================
     20. START
     ======================================================= */

  if (
    document.readyState ===
    "loading"
  ) {

    document.addEventListener(
      "DOMContentLoaded",
      observeContactMount,
      {
        once:
          true
      }
    );

  }

  else {

    observeContactMount();

  }

})();
