import { MeshViewer, PRESET_MODELS, parseSTLBuffer } from './viewer3d.js';

if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('@oddbird/popover-polyfill');
}

const STUDIO_EMAIL = 'beej3d@gmail.com';
const STUDIO_WHATSAPP = '916364959555';

// 1. Responsive Navigation (navbar pattern)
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
        // Ignore if already open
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
    const isOpen = e.newState === 'open';
    menuButton?.setAttribute('aria-expanded', String(isOpen));
  });

  siteMenu.addEventListener('click', (e) => {
    if (e.target.closest('a') && !siteHeader.classList.contains('is-wide')) {
      siteMenu.hidePopover?.();
    }
  });
}

// 2. Native <dialog> Modals + Fallbacks
const viewerDialog = document.getElementById('viewer-dialog');

if (!('commandForElement' in HTMLButtonElement.prototype)) {
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[command][commandfor]');
    if (!trigger) return;
    const target = document.getElementById(trigger.getAttribute('commandfor'));
    if (!(target instanceof HTMLDialogElement)) return;
    const cmd = trigger.getAttribute('command');
    if (cmd === 'show-modal' && !target.open) target.showModal();
    else if (cmd === 'close' && target.open) target.close(trigger.value || '');
  });
}

if (!('closedBy' in HTMLDialogElement.prototype)) {
  const isOutside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, dialog)) dialog.close();
    });
  }
}

viewerDialog?.addEventListener('close', () => {
  viewerDialog.returnValue = '';
});

viewerDialog?.addEventListener('toggle', () => {
  if (viewerDialog.open) requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
});

document.querySelectorAll('[commandfor="viewer-dialog"]').forEach((btn) => {
  btn.addEventListener('click', () => {
    requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  });
});

// 3. Copy-to-Clipboard Helper for Email & Spec Message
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

// 4. Interactive STL / Model Viewer & Dual-Channel Spec Formatter
const inlineCanvas = document.getElementById('inline-viewer-canvas');
const modalCanvas = document.getElementById('modal-viewer-canvas');
const toggleRotBtn = document.getElementById('toggle-rotation-btn');
const modalToggleRotBtn = document.getElementById('modal-toggle-rotation-btn');
const resetViewBtn = document.getElementById('reset-view-btn');
const modalResetViewBtn = document.getElementById('modal-reset-view-btn');
const viewerBadge = document.getElementById('viewer-model-badge');
const modalViewerBadge = document.getElementById('modal-viewer-badge');

const estDimsEl = document.getElementById('est-dimensions');
const estVolumeEl = document.getElementById('est-volume');
const specPreviewEl = document.getElementById('spec-preview-output');
const waDispatchLink = document.getElementById('wa-dispatch-link');
const emailDispatchLink = document.getElementById('email-dispatch-link');
const copySpecBtn = document.getElementById('copy-spec-btn');
const copySpecFeedback = document.getElementById('copy-spec-feedback');

let currentModelName = 'Spiral Planter (Sample)';
let currentDimensions = '84 × 84 × 128 mm';
let currentVolume = '92 cm³';
let uploadedFileNote = 'No file selected (attach .STL / .STEP / .3MF when sending)';

const updateRotationLabels = (isRotating) => {
  const text = isRotating ? 'Pause rotation' : 'Play rotation';
  if (toggleRotBtn) toggleRotBtn.textContent = text;
  if (modalToggleRotBtn) modalToggleRotBtn.textContent = text;
};

const viewer = new MeshViewer([inlineCanvas, modalCanvas], {
  onRotationChange: updateRotationLabels,
});

// Theme Toggle (Default: dark, supports light override + storage sync)
const THEME_STORAGE_KEY = 'beej3d-color-scheme';
const schemeMeta = document.querySelector('meta[name="color-scheme"]');
const themeToggleBtn = document.getElementById('theme-toggle-btn');

function getActiveTheme() {
  if (schemeMeta?.content === 'light' || document.documentElement.dataset.theme === 'light') {
    return 'light';
  }
  return 'dark';
}

function applyTheme(theme, persist = false) {
  const next = theme === 'light' ? 'light' : 'dark';
  if (schemeMeta) schemeMeta.content = next;
  document.documentElement.dataset.theme = next;
  if (persist) {
    try {
      if (next === 'dark') localStorage.removeItem(THEME_STORAGE_KEY);
      else localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage failures
    }
  }
  viewer.redraw();
}

themeToggleBtn?.addEventListener('click', () => {
  const next = getActiveTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next, true);
  announcer.textContent = `Switched to ${next} mode.`;
});

window.addEventListener('storage', (e) => {
  if (e.key !== THEME_STORAGE_KEY) return;
  applyTheme(e.newValue === 'light' ? 'light' : 'dark', false);
});

toggleRotBtn?.addEventListener('click', () => viewer.toggleAutoRotate());
modalToggleRotBtn?.addEventListener('click', () => viewer.toggleAutoRotate());
resetViewBtn?.addEventListener('click', () => viewer.resetView());
modalResetViewBtn?.addEventListener('click', () => viewer.resetView());

