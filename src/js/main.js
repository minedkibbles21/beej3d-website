if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('@oddbird/popover-polyfill');
}

/**
 * Single source of truth for Beej 3D contact and Instagram widget state.
 * Populate `instagramUrl` when the Instagram profile link is ready.
 */
export const BEEJ3D_CONFIG = {
  email: 'support@beej3d.com',
  whatsappNumber: '916364959555',
  whatsappDisplay: '+91 63649 59555',
  instagramUrl: '',
  instagramHandle: 'Instagram link coming soon',
};

const STORAGE_KEY = 'beej3d-color-scheme';

// Polite live announcer shared across form validation, copies, and filters
const announcer = document.createElement('div');
announcer.setAttribute('aria-live', 'polite');
announcer.className = 'visually-hidden';
document.body.append(announcer);

let announceTimer;
function announce(text, delayMs = 60) {
  clearTimeout(announceTimer);
  announcer.textContent = '';
  announceTimer = setTimeout(() => {
    announcer.textContent = text;
  }, delayMs);
}

/* ================= Dark-Default / Light-Changeable Theme Toggle ================= */
function getActiveScheme() {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const content = meta?.getAttribute('content');
  if (content === 'light' || content === 'dark') return content;
  return 'dark';
}

function setColorScheme(scheme, persist = true) {
  const normalized = scheme === 'light' ? 'light' : 'dark';
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.setAttribute('content', normalized);
  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore storage access errors in restricted browsing modes
    }
  }
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(normalized === 'light'));
  });
}

function initThemeToggle() {
  setColorScheme(getActiveScheme(), false);

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = getActiveScheme() === 'dark' ? 'light' : 'dark';
      setColorScheme(next, true);
      announce(next === 'light' ? 'Switched to light theme' : 'Switched to dark theme');
    });
  });

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && (event.newValue === 'light' || event.newValue === 'dark')) {
      setColorScheme(event.newValue, false);
    }
  });
}

/* ================= Responsive Navigation (ResizeObserver + Popover) ================= */
function initNavbar() {
  const header = document.querySelector('.site-header');
  const inner = header?.querySelector('.header-inner');
  const menu = document.getElementById('site-menu');
  if (!header || !inner || !menu) return;

  let lastWide = null;
  let lastWidth = 0;

  const measure = () => {
    const currentWidth = header.clientWidth;
    if (lastWide === false && currentWidth <= lastWidth) return;
    lastWidth = currentWidth;

    const wasOpen = menu.matches(':popover-open') || menu.classList.contains(':popover-open');
    header.classList.add('is-measuring');
    if (wasOpen && typeof menu.hidePopover === 'function') {
      try {
        menu.hidePopover();
      } catch {
        // Ignore if polyfill has not upgraded yet
      }
    }

    header.classList.add('is-wide');
    menu.removeAttribute('popover');

    const fits = inner.scrollWidth <= inner.clientWidth + 1;
    header.classList.toggle('is-wide', fits);
    if (!fits) {
      menu.setAttribute('popover', 'auto');
      if (wasOpen && typeof menu.showPopover === 'function') {
        try {
          menu.showPopover();
        } catch {
          // Safe no-op if hidden
        }
      }
    }

    lastWide = fits;
    requestAnimationFrame(() => header.classList.remove('is-measuring'));
  };

  const ro = new ResizeObserver(measure);
  ro.observe(header);
  ro.observe(menu);
  if (document.fonts?.ready) {
    document.fonts.ready.then(measure);
  }
  measure();
}

/* ================= Copy Email Action ================= */
function initCopyEmail() {
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.statusTarget;
      const statusEl = targetId ? document.getElementById(targetId) : null;
      try {
        await navigator.clipboard.writeText(BEEJ3D_CONFIG.email);
        const msg = `Copied ${BEEJ3D_CONFIG.email} to clipboard.`;
        if (statusEl) statusEl.textContent = msg;
        announce(msg);
      } catch {
        const msg = `Email: ${BEEJ3D_CONFIG.email}`;
        if (statusEl) statusEl.textContent = msg;
        announce(msg);
      }
    });
  });
}

