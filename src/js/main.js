if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('@oddbird/popover-polyfill');
}

const STUDIO_EMAIL = 'beej3d@gmail.com';
const STUDIO_WHATSAPP = '916364959555';

// 1. Responsive Navigation
const siteHeader = document.getElementById('site-header');
const headerInner = document.getElementById('header-inner');
const siteMenu = document.getElementById('site-menu');
const menuButton = document.getElementById('menu-button');

let lastMeasuredWidth = 0;

function syncNavbarLayout() {
  if (!siteHeader || !headerInner || !siteMenu) return;

  const currentWidth = siteHeader.clientWidth;
  const wasOpen = siteMenu.matches(':popover-open') || siteMenu.classList.contains(':popover-open');
  const currentlyWide = siteHeader.classList.contains('is-wide');

  if (!currentlyWide && currentWidth <= lastMeasuredWidth && lastMeasuredWidth !== 0) {
    return;
  }
  lastMeasuredWidth = currentWidth;

  siteHeader.classList.add('is-measuring');
  siteHeader.classList.add('is-wide');
  const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth;

  if (fitsInline) {
    siteMenu.removeAttribute('popover');
    menuButton?.setAttribute('aria-expanded', 'false');
  } else {
    siteHeader.classList.remove('is-wide');
    siteMenu.setAttribute('popover', 'auto');
    if (wasOpen && typeof siteMenu.showPopover === 'function') {
      try {
        siteMenu.showPopover();
      } catch {
        // Ignore
      }
    }
  }

  requestAnimationFrame(() => {
    siteHeader.classList.remove('is-measuring');
  });
}

if (siteHeader && siteMenu) {
  const ro = new ResizeObserver(() => syncNavbarLayout());
  ro.observe(siteHeader);
  ro.observe(siteMenu);
  syncNavbarLayout();

  siteMenu.addEventListener('toggle', (e) => {
    menuButton?.setAttribute('aria-expanded', String(e.newState === 'open'));
  });
}

// 2. Copy Email + Polite Live Announcer
const announcer = document.createElement('div');
announcer.setAttribute('aria-live', 'polite');
announcer.classList.add('visually-hidden');
document.body.append(announcer);

function showCopyStatus(feedbackEl, message) {
  if (feedbackEl) feedbackEl.textContent = message;
  announcer.textContent = message;
}

document.querySelectorAll('[data-copy-email]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const feedbackId = btn.getAttribute('data-copy-feedback');
    const feedbackEl = feedbackId ? document.getElementById(feedbackId) : null;
    try {
      await navigator.clipboard.writeText(STUDIO_EMAIL);
      showCopyStatus(feedbackEl, `Copied ${STUDIO_EMAIL}`);
    } catch {
      showCopyStatus(feedbackEl, `Email: ${STUDIO_EMAIL}`);
    }
  });
});

// 3. FAQ Accordion Expand / Collapse All (services.html)
const faqSection = document.getElementById('faq-accordion');
const faqToggleAllBtn = document.getElementById('faq-toggle-all');

if (faqSection && faqToggleAllBtn) {
  const detailsList = [...faqSection.querySelectorAll(':scope > details')];

  const syncToggleBtn = () => {
    const allOpen = detailsList.every((d) => d.open);
    faqToggleAllBtn.setAttribute('aria-expanded', String(allOpen));
    faqToggleAllBtn.textContent = allOpen ? 'Collapse all' : 'Expand all';
  };

  faqToggleAllBtn.addEventListener('click', () => {
    const shouldExpand = faqToggleAllBtn.getAttribute('aria-expanded') !== 'true';
    for (const d of detailsList) d.open = shouldExpand;
    syncToggleBtn();
  });

  faqSection.addEventListener('toggle', syncToggleBtn, { capture: true });
}

