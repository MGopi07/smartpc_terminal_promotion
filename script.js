/**
 * SMART-D / SMART PC — Self-Service Betting Terminals (Namibia)
 * Interactive behavior, accessible form validation, and scroll enhancements
 */

(() => {
  'use strict';

  const initIcons = () => {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  };

  /* ------------------------------------------------------------------------
     0. Theme Switcher (Navy Cyan <-> Royal Purple & Gold)
     ------------------------------------------------------------------------ */
  const initThemeSwitcher = () => {
    const toggleBtn = document.getElementById('theme-toggle');
    const labelEl = toggleBtn?.querySelector('.theme-label');
    const STORAGE_KEY = 'smart_terminal_theme';

    const applyTheme = (theme) => {
      const isRoyal = theme === 'royal';
      if (isRoyal) {
        document.documentElement.setAttribute('data-theme', 'royal');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', String(isRoyal));
      }
      if (labelEl) {
        labelEl.textContent = isRoyal ? 'Navy Cyan' : 'Graphite Gold';
      }

      // Swap theme-matched product images
      document.querySelectorAll('img[data-theme-navy][data-theme-royal]').forEach((img) => {
        const targetSrc = isRoyal ? img.dataset.themeRoyal : img.dataset.themeNavy;
        if (targetSrc && img.getAttribute('src') !== targetSrc) {
          img.setAttribute('src', targetSrc);
        }
      });
    };

    const saved = localStorage.getItem(STORAGE_KEY);
    applyTheme(saved === 'royal' ? 'royal' : 'navy');

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'royal' ? 'navy' : 'royal';
        applyTheme(next);
        localStorage.setItem(STORAGE_KEY, next);
      });
    }
  };

  /* ------------------------------------------------------------------------
     0B. Smooth Scroll (Lenis with reduced-motion respect & anchor offset)
     ------------------------------------------------------------------------ */
  const initSmoothScroll = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || typeof window.Lenis !== 'function') return;

    const lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.1,
    });

    const raf = (time) => {
      lenis.raf(time);
      window.requestAnimationFrame(raf);
    };
    window.requestAnimationFrame(raf);

    // Smoothly scroll all internal #anchor links with header offset
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (event) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        event.preventDefault();
        lenis.scrollTo(target, {
          offset: href === '#home' ? 0 : -88,
          duration: 1.1,
        });
      });
    });
  };

  /* ------------------------------------------------------------------------
     1. Sticky Header Elevation via IntersectionObserver
     ------------------------------------------------------------------------ */
  const initStickyHeader = () => {
    const header = document.getElementById('site-header');
    const sentinel = document.querySelector('.scroll-sentinel');
    if (!header || !sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        header.classList.toggle('is-scrolled', !entry.isIntersecting);
      },
      { threshold: 0 }
    );
    observer.observe(sentinel);
  };

  /* ------------------------------------------------------------------------
     2. Off-Canvas Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const initMobileNav = () => {
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const closeBtn = document.getElementById('mobile-drawer-close');
    const drawer = document.getElementById('mobile-nav-drawer');
    const backdrop = document.getElementById('mobile-nav-backdrop');
    if (!toggleBtn || !drawer) return;

    const setMenuState = (open) => {
      toggleBtn.setAttribute('aria-expanded', String(open));
      toggleBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      if (backdrop) {
        backdrop.classList.toggle('is-open', open);
      }
      document.body.style.overflow = open ? 'hidden' : '';
    };

    toggleBtn.addEventListener('click', () => {
      const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      setMenuState(!isExpanded);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        setMenuState(false);
        toggleBtn.focus();
      });
    }

    if (backdrop) {
      backdrop.addEventListener('click', () => setMenuState(false));
    }

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
        setMenuState(false);
        toggleBtn.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 768 && drawer.classList.contains('is-open')) {
        setMenuState(false);
      }
    });
  };

  /* ------------------------------------------------------------------------
     3. Subtle Scroll Reveal (Respecting Reduced Motion)
     ------------------------------------------------------------------------ */
  const initScrollReveal = () => {
    const elements = document.querySelectorAll('[data-reveal]');
    if (!elements.length) return;

    // Assign subtle stagger delays to sibling reveal cards inside grids
    document.querySelectorAll('.grid').forEach((grid) => {
      const items = grid.querySelectorAll(':scope > [data-reveal]');
      items.forEach((item, index) => {
        item.style.setProperty('--reveal-delay', `${index * 85}ms`);
      });
    });

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  };

  /* ------------------------------------------------------------------------
     4. Accessible Form Validation & API-Ready Submission
     ------------------------------------------------------------------------ */
  const initEnquiryForm = () => {
    const form = document.getElementById('enquiry-form');
    if (!form) return;

    const submitBtn = document.getElementById('submit-enquiry-btn');
    const submitLabel = submitBtn?.querySelector('.btn-label');
    const successBanner = document.getElementById('form-status-success');
    const errorBanner = document.getElementById('form-status-error');
    const controls = [...form.querySelectorAll('input, select, textarea')];

    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
    const dirtyState = new WeakMap();
    const flagged = new WeakSet();
    const announced = new WeakSet();

    // Polite live region for screen reader error announcements
    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.classList.add('visually-hidden');
    document.body.append(announcer);
    let announceTimer;
    let announcedField;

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

    const spokenText = (node) => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
        n.replaceWith(`${n.getAttribute('aria-label')}: `);
      });
      return copy.textContent.replace(/\s+/g, ' ').trim();
    };

    const announceError = (el) => {
      const errorEl = document.getElementById(el.dataset.error);
      if (!errorEl) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(errorEl);
      }, 450);
    };

    const isFieldUserInvalid = (el) => {
      if (supportsUserInvalid) return el.matches(':user-invalid');
      const state = dirtyState.get(el);
      return Boolean(state?.hasBlurred && !el.validity.valid);
    };

    const syncAria = (el, announce = false) => {
      if (!el.matches?.('input, select, textarea')) return;
      const invalid = isFieldUserInvalid(el);

      if (!supportsUserInvalid) {
        const state = dirtyState.get(el);
        if (state?.hasBlurred) {
          el.classList.toggle('user-invalid-fallback', !el.validity.valid);
          el.classList.toggle('user-valid-fallback', el.validity.valid);
        }
      }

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

    // Initialize every field at aria-invalid="false"
    controls.forEach((el) => syncAria(el));

    form.addEventListener(
      'blur',
      (e) => {
        const el = e.target;
        if (!el.matches?.('input, select, textarea')) return;
        const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
        state.hasBlurred = true;
        dirtyState.set(el, state);
        syncAria(el, true);
      },
      true
    );

    form.addEventListener('input', (e) => {
      const el = e.target;
      if (!el.matches?.('input, select, textarea')) return;
      const state = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      dirtyState.set(el, state);
      if (el.hasAttribute('aria-invalid')) syncAria(el);
    });

    form.addEventListener(
      'invalid',
      (e) => {
        const el = e.target;
        dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
        announced.add(el);
        syncAria(el);
      },
      true
    );

    form.addEventListener('reset', () => {
      controls.forEach((el) => {
        dirtyState.delete(el);
        el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
      });
      setTimeout(() => controls.forEach((el) => syncAria(el)));
    });

    /**
     * Backend API integration point.
     * Replace `endpoint` with your production enquiry endpoint when ready.
     */
    const submitEnquiry = async (payload) => {
      const endpoint = form.dataset.endpoint || '';
      if (endpoint) {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        return response.json().catch(() => ({ ok: true }));
      }

      // Local demo simulation when no backend endpoint is configured
      await new Promise((resolve) => setTimeout(resolve, 550));
      return { ok: true, payload };
    };

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (successBanner) successBanner.hidden = true;
      if (errorBanner) errorBanner.hidden = true;

      // Mark all controls as interacted and check native validity
      let firstInvalid = null;
      controls.forEach((el) => {
        dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
        if (!el.checkValidity() && !firstInvalid) {
          firstInvalid = el;
        }
        syncAria(el);
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const formData = new FormData(form);
      const payload = {
        fullName: String(formData.get('fullName') || '').trim(),
        email: String(formData.get('email') || '').trim(),
        phone: String(formData.get('phone') || '').trim(),
        company: String(formData.get('company') || '').trim(),
        message: String(formData.get('message') || '').trim(),
        market: 'Namibia',
        submittedAt: new Date().toISOString(),
      };

      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = 'Submitting...';

      try {
        await submitEnquiry(payload);
        form.reset();
        if (successBanner) successBanner.hidden = false;
      } catch (err) {
        console.error('Enquiry submission failed:', err);
        if (errorBanner) errorBanner.hidden = false;
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = 'Submit Enquiry';
      }
    });
  };

  /* ------------------------------------------------------------------------
     5. Footer Year
     ------------------------------------------------------------------------ */
  const initFooterYear = () => {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    initThemeSwitcher();
    initSmoothScroll();
    initIcons();
    initStickyHeader();
    initMobileNav();
    initScrollReveal();
    initEnquiryForm();
    initFooterYear();
  });
})();