/* ================= Instagram Widget & Modal Preview ================= */
function initInstagramWidget() {
  // Sync future Instagram URL across widget links when set in BEEJ3D_CONFIG
  document.querySelectorAll('[data-instagram-action]').forEach((el) => {
    if (BEEJ3D_CONFIG.instagramUrl) {
      if (el.tagName === 'A') {
        el.href = BEEJ3D_CONFIG.instagramUrl;
        el.target = '_blank';
        el.rel = 'noopener noreferrer';
      }
    } else if (el.tagName === 'BUTTON') {
      el.addEventListener('click', () => {
        const notice = el.closest('[data-ig-widget]')?.querySelector('[data-ig-status-note]');
        if (notice) {
          notice.hidden = false;
          announce(notice.textContent.trim());
        }
      });
    }
  });

  // Filter chips per widget instance
  document.querySelectorAll('[data-ig-widget]').forEach((widget) => {
    const chips = widget.querySelectorAll('[data-ig-filter]');
    const posts = widget.querySelectorAll('[data-ig-post]');
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const cat = chip.dataset.igFilter;
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        let visibleCount = 0;
        posts.forEach((post) => {
          const match = cat === 'all' || post.dataset.igCategory === cat;
          post.hidden = !match;
          if (match) visibleCount += 1;
        });
        announce(`Showing ${visibleCount} Instagram concept ${visibleCount === 1 ? 'post' : 'posts'}`);
      });
    });
  });

  // Native <dialog> detail preview on clicking an Instagram grid post
  const dialog = document.getElementById('ig-preview-dialog');
  if (!dialog) return;

  const titleEl = dialog.querySelector('[data-ig-modal-title]');
  const catEl = dialog.querySelector('[data-ig-modal-cat]');
  const descEl = dialog.querySelector('[data-ig-modal-desc]');
  const enquiryLink = dialog.querySelector('[data-ig-modal-enquiry]');
  const closeBtn = dialog.querySelector('[data-ig-modal-close]');

  document.querySelectorAll('[data-ig-post]').forEach((post) => {
    post.addEventListener('click', () => {
      const title = post.dataset.igTitle || 'Custom Creation Preview';
      const cat = post.dataset.igCategoryLabel || 'Beej 3D';
      const desc = post.dataset.igDesc || '';
      if (titleEl) titleEl.textContent = title;
      if (catEl) catEl.textContent = cat;
      if (descEl) descEl.textContent = desc;
      if (enquiryLink) {
        const params = new URLSearchParams({ topic: title });
        enquiryLink.href = `contact.html?${params.toString()}#enquire`;
      }
      dialog.showModal();
    });
  });

  closeBtn?.addEventListener('click', () => dialog.close());
}

/* ================= Services FAQ Expand / Collapse All ================= */
function initFaqAccordion() {
  const section = document.getElementById('faq-accordion');
  const toggleBtn = section?.querySelector('[data-toggle-all]');
  if (!section || !toggleBtn) return;

  const items = () => section.querySelectorAll(':scope .accordion > details');

  toggleBtn.addEventListener('click', () => {
    const expand = toggleBtn.getAttribute('aria-expanded') !== 'true';
    for (const d of items()) d.open = expand;
    toggleBtn.setAttribute('aria-expanded', String(expand));
  });

  section.addEventListener(
    'toggle',
    (event) => {
      if (!event.target.matches('details')) return;
      const list = [...items()];
      toggleBtn.setAttribute('aria-expanded', String(list.every((d) => d.open)));
    },
    { capture: true },
  );
}

