if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('@oddbird/popover-polyfill');
}

/**
 * Single source of truth for Beej3D contact and Instagram widget state.
 */
export const BEEJ3D_CONFIG = {
  email: 'support@beej3d.com',
  whatsappNumber: '916364959555',
  whatsappDisplay: '+91 63649 59555',
  instagramUrl: 'https://www.instagram.com/beej_3d?gwpx=MTFiazdnamZxcnprag==',
  instagramHandle: '@beej_3d',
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

/**
 * Builds one live post card element from an API response item.
 * Mirrors the HTML structure of the static concept cards in gallery.html.
 */
function buildLivePostCard(post) {
  const article = document.createElement('article');
  article.className = 'ig-post';
  article.dataset.igPost = '';
  article.dataset.igLive = 'true';

  // Caption: first line is usually the "title", rest is description
  const lines = (post.caption || '').split('\n').filter(Boolean);
  const title = lines[0]?.slice(0, 80) || 'Beej3D Creation';
  const desc = lines.slice(1).join(' ').slice(0, 220) || 'View this creation on Instagram.';
  const dateStr = post.timestamp
    ? new Date(post.timestamp).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' })
    : 'Instagram';

  article.dataset.igTitle = title;
  article.dataset.igDesc = desc;
  article.dataset.igCategoryLabel = 'Beej3D';
  // Only allow genuine Instagram links
  article.dataset.igPermalink = /^https:\/\/(www\.)?instagram\.com\//.test(post.permalink || '')
    ? post.permalink
    : '';

  // Built with DOM APIs (not innerHTML) so captions can never inject markup.
  const visual = document.createElement('div');
  visual.className = 'ig-post-visual';
  const img = document.createElement('img');
  img.className = 'ig-post-photo';
  img.src = post.mediaUrl;
  img.alt = title;
  img.width = 464;
  img.height = 290;
  img.loading = 'lazy';
  img.referrerPolicy = 'no-referrer';
  visual.append(img);

  const body = document.createElement('div');
  body.className = 'ig-post-body';
  const cat = document.createElement('span');
  cat.className = 'ig-post-cat';
  cat.textContent = dateStr;
  const heading = document.createElement('h3');
  heading.className = 'ig-post-title';
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'ig-post-trigger';
  trigger.textContent = title;
  heading.append(trigger);
  const caption = document.createElement('p');
  caption.className = 'ig-post-caption';
  caption.textContent = desc.length > 100 ? `${desc.slice(0, 100)}…` : desc;
  body.append(cat, heading, caption);

  article.append(visual, body);
  return article;
}

function initInstagramWidget() {
  // Sync Instagram URL across all widget follow-links
  document.querySelectorAll('[data-instagram-action]').forEach((el) => {
    if (BEEJ3D_CONFIG.instagramUrl && el.tagName === 'A') {
      el.href = BEEJ3D_CONFIG.instagramUrl;
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    }
  });

  // Wire dialog close button
  const dialog = document.getElementById('ig-preview-dialog');
  const closeBtn = dialog?.querySelector('[data-ig-modal-close]');
  closeBtn?.addEventListener('click', () => dialog.close());

  // Wire filter chips (works for both static and live cards)
  const wireFilters = (widget) => {
    const chips = widget.querySelectorAll('[data-ig-filter]');
    const getPosts = () => widget.querySelectorAll('[data-ig-post]');
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const cat = chip.dataset.igFilter;
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        let visibleCount = 0;
        getPosts().forEach((post) => {
          // Live posts have no category tag — always show them
          const postCat = post.dataset.igCategory;
          const match = cat === 'all' || !postCat || postCat === cat;
          post.hidden = !match;
          if (match) visibleCount += 1;
        });
        widget.querySelector('[data-mobile-carousel]')?._carouselRefresh?.();
        announce(`Showing ${visibleCount} ${visibleCount === 1 ? 'post' : 'posts'}`);
      });
    });
  };

  // Wire post-click → open dialog
  const wirePostClick = (post) => {
    post.addEventListener('click', () => {
      if (!dialog) return;
      const title = post.dataset.igTitle || 'Beej3D Creation';
      const cat = post.dataset.igCategoryLabel || 'Beej3D';
      const desc = post.dataset.igDesc || '';
      const permalink = post.dataset.igPermalink || '';

      const titleEl = dialog.querySelector('[data-ig-modal-title]');
      const catEl = dialog.querySelector('[data-ig-modal-cat]');
      const descEl = dialog.querySelector('[data-ig-modal-desc]');
      const enquiryLink = dialog.querySelector('[data-ig-modal-enquiry]');

      if (titleEl) titleEl.textContent = title;
      if (catEl) catEl.textContent = cat;
      if (descEl) descEl.textContent = desc;
      if (enquiryLink) {
        // For live posts, link directly to Instagram post; fallback to enquiry form
        if (permalink) {
          enquiryLink.href = permalink;
          enquiryLink.target = '_blank';
          enquiryLink.rel = 'noopener noreferrer';
          enquiryLink.textContent = 'View on Instagram';
        } else {
          const params = new URLSearchParams({ topic: title });
          enquiryLink.href = `contact.html?${params.toString()}#enquire`;
          enquiryLink.target = '';
          enquiryLink.textContent = 'Send an enquiry';
        }
      }
      dialog.showModal();
    });
  };

  document.querySelectorAll('[data-ig-widget]').forEach((widget) => {
    // Wire filters and existing static cards
    wireFilters(widget);
    widget.querySelectorAll('[data-ig-post]').forEach(wirePostClick);

    // --- Fetch live posts from /api/instagram-feed ---
    const grid = widget.querySelector('[data-mobile-carousel]');
    if (!grid) return;

    // Show a subtle loading state on the grid
    grid.dataset.igLoading = 'true';

    fetch('/api/instagram-feed')
      .then((r) => {
        if (!r.ok) throw new Error(`API ${r.status}`);
        return r.json();
      })
      .then(({ posts }) => {
        if (!posts?.length) return; // no posts yet — static cards stay

        // Remove static concept placeholder cards (they have no data-ig-live)
        grid.querySelectorAll('[data-ig-post]:not([data-ig-live])').forEach((el) => el.remove());

        // Inject live cards
        posts.forEach((post) => {
          const card = buildLivePostCard(post);
          wirePostClick(card);
          grid.append(card);
        });

        // Refresh carousel dots to match new card count
        grid._carouselRefresh?.();
        announce(`Loaded ${posts.length} posts from @beej_3d`);
      })
      .catch((err) => {
        // Non-fatal: static placeholder cards remain visible
        console.warn('[ig-feed] Could not load live posts:', err.message);
      })
      .finally(() => {
        delete grid.dataset.igLoading;
      });
  });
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
      'Hi Beej3D team,',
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
      const subject = `Beej3D Enquiry — ${serviceSelect?.value || 'Custom Creation'}`;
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

