/* ==========================================================================
   SkillBridge Academy — Interactive Behaviors
   Header state, scroll progress, tabs, filters, modal, FAQ & form handler
   ========================================================================== */

(() => {
  const header = document.getElementById("siteHeader");
  const progressBar = document.getElementById("scrollProgressBar");
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  /* 1. Sticky Floating Header (Hide on scroll down, reveal on up) & Scroll Progress */
  let lastScrollY = window.scrollY;
  const onScroll = () => {
    const scrollTop = window.scrollY;
    header?.classList.toggle("is-scrolled", scrollTop > 24);

    if (header && mobileDrawer?.hidden !== false) {
      if (scrollTop > 240 && scrollTop > lastScrollY + 6) {
        header.classList.add("is-hidden");
      } else if (scrollTop < lastScrollY - 4 || scrollTop <= 240) {
        header.classList.remove("is-hidden");
      }
    }
    lastScrollY = scrollTop;

    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      progressBar.style.width = `${pct}%`;
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* 1b. Active section highlight synced across Floating Navbar & Mobile Dock */
  const navTargets = document.querySelectorAll("[data-nav-section]");
  const trackedSections = ["home", "about", "services", "process", "stories", "faq", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window && trackedSections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navTargets.forEach((link) => {
              link.classList.toggle("is-active", link.dataset.navSection === id);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    trackedSections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* 1c. Subtle liquid spotlight glow following pointer on service cards */
  document.querySelectorAll(".service-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  /* 2. Mobile Navigation Drawer */
  const closeDrawer = () => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", "false");
    mobileDrawer.hidden = true;
  };

  menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    if (mobileDrawer) mobileDrawer.hidden = isOpen;
  });

  mobileDrawer?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeDrawer);
  });

  /* 3. Reveal on Scroll */
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  /* 4. Animated Hero Stat Counters */
  const counters = document.querySelectorAll("[data-counter]");
  const animateCounter = (el) => {
    const target = Number(el.dataset.counter || 0);
    const suffix = el.dataset.suffix || "";
    const duration = 900;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      el.textContent = `${value.toLocaleString("en-IN")}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ("IntersectionObserver" in window && counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  }

  /* 5. About Mission / Vision / Story Tabs */
  const tabButtons = document.querySelectorAll("[data-tab-target]");
  const tabPanels = document.querySelectorAll("[data-tab-panel]");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tabTarget;
      tabButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      tabPanels.forEach((panel) => {
        const match = panel.dataset.tabPanel === target;
        panel.classList.toggle("is-active", match);
        panel.hidden = !match;
      });
    });
  });

  /* 6. Service Category Filters */
  const filterBtns = document.querySelectorAll("[data-filter]");
  const serviceCards = document.querySelectorAll(".service-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));

      serviceCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.hidden = !match;
      });
    });
  });

  /* 7. Service Detail Modal */
  const modal = document.getElementById("serviceModal");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalDuration = document.getElementById("modalDuration");
  const modalSummary = document.getElementById("modalSummary");
  const modalFormat = document.getElementById("modalFormat");
  const modalDeliverables = document.getElementById("modalDeliverables");
  const modalApplyBtn = document.getElementById("modalApplyBtn");
  const serviceSelect = document.getElementById("serviceSelect");

  let selectedServiceTitle = "";

  const openModal = (card) => {
    if (!modal) return;
    selectedServiceTitle = card.dataset.title || "";
    const cat = card.dataset.category || "Program";
    modalCategory.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
    modalTitle.textContent = selectedServiceTitle;
    modalDuration.textContent = card.dataset.duration || "";
    modalSummary.textContent = card.dataset.summary || "";
    modalFormat.textContent = card.dataset.format || "";
    modalDeliverables.textContent = card.dataset.deliverables || "";
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  };

  document.querySelectorAll("[data-open-service]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const card = trigger.closest(".service-card");
      if (card) openModal(card);
    });
  });

  modal?.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeModal();
  });

  modalApplyBtn?.addEventListener("click", () => {
    closeModal();
    if (serviceSelect && selectedServiceTitle) {
      serviceSelect.value = selectedServiceTitle;
    }
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => document.getElementById("fullName")?.focus(), 450);
  });

  /* 8. FAQ Accordion */
  document.querySelectorAll(".accordion__trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".accordion__item");
      const isOpen = item?.classList.contains("is-open");

      document.querySelectorAll(".accordion__item").forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".accordion__trigger")?.setAttribute("aria-expanded", "false");
      });

      if (item && !isOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* 9. Enrollment / Inquiry Form Validation */
  const form = document.getElementById("enrollForm");
  const feedback = document.getElementById("formFeedback");

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!feedback) return;

    const fullName = form.fullName.value.trim();
    const email = form.email.value.trim();
    const service = form.service.value.trim();

    feedback.hidden = false;
    feedback.classList.remove("is-success", "is-error");

    if (!fullName || !email || !service || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      feedback.classList.add("is-error");
      feedback.textContent = "Please enter your name, a valid email address, and select a program.";
      return;
    }

    feedback.classList.add("is-success");
    feedback.textContent = `Thanks, ${fullName}! Your demo application for “${service}” has been recorded. We'll follow up at ${email}.`;
    form.reset();
  });
})();