/* ================= Contact Quote Builder + Accessible Validation ================= */
function initQuoteForm() {
  const form = document.getElementById('quote-form');
  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  const serviceSelect = document.getElementById('project-type');
  const notesInput = document.getElementById('project-notes');
  const nameInput = document.getElementById('customer-name');
  const qtyInput = document.getElementById('project-qty');
  const previewEl = document.getElementById('message-preview');
  const waLink = document.getElementById('wa-send-link');
  const emailLink = document.getElementById('email-send-link');
  const copyMsgBtn = document.getElementById('copy-msg-btn');
  const msgStatus = document.getElementById('msg-copy-status');

  const preselectService = params.get('service');
  const preselectTopic = params.get('topic');
  if (preselectService && serviceSelect) {
    for (const opt of serviceSelect.options) {
      if (opt.value.toLowerCase() === preselectService.toLowerCase()) {
        serviceSelect.value = opt.value;
        break;
      }
    }
  }
  if (preselectTopic && notesInput && !notesInput.value) {
    notesInput.value = `Interested in something similar to: ${preselectTopic}`;
  }

  // Accessible :user-invalid + aria-invalid synchronization
  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const flagged = new WeakSet();
  const announcedFields = new WeakSet();

  const syncFieldAria = (el, shouldAnnounce = false) => {
    if (!el.matches?.('input, select, textarea')) return;
    const invalid = supportsUserInvalid
      ? el.matches(':user-invalid')
      : el.classList.contains('user-invalid-fallback');

    if (invalid) {
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
      if (shouldAnnounce && !announcedFields.has(el)) {
        const err = document.getElementById(el.dataset.error || '');
        if (err) announce(err.textContent.trim(), 500);
        announcedFields.add(el);
      }
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announcedFields.delete(el);
    }
  };

  form.querySelectorAll('input, select, textarea').forEach((el) => {
    el.setAttribute('aria-invalid', 'false');
  });

  form.addEventListener(
    'blur',
    (e) => {
      if (!supportsUserInvalid && e.target.checkValidity) {
        e.target.classList.toggle('user-invalid-fallback', !e.target.validity.valid);
      }
      syncFieldAria(e.target, true);
    },
    true,
  );

  form.addEventListener('input', (e) => {
    if (!supportsUserInvalid && e.target.checkValidity && e.target.classList.contains('user-invalid-fallback')) {
      e.target.classList.toggle('user-invalid-fallback', !e.target.validity.valid);
    }
    if (e.target.hasAttribute('aria-invalid')) syncFieldAria(e.target, false);
  });

  form.addEventListener(
    'invalid',
    (e) => {
      if (!supportsUserInvalid) e.target.classList.add('user-invalid-fallback');
      announcedFields.add(e.target);
      syncFieldAria(e.target, false);
    },
    true,
  );

  const buildMessage = () => {
    const name = nameInput?.value.trim() || '[Your Name]';
    const service = serviceSelect?.value || 'Personalised goodies & gifts';
    const qty = qtyInput?.value.trim() || '1';
    const notes = notesInput?.value.trim() || '[Share your idea, reference photo, size or occasion]';
    return [
      'Hi Beej 3D team,',
      `Name: ${name}`,
      `Project type: ${service}`,
      `Estimated quantity: ${qty}`,
      `Idea / details: ${notes}`,
    ].join('\n');
  };

  const refreshLinks = () => {
    const body = buildMessage();
    if (previewEl) previewEl.textContent = body;
    if (waLink) {
      waLink.href = `https://wa.me/${BEEJ3D_CONFIG.whatsappNumber}?text=${encodeURIComponent(body)}`;
    }
    if (emailLink) {
      const subject = `Beej 3D Enquiry — ${serviceSelect?.value || 'Custom Creation'}`;
      emailLink.href = `mailto:${BEEJ3D_CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
  };

  form.addEventListener('input', refreshLinks);
  form.addEventListener('change', refreshLinks);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid');
      if (!supportsUserInvalid) {
        form.querySelectorAll(':invalid').forEach((el) => {
          el.classList.add('user-invalid-fallback');
          syncFieldAria(el, false);
        });
      }
      firstInvalid?.focus();
      return;
    }
    refreshLinks();
    window.open(waLink.href, '_blank', 'noopener,noreferrer');
  });

  copyMsgBtn?.addEventListener('click', async () => {
    refreshLinks();
    try {
      await navigator.clipboard.writeText(buildMessage());
      if (msgStatus) msgStatus.textContent = 'Enquiry summary copied to clipboard.';
      announce('Enquiry summary copied to clipboard.');
    } catch {
      if (msgStatus) msgStatus.textContent = 'Select and copy the message preview above.';
    }
  });

  refreshLinks();
}

initThemeToggle();
initNavbar();
initCopyEmail();
initInstagramWidget();
initFaqAccordion();
initQuoteForm();