// 4. Contact Quote Message Builder (contact.html)
const quoteForm = document.getElementById('quote-form');
if (quoteForm) {
  const serviceEl = document.getElementById('service');
  const qtyEl = document.getElementById('quantity');
  const nameEl = document.getElementById('full-name');
  const notesEl = document.getElementById('notes');
  const previewEl = document.getElementById('message-preview');
  const waLink = document.getElementById('wa-send-link');
  const emailLink = document.getElementById('email-send-link');
  const copyBtn = document.getElementById('copy-msg-btn');
  const copyFeedback = document.getElementById('copy-msg-feedback');

  const params = new URLSearchParams(window.location.search);
  const requestedService = params.get('service');
  if (requestedService && serviceEl) {
    const matchOption = [...serviceEl.options].find((o) => o.value === requestedService);
    if (matchOption) serviceEl.value = requestedService;
  }

  function syncLinks() {
    const service = serviceEl?.value || 'Custom 3D Prints';
    const rawQty = (qtyEl?.value || '1').trim();
    const qty = /^[1-9][0-9]*$/.test(rawQty) ? rawQty : '1';
    const sender = (nameEl?.value || '').trim();
    const notes = (notesEl?.value || '').trim() || 'Looking for a quote and recommendations.';

    const lines = [
      'Hi Ritvik (Beej 3D), I would like to inquire about a 3D print:',
      ...(sender ? [`• Name: ${sender}`] : []),
      `• Service: ${service}`,
      `• Quantity: ${qty}`,
      `• Details / Idea: ${notes}`,
    ];
    const messageText = lines.join('\n');

    if (previewEl) previewEl.textContent = messageText;
    if (waLink) {
      waLink.href = `https://wa.me/${STUDIO_WHATSAPP}?text=${encodeURIComponent(messageText)}`;
    }
    if (emailLink) {
      const subject = encodeURIComponent(`Beej 3D Inquiry — ${service}`);
      const body = encodeURIComponent(messageText);
      emailLink.href = `mailto:${STUDIO_EMAIL}?subject=${subject}&body=${body}`;
    }
  }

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
  const dirtyState = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();
  let announceTimer;
  let announcedField;

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => n.replaceWith(`${n.getAttribute('aria-label')}: `));
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };

  const announceError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + spokenText(error);
    }, 500);
  };

  const isFieldInvalid = (el) => {
    if (supportsUserInvalid) return el.matches(':user-invalid');
    return el.classList.contains('user-invalid-fallback');
  };

  const syncAria = (el, announce = false) => {
    if (!el.matches?.('input, select, textarea')) return;
    const invalid = isFieldInvalid(el);
    if (invalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  };

  quoteForm.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));

  const updateFallback = (el) => {
    if (supportsUserInvalid || !el.checkValidity) return;
    const valid = el.validity.valid;
    el.classList.toggle('user-invalid-fallback', !valid);
    el.classList.toggle('user-valid-fallback', valid);
  };

  quoteForm.addEventListener(
    'blur',
    (e) => {
      const el = e.target;
      if (!supportsUserInvalid && el.matches?.('input, select, textarea')) {
        const st = dirtyState.get(el) || { interacted: false, blurred: false };
        st.blurred = true;
        dirtyState.set(el, st);
        if (st.interacted) updateFallback(el);
      }
      syncAria(el, true);
    },
    true
  );

  quoteForm.addEventListener('input', (e) => {
    const el = e.target;
    if (!supportsUserInvalid && el.matches?.('input, select, textarea')) {
      const st = dirtyState.get(el) || { interacted: false, blurred: false };
      st.interacted = true;
      dirtyState.set(el, st);
      if (st.blurred) updateFallback(el);
    }
    if (el.hasAttribute('aria-invalid')) syncAria(el);
    syncLinks();
  });

  quoteForm.addEventListener(
    'change',
    (e) => {
      syncAria(e.target, true);
      syncLinks();
    },
    true
  );

  quoteForm.addEventListener('submit', (e) => {
    e.preventDefault();
  });

  copyBtn?.addEventListener('click', async () => {
    if (!previewEl) return;
    try {
      await navigator.clipboard.writeText(previewEl.textContent);
      showCopyStatus(copyFeedback, 'Message copied to clipboard.');
    } catch {
      showCopyStatus(copyFeedback, 'Select and copy the message box above.');
    }
  });

  syncLinks();
}