/* ================= Mobile Looping Swipe Gallery Panels ================= */
function initMobileCarousels() {
  const mobileQuery = window.matchMedia('(max-width: 760px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const supportsSiblingCount = CSS.supports('order: sibling-count()');
  const supportsScrollEnd = 'onscrollend' in window;
  const controllers = [];

  document.querySelectorAll('[data-mobile-carousel]').forEach((track) => {
    const label = track.dataset.mobileCarousel || 'Gallery items';
    const shell = document.createElement('div');
    shell.className = 'carousel-shell';
    shell.setAttribute('role', 'region');
    shell.setAttribute('aria-roledescription', 'carousel');
    shell.setAttribute('aria-label', label);

    track.parentNode.insertBefore(shell, track);

    const markersNav = document.createElement('nav');
    markersNav.className = 'carousel-markers';
    markersNav.setAttribute('aria-label', `Choose item in ${label}`);

    track.setAttribute('tabindex', '0');
    track.setAttribute('role', 'group');
    track.setAttribute('aria-label', 'Slides');

    const status = document.createElement('p');
    status.className = 'visually-hidden';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');

    shell.append(track, markersNav, status);

    let settledIdx = -1;
    let pendingTarget = null;
    let pendingTargetLeft = null;
    let queuedDirection = 0;
    let rafId = 0;
    let scrollFallbackTimer = 0;

    const getAllSlides = () => [...track.children];
    const getVisibleSlides = () => getAllSlides().filter((el) => !el.hidden);
    const getVisualSlides = () => [...getVisibleSlides()].sort((a, b) => a.offsetLeft - b.offsetLeft);
    const usesOrderLoop = () => {
      const all = getAllSlides();
      return mobileQuery.matches && all.length >= 3 && all.every((el) => !el.hidden);
    };

    const getCenterOffset = (slide) => slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;

    const getNearestOrigIndex = () => {
      const visible = getVisibleSlides();
      if (!visible.length) return 0;
      const trackCenter = track.scrollLeft + track.clientWidth / 2;
      let bestIdx = 0;
      let bestDist = Infinity;
      visible.forEach((slide, idx) => {
        const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
        const dist = Math.abs(slideCenter - trackCenter);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      return bestIdx;
    };

    const rebuildMarkers = () => {
      const visible = getVisibleSlides();
      markersNav.innerHTML = '';
      visible.forEach((slide, idx) => {
        slide.setAttribute('role', 'group');
        slide.setAttribute('aria-roledescription', 'slide');
        slide.setAttribute('aria-label', `${idx + 1} of ${visible.length}`);

        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carousel-marker';
        dot.setAttribute('aria-label', `Go to item ${idx + 1} of ${visible.length}`);
        dot.dataset.slideIndex = String(idx);
        dot.addEventListener('click', () => goToOriginalIndex(idx));
        markersNav.append(dot);
      });

      if (usesOrderLoop()) {
        track.dataset.carouselLoop = 'order';
        if (!supportsSiblingCount) {
          track.style.setProperty('--children-count', String(visible.length));
        }
      } else {
        delete track.dataset.carouselLoop;
        track.style.removeProperty('--children-count');
        track.style.removeProperty('--current');
      }

      markersNav.hidden = visible.length <= 1;
    };

    const updateMarkerAndCounterUI = (origIdx) => {
      const visible = getVisibleSlides();
      const total = visible.length;
      if (!total) return;
      markersNav.querySelectorAll('.carousel-marker').forEach((dot, idx) => {
        if (idx === origIdx) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    };

    const scrollToSlideInstantOrSmooth = (slide, smooth = true) => {
      const delta = getCenterOffset(slide) - track.scrollLeft;
      track.scrollBy({
        left: delta,
        behavior: smooth && !reducedMotion.matches ? 'smooth' : 'instant',
      });
    };

    const applyParkingWithCompensation = (origIdx, lockOverflow = true) => {
      const visible = getVisibleSlides();
      if (!visible[origIdx] || !usesOrderLoop()) return;
      const beforeSlide = visible[origIdx];
      const beforeLeft = beforeSlide.offsetLeft;

      track.style.scrollSnapType = 'none';
      if (lockOverflow) track.style.overflowX = 'hidden';
      track.style.setProperty('--current', String(origIdx));

      const afterLeft = beforeSlide.offsetLeft;
      if (afterLeft !== beforeLeft) {
        track.scrollBy({ left: afterLeft - beforeLeft, behavior: 'instant' });
      }
      track.style.scrollSnapType = '';

      if (lockOverflow) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            track.style.overflowX = '';
          });
        });
      }
    };

    const goToOriginalIndex = (targetOrigIdx) => {
      if (!mobileQuery.matches) return;
      const visible = getVisibleSlides();
      const targetSlide = visible[targetOrigIdx];
      if (!targetSlide) return;

      const currentOrig = pendingTarget ?? getNearestOrigIndex();
      if (targetOrigIdx === currentOrig) return;

      // Reset to DOM sequence before jumping via marker so direct trips never wrap awkwardly
      if (usesOrderLoop()) {
        const currentSlide = visible[currentOrig] || visible[0];
        const beforeLeft = currentSlide.offsetLeft;
        track.style.scrollSnapType = 'none';
        track.style.setProperty('--current', 'initial');
        const afterLeft = currentSlide.offsetLeft;
        if (afterLeft !== beforeLeft) {
          track.scrollBy({ left: afterLeft - beforeLeft, behavior: 'instant' });
        }
        track.style.scrollSnapType = '';
      }

      pendingTarget = targetOrigIdx;
      pendingTargetLeft = track.scrollLeft;
      updateMarkerAndCounterUI(targetOrigIdx);
      scrollToSlideInstantOrSmooth(targetSlide, true);
    };

    const stepDirection = (dir) => {
      if (!mobileQuery.matches) return;
      const visible = getVisibleSlides();
      if (visible.length <= 1) return;

      // Hold rapid arrow click if slides are currently unparked for a marker jump
      if (usesOrderLoop() && track.style.getPropertyValue('--current') === 'initial') {
        queuedDirection = dir;
        return;
      }

      const visual = getVisualSlides();
      const currentOrig = pendingTarget ?? getNearestOrigIndex();
      const currentSlide = visible[currentOrig];
      const visualIdx = Math.max(0, visual.indexOf(currentSlide));

      let nextVisualIdx = visualIdx + dir;
      if (nextVisualIdx < 0) nextVisualIdx = visual.length - 1;
      if (nextVisualIdx >= visual.length) nextVisualIdx = 0;

      const nextSlide = visual[nextVisualIdx];
      const nextOrigIdx = visible.indexOf(nextSlide);
      pendingTarget = nextOrigIdx;
      pendingTargetLeft = track.scrollLeft;
      updateMarkerAndCounterUI(nextOrigIdx);
      scrollToSlideInstantOrSmooth(nextSlide, true);
    };

    const handleScrollSettled = () => {
      if (!mobileQuery.matches) return;
      const visible = getVisibleSlides();
      if (!visible.length) return;

      // Ignore scrollend belonging to an earlier scroll when a new target was just requested from that exact position
      if (pendingTarget !== null && pendingTargetLeft !== null && Math.abs(track.scrollLeft - pendingTargetLeft) < 2) {
        return;
      }

      const currentIdx = getNearestOrigIndex();
      pendingTarget = null;
      pendingTargetLeft = null;

      if (usesOrderLoop()) {
        const hadQueued = queuedDirection !== 0;
        applyParkingWithCompensation(currentIdx, !hadQueued);
      }

      updateMarkerAndCounterUI(currentIdx);

      if (settledIdx !== -1 && settledIdx !== currentIdx) {
        status.textContent = `Item ${currentIdx + 1} of ${visible.length}`;
      }
      settledIdx = currentIdx;

      if (queuedDirection !== 0) {
        const dir = queuedDirection;
        queuedDirection = 0;
        stepDirection(dir);
      }
    };

    track.addEventListener('keydown', (event) => {
      if (!mobileQuery.matches || event.target !== track) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepDirection(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepDirection(1);
      }
    });

    track.addEventListener(
      'scroll',
      () => {
        if (!mobileQuery.matches) return;
        if (pendingTarget === null && !rafId) {
          rafId = requestAnimationFrame(() => {
            rafId = 0;
            updateMarkerAndCounterUI(getNearestOrigIndex());
          });
        }
        if (!supportsScrollEnd) {
          clearTimeout(scrollFallbackTimer);
          scrollFallbackTimer = setTimeout(handleScrollSettled, 130);
        }
      },
      { passive: true },
    );

    if (supportsScrollEnd) {
      track.addEventListener('scrollend', handleScrollSettled);
    }

    const syncForViewport = () => {
      rebuildMarkers();
      if (mobileQuery.matches) {
        settledIdx = 0;
        track.scrollTo({ left: 0, behavior: 'instant' });
        if (usesOrderLoop()) {
          applyParkingWithCompensation(0, false);
        }
        updateMarkerAndCounterUI(0);
      } else {
        delete track.dataset.carouselLoop;
        track.style.removeProperty('--current');
        track.style.removeProperty('--children-count');
        track.style.removeProperty('overflow-x');
        track.style.removeProperty('scroll-snap-type');
      }
    };

    track._carouselRefresh = () => {
      pendingTarget = null;
      queuedDirection = 0;
      settledIdx = -1;
      syncForViewport();
    };

    syncForViewport();
    controllers.push(syncForViewport);
  });

  mobileQuery.addEventListener('change', () => {
    controllers.forEach((sync) => sync());
  });
}

initThemeToggle();
initNavbar();
initCopyEmail();
initInstagramWidget();
initMobileCarousels();
initFaqAccordion();
initQuoteForm();