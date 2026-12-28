/* ==========================================================================
   InAmigos Foundation — Smooth Interactions & Animations (Vanilla JS)
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     0. Light / Dark Theme Toggle (LocalStorage + System Preference)
     ------------------------------------------------------------------------ */
  const rootEl = document.documentElement;
  const savedTheme = localStorage.getItem('inamigos-theme');
  const initialTheme = savedTheme || 'light';
  rootEl.setAttribute('data-theme', initialTheme);

  const themeToggleBtns = document.querySelectorAll('[data-theme-toggle]');
  const updateThemeAria = (theme) => {
    themeToggleBtns.forEach((btn) => {
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      btn.setAttribute('aria-pressed', String(theme === 'dark'));
    });
  };
  updateThemeAria(initialTheme);

  themeToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTheme = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      rootEl.setAttribute('data-theme', nextTheme);
      localStorage.setItem('inamigos-theme', nextTheme);
      updateThemeAria(nextTheme);
    });
  });

  /* ------------------------------------------------------------------------
     1. Scroll Progress Bar, Header Elevation & Scroll-To-Top
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress-bar');
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  let ticking = false;

  const updateScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(scrollY / docHeight, 1) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress})`;
    }
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 18);
    }
    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle('is-visible', scrollY > 480);
    }
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollUI);
      ticking = true;
    }
  }, { passive: true });
  updateScrollUI();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     1b. Desktop Click-Triggered Dropdowns & Nested Sub-Menus
     ------------------------------------------------------------------------ */
  const navItems = Array.from(document.querySelectorAll('.desktop-nav .nav-item'));
  const closeAllDropdowns = (exceptItem = null) => {
    navItems.forEach((item) => {
      if (item !== exceptItem) {
        item.classList.remove('is-open');
        const btn = item.querySelector('[data-nav-trigger]');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    });
  };

  navItems.forEach((item) => {
    const trigger = item.querySelector('[data-nav-trigger]');
    if (!trigger) return;
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !item.classList.contains('is-open');
      closeAllDropdowns(item);
      item.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
    });
  });

  document.querySelectorAll('[data-sub-trigger]').forEach((subBtn) => {
    subBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const expanded = subBtn.getAttribute('aria-expanded') === 'true';
      subBtn.setAttribute('aria-expanded', String(!expanded));
      const panel = subBtn.nextElementSibling;
      if (panel) panel.classList.toggle('is-open', !expanded);
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.desktop-nav')) {
      closeAllDropdowns();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllDropdowns();
  });

  /* ------------------------------------------------------------------------
     2. Mobile Drawer & Accordion Menus
     ------------------------------------------------------------------------ */
  const menuBtn = document.getElementById('mobile-menu-btn');
  const dockMoreBtn = document.getElementById('ios-dock-more');
  const drawer = document.getElementById('mobile-drawer');
  const backdrop = document.getElementById('mobile-drawer-backdrop');
  const closeDrawerBtn = document.getElementById('mobile-drawer-close');

  const setDrawerOpen = (open) => {
    if (!drawer || !backdrop) return;
    drawer.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (menuBtn) menuBtn.addEventListener('click', () => setDrawerOpen(true));
  if (dockMoreBtn) dockMoreBtn.addEventListener('click', () => setDrawerOpen(true));
  if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', () => setDrawerOpen(false));
  if (backdrop) backdrop.addEventListener('click', () => setDrawerOpen(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer?.classList.contains('is-open')) {
      setDrawerOpen(false);
    }
  });

  document.querySelectorAll('.mobile-accordion-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panel = trigger.nextElementSibling;
      trigger.setAttribute('aria-expanded', String(!expanded));
      if (panel) panel.classList.toggle('is-open', !expanded);
    });
  });

  if (drawer) {
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  /* ------------------------------------------------------------------------
     2b. Mobile & Hero Dock Active State (Click + Scroll Sync)
     ------------------------------------------------------------------------ */
  const setupDockActiveState = (selector) => {
    const items = Array.from(document.querySelectorAll(selector));
    if (!items.length) return;

    const setActive = (targetItem) => {
      items.forEach((el) => el.classList.toggle('is-active', el === targetItem));
    };

    items.forEach((item) => {
      item.addEventListener('click', () => setActive(item));
    });

    // Sync active tab when scrolling to section anchors
    const sectionMap = items
      .map((item) => {
        const href = item.getAttribute('href') || '';
        if (!href.startsWith('#') || href === '#') return null;
        const sec = document.querySelector(href);
        return sec ? { item, sec } : null;
      })
      .filter(Boolean);

    if (sectionMap.length && 'IntersectionObserver' in window) {
      const dockObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const match = sectionMap.find((m) => m.sec === entry.target);
            if (match) setActive(match.item);
          }
        });
      }, { rootMargin: '-35% 0px -50% 0px' });
      sectionMap.forEach((m) => dockObserver.observe(m.sec));

      window.addEventListener('scroll', () => {
        if (window.scrollY < 180 && items[0]) setActive(items[0]);
      }, { passive: true });
    }
  };

  setupDockActiveState('.ios-dock__item');
  setupDockActiveState('.crystal-dock-item');

  /* ------------------------------------------------------------------------
     3. Hero Slideshow (Auto-play, SVG Ring Timer, Swipe & Keyboard)
     ------------------------------------------------------------------------ */
  const hero = document.getElementById('hero-slideshow');
  if (hero) {
    const slidesData = [
      {
        badge: 'Project Bachpanshala',
        title: 'Nurturing young minds. Building bright futures.',
        desc: 'Learning sessions, mentorship and school supplies help children access the opportunities they deserve.',
        ctaText: 'Explore Bachpanshala',
        ctaHref: 'causes.html#bachpanshala'
      },
      {
        badge: 'Project Udaan',
        title: 'Skills today. Independence tomorrow.',
        desc: 'Supporting women through skill development, entrepreneurship and awareness programmes.',
        ctaText: 'Explore Udaan',
        ctaHref: 'causes.html#udaan'
      },
      {
        badge: 'Project Jeev',
        title: 'Compassion for every life.',
        desc: 'Feeding, protection and shelter for animals through the care of dedicated volunteers.',
        ctaText: 'Explore Jeev',
        ctaHref: 'causes.html#jeev'
      },
      {
        badge: 'Project Sewa',
        title: 'Serving humanity with compassion.',
        desc: 'Food and essential clothing for communities, delivered through volunteer-led distribution drives.',
        ctaText: 'Explore Sewa',
        ctaHref: 'causes.html#sewa'
      },
      {
        badge: 'Project Prakriti',
        title: 'Plant for a better tomorrow.',
        desc: 'Tree plantation, clean-up drives and conservation workshops bring communities together for the environment.',
        ctaText: 'Explore Prakriti',
        ctaHref: 'causes.html#prakriti'
      }
    ];

    const slideEls = Array.from(hero.querySelectorAll('.hero__slide'));
    const textGroup = document.getElementById('hero-text-group');
    const badgeEl = document.getElementById('hero-badge');
    const titleEl = document.getElementById('hero-title');
    const descEl = document.getElementById('hero-desc');
    const ctaEl = document.getElementById('hero-cta');
    const ctaTextEl = document.getElementById('hero-cta-text');
    const counterEl = document.getElementById('hero-counter');
    const prevBtn = document.getElementById('hero-prev');
    const nextBtn = document.getElementById('hero-next');
    const toggleBtn = document.getElementById('hero-toggle');
    const ringEl = document.getElementById('hero-ring-progress');

    const SLIDE_DURATION = 6000;
    const CIRCUMFERENCE = 125.6;
    let currentIndex = 0;
    let isPlaying = !prefersReducedMotion;
    let startTime = performance.now();
    let rafId = null;

    const renderSlide = (index) => {
      currentIndex = (index + slidesData.length) % slidesData.length;
      const data = slidesData[currentIndex];

      slideEls.forEach((el, i) => el.classList.toggle('is-active', i === currentIndex));

      if (textGroup) {
        textGroup.classList.remove('is-entering');
        void textGroup.offsetWidth; // trigger reflow for crisp re-entry
        if (badgeEl) badgeEl.textContent = data.badge;
        if (titleEl) titleEl.textContent = data.title;
        if (descEl) descEl.textContent = data.desc;
        if (ctaEl) ctaEl.setAttribute('href', data.ctaHref);
        if (ctaTextEl) ctaTextEl.textContent = data.ctaText;
        textGroup.classList.add('is-entering');
      }

      if (counterEl) {
        counterEl.textContent = `${currentIndex + 1} / ${slidesData.length}`;
      }
      startTime = performance.now();
      if (ringEl) ringEl.style.strokeDashoffset = String(CIRCUMFERENCE);
    };

    const updateToggleIcon = () => {
      if (!toggleBtn) return;
      toggleBtn.setAttribute('aria-label', isPlaying ? 'Pause slideshow' : 'Play slideshow');
      toggleBtn.innerHTML = isPlaying
        ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>'
        : '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
    };

    const tick = (now) => {
      if (isPlaying) {
        const elapsed = now - startTime;
        const fraction = Math.min(elapsed / SLIDE_DURATION, 1);
        if (ringEl) {
          ringEl.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - fraction));
        }
        if (elapsed >= SLIDE_DURATION) {
          renderSlide(currentIndex + 1);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    if (prevBtn) prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        isPlaying = !isPlaying;
        startTime = performance.now();
        updateToggleIcon();
      });
    }

    // Touch swipe support for mobile
    let touchStartX = 0;
    hero.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 48) {
        renderSlide(diff < 0 ? currentIndex + 1 : currentIndex - 1);
      }
    }, { passive: true });

    updateToggleIcon();
    renderSlide(0);
    if (!prefersReducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }
    window.addEventListener('beforeunload', () => {
      if (rafId) cancelAnimationFrame(rafId);
    });
  }

  /* ------------------------------------------------------------------------
     3b. Hero 2.5s Automatic Horizontal-Wipe Project Slideshow
     ------------------------------------------------------------------------ */
  const autoSlideshow = document.getElementById('hero-auto-slideshow');
  if (autoSlideshow) {
    const track = autoSlideshow.querySelector('.hero-slideshow-track');
    const slides = Array.from(autoSlideshow.querySelectorAll('.hero-slide'));
    const dots = Array.from(autoSlideshow.querySelectorAll('.hero-slide__dot'));
    let activeIdx = 0;
    let timer = null;

    const showSlide = (idx) => {
      activeIdx = (idx + slides.length) % slides.length;
      if (track) {
        track.style.transform = `translateX(-${activeIdx * 100}%)`;
      }
      slides.forEach((s, i) => s.classList.toggle('is-active', i === activeIdx));
      dots.forEach((d, i) => d.classList.toggle('is-active', i === activeIdx));
    };

    const startAuto = () => {
      if (prefersReducedMotion || slides.length < 2) return;
      clearInterval(timer);
      timer = setInterval(() => showSlide(activeIdx + 1), 2500);
    };

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        showSlide(i);
        startAuto();
      });
    });

    // Touch swipe support on mobile
    let touchStartX = 0;
    autoSlideshow.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    autoSlideshow.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 40) {
        showSlide(diff < 0 ? activeIdx + 1 : activeIdx - 1);
        startAuto();
      }
    }, { passive: true });

    autoSlideshow.addEventListener('mouseenter', () => clearInterval(timer));
    autoSlideshow.addEventListener('mouseleave', startAuto);

    showSlide(0);
    startAuto();
  }

  /* ------------------------------------------------------------------------
     4. Scroll Reveal & Count-Up Statistics (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  }

  // Count-up stats
  const statEls = document.querySelectorAll('[data-count-to]');
  const animateCount = (el) => {
    const target = Number(el.getAttribute('data-count-to'));
    const suffix = el.getAttribute('data-count-suffix') || '';
    const duration = 1600;
    const start = performance.now();

    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 4); // easeOutQuart
      const value = Math.round(target * eased);
      el.textContent = value.toLocaleString('en-IN') + suffix;
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString('en-IN') + suffix;
      }
    };
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const countObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    statEls.forEach((el) => countObserver.observe(el));
  } else {
    statEls.forEach((el) => {
      const target = Number(el.getAttribute('data-count-to'));
      const suffix = el.getAttribute('data-count-suffix') || '';
      el.textContent = target.toLocaleString('en-IN') + suffix;
    });
  }

  /* ------------------------------------------------------------------------
     5. Gallery Carousel Controls
     ------------------------------------------------------------------------ */
  const galleryTrack = document.getElementById('gallery-track');
  const galleryPrev = document.getElementById('gallery-prev');
  const galleryNext = document.getElementById('gallery-next');

  if (galleryTrack && galleryPrev && galleryNext) {
    const scrollByCard = (dir) => {
      const card = galleryTrack.querySelector('.gallery-card');
      const step = card ? card.getBoundingClientRect().width + 20 : 320;
      galleryTrack.scrollBy({ left: dir * step, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    };
    galleryPrev.addEventListener('click', () => scrollByCard(-1));
    galleryNext.addEventListener('click', () => scrollByCard(1));
  }

  /* ------------------------------------------------------------------------
     6. Interactive Forms, Donation Chips & FAQ Accordions
     ------------------------------------------------------------------------ */
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = newsletterForm.querySelector('input[type="email"]');
      const feedback = document.getElementById('newsletter-feedback');
      if (emailInput && feedback) {
        feedback.textContent = `Thank you! ${emailInput.value} has been subscribed to InAmigos Foundation updates.`;
        emailInput.value = '';
      }
    });
  }

  // Donation Amount Chips
  const amountChips = document.querySelectorAll('.amount-chip');
  const customAmountInput = document.getElementById('custom-amount');
  amountChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      amountChips.forEach((c) => c.classList.remove('is-selected'));
      chip.classList.add('is-selected');
      if (customAmountInput) {
        customAmountInput.value = chip.getAttribute('data-amount') || '';
      }
    });
  });

  // Generic Interactive Form Handler for sub-pages
  document.querySelectorAll('[data-interactive-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const feedback = form.querySelector('.form-feedback');
      const msg = form.getAttribute('data-success-msg') || 'Thank you! Your submission has been received.';
      if (feedback) {
        feedback.textContent = msg;
      }
      form.reset();
    });
  });

  // Vision & Mission Interactive Tabs
  const vmTabs = document.querySelectorAll('[data-vm-tab]');
  const vmPanels = document.querySelectorAll('[data-vm-panel]');
  vmTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-vm-tab');
      vmTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      vmPanels.forEach((p) => {
        p.style.display = p.getAttribute('data-vm-panel') === target ? 'block' : 'none';
      });
    });
  });

  // Gallery Category Filter (resources.html)
  const filterBtns = document.querySelectorAll('[data-gallery-filter]');
  const filterCards = document.querySelectorAll('[data-gallery-cat]');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-gallery-filter');
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      filterCards.forEach((card) => {
        const match = cat === 'all' || card.getAttribute('data-gallery-cat') === cat;
        card.style.display = match ? '' : 'none';
      });
    });
  });

  // FAQ Accordions
  document.querySelectorAll('.faq-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      const body = btn.nextElementSibling;
      if (body) body.classList.toggle('is-open', !expanded);
    });
  });

  /* ------------------------------------------------------------------------
     7. Graceful Image Fallback (Never show broken image icons)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('img[data-fallback]').forEach((img) => {
    img.addEventListener('error', () => {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = '1';
      const label = encodeURIComponent(img.getAttribute('alt') || 'InAmigos Foundation');
      img.src = `data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 500'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231b4b36'/%3E%3Cstop offset='100%25' stop-color='%233e8760'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='500' fill='url(%23g)'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23e5f0b8' font-family='sans-serif' font-size='24' font-weight='600'%3E${label}%3C/text%3E%3C/svg%3E`;
    });
  });
})();