const presetButtons = document.querySelectorAll('[data-preset]');
presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.getAttribute('data-preset');
    const builder = PRESET_MODELS[key];
    if (!builder) return;

    const modelData = builder();
    viewer.setModel(modelData);
    currentModelName = modelData.name;
    currentDimensions = `${modelData.dims.x} × ${modelData.dims.y} × ${modelData.dims.z} mm`;
    currentVolume = `${modelData.volumeCm3} cm³`;

    if (viewerBadge) viewerBadge.textContent = modelData.name;
    if (modalViewerBadge) modalViewerBadge.textContent = modelData.name;
    if (estDimsEl) estDimsEl.textContent = currentDimensions;
    if (estVolumeEl) estVolumeEl.textContent = currentVolume;

    presetButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    syncSpecLinks();
  });
});

// Accessible Field Validation + Live Spec Builder
const specForm = document.getElementById('quote-spec-form');
const materialEl = document.getElementById('material');
const qtyEl = document.getElementById('quantity');
const notesEl = document.getElementById('notes');
const fileInput = document.getElementById('cad-file');

function syncSpecLinks() {
  const material = materialEl?.value || 'PLA+';
  const rawQty = (qtyEl?.value || '1').trim();
  const qty = /^[1-9][0-9]*$/.test(rawQty) ? rawQty : '1';
  const notes = (notesEl?.value || '').trim() || 'Standard 0.20 mm print, advise on infill/finish.';

  const messageText = [
    'Hi Beej 3D, please share a quote for:',
    `• 3D File / Part: ${uploadedFileNote}`,
    `• Measured Size: ${currentDimensions} (${currentVolume})`,
    `• Preferred Material: ${material}`,
    `• Quantity: ${qty}`,
    `• Notes: ${notes}`,
  ].join('\n');

  if (specPreviewEl) specPreviewEl.textContent = messageText;
  if (waDispatchLink) {
    waDispatchLink.href = `https://wa.me/${STUDIO_WHATSAPP}?text=${encodeURIComponent(messageText)}`;
  }
  if (emailDispatchLink) {
    const subject = encodeURIComponent(`Beej 3D Quote Request — ${material} (Qty ${qty})`);
    const body = encodeURIComponent(messageText);
    emailDispatchLink.href = `mailto:${STUDIO_EMAIL}?subject=${subject}&body=${body}`;
  }
}

// Accessible inline validation sync (:user-invalid + aria-invalid + live announcer)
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

if (specForm) {
  specForm.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));

  const updateFallback = (el) => {
    if (supportsUserInvalid || !el.checkValidity) return;
    const valid = el.validity.valid;
    el.classList.toggle('user-invalid-fallback', !valid);
    el.classList.toggle('user-valid-fallback', valid);
  };

  specForm.addEventListener(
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

  specForm.addEventListener('input', (e) => {
    const el = e.target;
    if (!supportsUserInvalid && el.matches?.('input, select, textarea')) {
      const st = dirtyState.get(el) || { interacted: false, blurred: false };
      st.interacted = true;
      dirtyState.set(el, st);
      if (st.blurred) updateFallback(el);
    }
    if (el.hasAttribute('aria-invalid')) syncAria(el);
    syncSpecLinks();
  });

  specForm.addEventListener('change', (e) => {
    syncAria(e.target, true);
    syncSpecLinks();
  }, true);

  specForm.addEventListener('submit', (e) => {
    e.preventDefault();
  });
}

fileInput?.addEventListener('change', async () => {
  const file = fileInput.files?.[0];
  if (!file) {
    uploadedFileNote = 'No file selected (attach .STL / .STEP / .3MF when sending)';
    syncSpecLinks();
    return;
  }

  uploadedFileNote = `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
  if (file.name.toLowerCase().endsWith('.stl')) {
    try {
      const buf = await file.arrayBuffer();
      const parsed = parseSTLBuffer(buf, file.name);
      viewer.setModel(parsed);
      currentModelName = parsed.name;
      currentDimensions = `${parsed.dims.x} × ${parsed.dims.y} × ${parsed.dims.z} mm`;
      currentVolume = `${parsed.volumeCm3} cm³`;

      if (viewerBadge) viewerBadge.textContent = `STL: ${parsed.name}`;
      if (modalViewerBadge) modalViewerBadge.textContent = `STL: ${parsed.name}`;
      if (estDimsEl) estDimsEl.textContent = currentDimensions;
      if (estVolumeEl) estVolumeEl.textContent = currentVolume;

      presetButtons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
    } catch {
      if (viewerBadge) viewerBadge.textContent = `Attached: ${file.name}`;
    }
  } else {
    if (viewerBadge) viewerBadge.textContent = `Attached: ${file.name}`;
  }
  syncSpecLinks();
});

copySpecBtn?.addEventListener('click', async () => {
  if (!specPreviewEl) return;
  try {
    await navigator.clipboard.writeText(specPreviewEl.textContent);
    showCopyStatus(copySpecFeedback, 'Quote message copied to clipboard.');
  } catch {
    showCopyStatus(copySpecFeedback, 'Select and copy the message box above.');
  }
});

// Pre-select capability context links
document.querySelectorAll('[data-prefill-note]').forEach((link) => {
  link.addEventListener('click', () => {
    const note = link.getAttribute('data-prefill-note');
    if (notesEl && note) {
      notesEl.value = note;
      syncSpecLinks();
    }
  });
});

// 5. FAQ Accordion Expand / Collapse All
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

syncSpecLinks();
