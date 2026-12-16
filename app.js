(function () {
  "use strict";

  const projects = window.PORTFOLIO_PROJECTS || [];
  const profile = window.PORTFOLIO_PROFILE || {};

  const worksContainer = document.getElementById("worksContainer");
  const filterBar = document.getElementById("filterBar");
  const siteHeader = document.getElementById("siteHeader");
  const heroReelVideo = document.getElementById("heroReelVideo");
  const heroReelPoster = document.getElementById("heroReelPoster");
  const heroReelTitle = document.getElementById("heroReelTitle");
  const heroReelMeta = document.getElementById("heroReelMeta");
  const heroPlayShowreel = document.getElementById("heroPlayShowreel");
  const heroStageTrigger = document.getElementById("heroStageTrigger");

  // Video Cinema Modal Elements
  const videoModal = document.getElementById("videoModal");
  const vmPanel = videoModal ? videoModal.querySelector(".cinema-modal-panel") : null;
  const vmStage = document.getElementById("vmStage");
  const vmCategory = document.getElementById("vmCategory");
  const vmFormat = document.getElementById("vmFormat");
  const vmFormatMobile = document.getElementById("vmFormatMobile");
  const vmTitle = document.getElementById("vmTitle");
  const vmRole = document.getElementById("vmRole");
  const vmDesc = document.getElementById("vmDesc");
  const vmTags = document.getElementById("vmTags");
  const vmPrevBtn = document.getElementById("vmPrevProject");
  const vmNextBtn = document.getElementById("vmNextProject");
  const vmShareBtn = document.getElementById("vmShareBtn");

  // Toast & Cursor
  const toastEl = document.getElementById("toast");
  const toastText = document.getElementById("toastText");
  const customCursor = document.getElementById("customCursor");
  const customCursorLabel = document.getElementById("customCursorLabel");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHoverFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);

  // State
  let activeFilter = "all";
  let visibleVideos = [];
  let currentVideoIndex = -1;
  let activePlyr = null;
  let activePswp = null;
  let lastFocusedElement = null;
  let lenis = null;
  let isClosingFromHash = false;

  // Featured showreel project (explicitly uses `featured: true` flag!)
  const featuredProject =
    projects.find((p) => p.featured && p.type === "video") ||
    projects.find((p) => p.type === "video" && p.orientation === "landscape") ||
    projects[0];

  // Year
  const yearEl = document.getElementById("yearNow");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Utilities
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl || !toastText) return;
    toastText.textContent = msg;
    toastEl.classList.add("is-show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-show"), 2200);
  }

  async function copyText(val) {
    try {
      await navigator.clipboard.writeText(val);
      return true;
    } catch (_) {
      const tmp = document.createElement("textarea");
      tmp.value = val;
      tmp.setAttribute("readonly", "");
      tmp.style.position = "fixed";
      tmp.style.opacity = "0";
      tmp.style.left = "-9999px";
      document.body.appendChild(tmp);
      tmp.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(tmp);
      return ok;
    }
  }

  // ==================== SMOOTH SCROLL (LENIS + GSAP) ====================
  function initSmoothScroll() {
    if (prefersReducedMotion || typeof window.Lenis !== "function") return;

    lenis = new window.Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      if (window.Flip) window.gsap.registerPlugin(window.Flip);

      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  // Smooth anchor navigation
  document.querySelectorAll("[data-scroll-to]").forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetSel = anchor.getAttribute("data-scroll-to");
      const target = targetSel ? document.querySelector(targetSel) : null;
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: targetSel === "#top" ? 0 : -72 });
      } else {
        target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      }
    });
  });

  // ==================== CUSTOM MAGNETIC CURSOR (GSAP) ====================
  let cursorMoveX = null;
  let cursorMoveY = null;

  function initCustomCursor() {
    if (!canHoverFine || prefersReducedMotion || !customCursor || !window.gsap) return;

    cursorMoveX = window.gsap.quickTo(customCursor, "left", { duration: 0.22, ease: "power3" });
    cursorMoveY = window.gsap.quickTo(customCursor, "top", { duration: 0.22, ease: "power3" });

    window.addEventListener("pointermove", (e) => {
      cursorMoveX(e.clientX);
      cursorMoveY(e.clientY);
    });

    document.addEventListener("pointerleave", () => {
      customCursor.classList.remove("is-active");
    });

    // Magnetic primary hero CTA button
    document.querySelectorAll(".magnetic-btn").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const relY = (e.clientY - rect.top - rect.height / 2) * 0.24;
        window.gsap.to(btn, { x: relX, y: relY, duration: 0.3, ease: "power2.out" });
      });
      btn.addEventListener("pointerleave", () => {
        window.gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: "elastic.out(1, 0.45)" });
      });
    });
  }

  function bindCursorTargets(root = document) {
    if (!canHoverFine || prefersReducedMotion || !customCursor) return;

    root.querySelectorAll("[data-cursor]").forEach((el) => {
      if (el.dataset.cursorBound) return;
      el.dataset.cursorBound = "1";
      el.addEventListener("pointerenter", () => {
        const label = el.getAttribute("data-cursor") || "VIEW";
        if (customCursorLabel) customCursorLabel.textContent = label;
        customCursor.classList.toggle("is-dark-pill", label === "ZOOM");
        customCursor.classList.add("is-active");
      });
      el.addEventListener("pointerleave", () => {
        customCursor.classList.remove("is-active");
      });
    });
  }

  function hideCustomCursor() {
    if (customCursor) customCursor.classList.remove("is-active");
  }

  // ==================== HERO SHOWREEL SETUP & INTERSECTION PAUSE ====================
  let heroInView = true;

  function initHeroShowreel() {
    if (!featuredProject) return;

    if (heroReelPoster) {
      heroReelPoster.src = featuredProject.poster;
      heroReelPoster.alt = featuredProject.title;
    }
    if (heroReelTitle) heroReelTitle.textContent = featuredProject.title;
    if (heroReelMeta) {
      heroReelMeta.textContent = `${featuredProject.categoryLabel} · ${featuredProject.duration}`;
    }

    const openFeatured = () => openProjectById(featuredProject.id, heroStageTrigger);
    if (heroPlayShowreel) heroPlayShowreel.addEventListener("click", openFeatured);
    if (heroStageTrigger) heroStageTrigger.addEventListener("click", openFeatured);

    if (!heroReelVideo) return;
    heroReelVideo.src = featuredProject.video;
    heroReelVideo.poster = featuredProject.poster;

    if (prefersReducedMotion || saveData) return;

    const tryPlayHero = () => {
      if (!heroInView || isOverlayOpen()) return;
      const p = heroReelVideo.play();
      if (p && typeof p.then === "function") {
        p.then(() => heroReelVideo.classList.add("is-live")).catch(() => {});
      }
    };

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            heroInView = entry.isIntersecting;
            if (heroInView && !isOverlayOpen()) {
              tryPlayHero();
            } else {
              heroReelVideo.pause();
            }
          });
        },
        { threshold: 0.2 }
      );
      io.observe(heroReelVideo);
    } else {
      tryPlayHero();
    }
  }

  function isOverlayOpen() {
    return (videoModal && videoModal.classList.contains("is-open")) || Boolean(activePswp);
  }

  // ==================== ADAPTIVE NAVBAR THEME & HERO ANIMATION ====================
  function initGsapAnimations() {
    if (!window.gsap) return;
    if (window.ScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);

    // Hero entrance reveal
    if (!prefersReducedMotion) {
      window.gsap.from(".hero-reveal", {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }

    // Adaptive Header Theme: switches cleanly between Dark Hero -> Light Gallery -> Dark Contact
    if (window.ScrollTrigger && siteHeader) {
      const worksEl = document.getElementById("works");
      const contactEl = document.getElementById("contact");

      const updateHeaderTheme = () => {
        const y = window.scrollY + 68;
        const worksTop = worksEl ? worksEl.offsetTop : Infinity;
        const contactTop = contactEl ? contactEl.offsetTop : Infinity;
        const inLightZone = y >= worksTop && y < contactTop;
        siteHeader.classList.toggle("is-light", inLightZone);
        siteHeader.classList.toggle("is-dark", !inLightZone);
      };

      window.ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: updateHeaderTheme,
      });
      window.addEventListener("scroll", updateHeaderTheme, { passive: true });
      window.addEventListener("resize", updateHeaderTheme, { passive: true });
      updateHeaderTheme();
    }
  }

  // ==================== COUNTS & GALLERY RENDERING ====================
  function updateCounts() {
    const counts = {
      all: projects.length,
      tvc: projects.filter((p) => p.category === "tvc").length,
      documentary: projects.filter((p) => p.category === "documentary").length,
      design: projects.filter((p) => p.category === "design").length,
    };
    document.querySelectorAll("[data-count]").forEach((el) => {
      const key = el.getAttribute("data-count");
      if (key in counts) el.textContent = String(counts[key]);
    });
  }

  function buildWorkCardHtml(project) {
    const isVideo = project.type === "video";
    const ratioClass = isVideo
      ? project.orientation === "portrait"
        ? "ratio-portrait"
        : "ratio-landscape"
      : "ratio-design";
    const poster = isVideo ? project.poster : project.cover;
    const cursorLabel = isVideo ? "PLAY" : "ZOOM";

    const badgeRight = isVideo
      ? `<i data-lucide="play" class="w-3 h-3 fill-current"></i><span>${escapeHtml(project.duration)}</span>`
      : `<i data-lucide="layers" class="w-3 h-3"></i><span>${project.images.length} ảnh</span>`;

    return `
      <article
        class="work-card"
        data-project-id="${escapeHtml(project.id)}"
        data-project-type="${escapeHtml(project.type)}"
        ${isVideo ? `data-video-src="${escapeHtml(project.video)}"` : ""}
      >
        <button
          type="button"
          class="work-trigger focus-ring"
          data-open-project="${escapeHtml(project.id)}"
          data-cursor="${cursorLabel}"
          aria-label="${isVideo ? "Phát video" : "Xem bộ ảnh"}: ${escapeHtml(project.title)}"
        >
          <div class="work-media ${ratioClass}">
            <img
              class="work-poster"
              src="${escapeHtml(poster)}"
              alt="${escapeHtml(project.title)}"
              loading="lazy"
              decoding="async"
            />
            <span class="work-badge-br" aria-hidden="true">${badgeRight}</span>
          </div>
        </button>

        <div class="work-meta">
          <h3 class="work-title">
            <button
              type="button"
              class="text-left bg-transparent border-0 p-0 cursor-pointer focus-ring rounded"
              data-open-project="${escapeHtml(project.id)}"
            >
              ${escapeHtml(project.title)}
            </button>
          </h3>
          <p class="work-subtitle">${escapeHtml(project.subtitle || project.role)}</p>
        </div>
      </article>
    `;
  }

  function renderGroup(title, caption, items, gridClass) {
    if (!items.length) return "";
    return `
      <div class="gallery-group">
        <div class="group-header">
          <h3 class="group-heading">${escapeHtml(title)}</h3>
          <span class="group-caption">${escapeHtml(caption)}</span>
        </div>
        <div class="${gridClass}">
          ${items.map((item) => buildWorkCardHtml(item)).join("")}
        </div>
      </div>
    `;
  }

  function renderWorks(animateTransition = false) {
    const filtered =
      activeFilter === "all"
        ? projects
        : projects.filter((p) => p.category === activeFilter);

    visibleVideos = filtered.filter((p) => p.type === "video");

    const landscapes = filtered.filter((p) => p.type === "video" && p.orientation === "landscape");
    const portraits = filtered.filter((p) => p.type === "video" && p.orientation === "portrait");
    const designs = filtered.filter((p) => p.type === "gallery");

    const groups = [];

    if (landscapes.length) {
      groups.push(
        renderGroup(
          "TVC & Motion (16:9)",
          `${landscapes.length} video`,
          landscapes,
          "works-grid-landscape"
        )
      );
    }

    if (portraits.length) {
      groups.push(
        renderGroup(
          "Reels & YouTube Shorts (9:16)",
          `${portraits.length} video`,
          portraits,
          "works-grid-portrait"
        )
      );
    }

    if (designs.length) {
      groups.push(
        renderGroup(
          "Đồ họa & In ấn",
          `${designs.length} bộ ấn phẩm`,
          designs,
          "works-grid-design"
        )
      );
    }

    worksContainer.innerHTML = groups.join("");
    refreshIcons();
    bindCardInteractions();
    bindCursorTargets(worksContainer);

    if (window.gsap && !prefersReducedMotion) {
      const cards = worksContainer.querySelectorAll(".work-card");
      if (animateTransition) {
        window.gsap.fromTo(
          cards,
          { opacity: 0, y: 22, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.48,
            stagger: 0.04,
            ease: "power3.out",
            clearProps: "transform,opacity",
          }
        );
      } else if (window.ScrollTrigger) {
        worksContainer.querySelectorAll(".gallery-group").forEach((group) => {
          const groupCards = group.querySelectorAll(".work-card");
          window.gsap.from(groupCards, {
            y: 28,
            opacity: 0,
            duration: 0.65,
            stagger: 0.06,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: group,
              start: "top 86%",
              once: true,
            },
          });
        });
      }
      if (window.ScrollTrigger) {
        window.ScrollTrigger.refresh();
      }
    }
  }

  // Memory-safe hover video preview (releases src on leave so RAM stays lean)
  let activePreviewCard = null;

  function teardownPreview(card) {
    if (!card) return;
    card.classList.remove("is-previewing");
    const vid = card.querySelector("video.work-preview");
    if (vid) {
      vid.pause();
      vid.removeAttribute("src");
      vid.load();
      vid.remove();
    }
    if (activePreviewCard === card) activePreviewCard = null;
  }

  function bindCardInteractions() {
    worksContainer.querySelectorAll("[data-open-project]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-open-project");
        openProjectById(id, btn);
      });
    });

    if (!canHoverFine || prefersReducedMotion || saveData) return;

    worksContainer.querySelectorAll(".work-card[data-video-src]").forEach((card) => {
      let hoverTimer = null;
      const videoSrc = card.getAttribute("data-video-src");

      card.addEventListener("mouseenter", () => {
        hoverTimer = window.setTimeout(() => {
          if (isOverlayOpen()) return;
          if (activePreviewCard && activePreviewCard !== card) {
            teardownPreview(activePreviewCard);
          }

          const media = card.querySelector(".work-media");
          if (!media) return;

          const vid = document.createElement("video");
          vid.className = "work-preview";
          vid.src = videoSrc;
          vid.muted = true;
          vid.loop = true;
          vid.playsInline = true;
          vid.preload = "auto";
          media.insertBefore(vid, media.querySelector(".work-badge-br"));

          activePreviewCard = card;
          const playPromise = vid.play();
          if (playPromise && typeof playPromise.then === "function") {
            playPromise
              .then(() => {
                if (activePreviewCard === card) card.classList.add("is-previewing");
              })
              .catch(() => {});
          } else {
            card.classList.add("is-previewing");
          }
        }, 180);
      });

      card.addEventListener("mouseleave", () => {
        if (hoverTimer) clearTimeout(hoverTimer);
        teardownPreview(card);
      });
    });
  }

  // ==================== FILTER INTERACTION ====================
  if (filterBar) {
    filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-pill");
      if (!btn) return;
      const nextFilter = btn.getAttribute("data-filter");
      if (!nextFilter || nextFilter === activeFilter) return;

      activeFilter = nextFilter;
      filterBar.querySelectorAll(".filter-pill").forEach((b) => {
        const isAct = b === btn;
        b.classList.toggle("is-active", isAct);
        b.setAttribute("aria-pressed", isAct ? "true" : "false");
      });

      teardownPreview(activePreviewCard);
      renderWorks(true);
    });
  }

  // ==================== PROJECT OPENER + DEEP LINKING ====================
  function setProjectHash(id) {
    const desired = id ? `#project=${encodeURIComponent(id)}` : "";
    if (window.location.hash === desired) return;
    try {
      if (desired) {
        history.pushState({ projectId: id }, "", desired);
      } else if (window.location.hash.startsWith("#project=")) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    } catch (_) {
      // Fallback for restricted file:// environments
      if (desired) window.location.hash = desired;
    }
  }

  function openProjectById(id, triggerEl = null, fromHash = false) {
    const project = projects.find((p) => p.id === id);
    if (!project) return;

    lastFocusedElement = triggerEl || document.activeElement;
    hideCustomCursor();
    teardownPreview(activePreviewCard);
    if (heroReelVideo) heroReelVideo.pause();

    if (!fromHash) setProjectHash(project.id);

    if (project.type === "video") {
      openVideoModal(project);
    } else {
      openPhotoSwipeGallery(project, 0);
    }
  }

  // ==================== CINEMA VIDEO MODAL (PLYR) ====================
  function destroyPlyr() {
    if (activePlyr) {
      try {
        activePlyr.destroy();
      } catch (_) {}
      activePlyr = null;
    }
    if (vmStage) {
      const vid = vmStage.querySelector("video");
      if (vid) {
        vid.pause();
        vid.removeAttribute("src");
        vid.load();
      }
      vmStage.innerHTML = "";
    }
  }

  function openVideoModal(project) {
    // Build video navigation list from active filter or all videos
    if (!visibleVideos.some((v) => v.id === project.id)) {
      visibleVideos = projects.filter((p) => p.type === "video");
    }
    currentVideoIndex = visibleVideos.findIndex((v) => v.id === project.id);

    renderVideoModalContent(project);

    videoModal.classList.add("is-open");
    videoModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (lenis) lenis.stop();

    if (vmPanel) {
      window.setTimeout(() => vmPanel.focus(), 40);
    }
  }

  function renderVideoModalContent(project) {
    destroyPlyr();

    vmCategory.textContent = project.categoryLabel;
    const fmtStr = `${project.format} · ${project.duration}`;
    vmFormat.textContent = fmtStr;
    if (vmFormatMobile) vmFormatMobile.textContent = fmtStr;
    vmTitle.textContent = project.title;
    vmRole.textContent = project.role;
    vmDesc.textContent = project.description;
    vmTags.innerHTML = (project.tags || [])
      .map((t) => `<span class="vm-tag">${escapeHtml(t)}</span>`)
      .join("");

    const isPortrait = project.orientation === "portrait";
    vmStage.classList.toggle("is-portrait", isPortrait);
    vmStage.classList.toggle("is-landscape", !isPortrait);

    const videoEl = document.createElement("video");
    videoEl.setAttribute("playsinline", "");
    videoEl.setAttribute("controls", "");
    videoEl.poster = project.poster;
    videoEl.src = project.video;
    vmStage.appendChild(videoEl);

    if (typeof window.Plyr === "function") {
      activePlyr = new window.Plyr(videoEl, {
        autoplay: true,
        controls: [
          "play-large",
          "play",
          "progress",
          "current-time",
          "duration",
          "mute",
          "volume",
          "settings",
          "fullscreen",
        ],
        settings: ["speed"],
        speed: { selected: 1, options: [0.5, 0.75, 1, 1.25, 1.5, 2] },
        keyboard: { focused: true, global: false },
        ratio: isPortrait ? "9:16" : "16:9",
      });
      activePlyr.on("ready", () => {
        const playAttempt = activePlyr.play();
        if (playAttempt && typeof playAttempt.catch === "function") {
          playAttempt.catch(() => {});
        }
      });
    } else {
      videoEl.autoplay = true;
      videoEl.play().catch(() => {});
    }
  }

  function closeVideoModal(skipHashUpdate = false) {
    if (!videoModal.classList.contains("is-open")) return;
    destroyPlyr();
    videoModal.classList.remove("is-open");
    videoModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lenis) lenis.start();

    if (!skipHashUpdate && !isClosingFromHash) {
      setProjectHash("");
    }

    if (heroReelVideo && heroInView && !prefersReducedMotion && !saveData) {
      heroReelVideo.play().catch(() => {});
    }

    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function stepVideoProject(delta) {
    if (!visibleVideos.length) return;
    currentVideoIndex = (currentVideoIndex + delta + visibleVideos.length) % visibleVideos.length;
    const nextProj = visibleVideos[currentVideoIndex];
    if (!nextProj) return;
    setProjectHash(nextProj.id);
    renderVideoModalContent(nextProj);
  }

  if (vmPrevBtn) vmPrevBtn.addEventListener("click", () => stepVideoProject(-1));
  if (vmNextBtn) vmNextBtn.addEventListener("click", () => stepVideoProject(1));

  if (vmShareBtn) {
    vmShareBtn.addEventListener("click", async () => {
      const current = visibleVideos[currentVideoIndex];
      if (!current) return;
      const shareUrl = `${window.location.origin}${window.location.pathname}#project=${encodeURIComponent(current.id)}`;
      await copyText(shareUrl);
      showToast("Đã sao chép liên kết tác phẩm");
    });
  }

  videoModal.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => closeVideoModal(false));
  });

  // Focus Trap & ESC inside Cinema Video Modal
  document.addEventListener("keydown", (e) => {
    if (!videoModal.classList.contains("is-open")) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closeVideoModal(false);
      return;
    }

    if (e.key === "Tab") {
      const focusables = videoModal.querySelectorAll(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // ==================== PHOTOSWIPE v5 GALLERY (GRAPHIC & PRINT) ====================
  function openPhotoSwipeGallery(project, startIndex = 0) {
    const images = project.images || [];
    if (!images.length) return;

    if (typeof window.PhotoSwipe !== "function") {
      window.open(images[0].full, "_blank");
      return;
    }

    if (lenis) lenis.stop();

    const dataSource = images.map((img) => ({
      src: img.full,
      msrc: img.thumb,
      width: img.w || 1600,
      height: img.h || 1200,
      alt: img.caption || project.title,
      caption: img.caption || project.title,
    }));

    const pswp = new window.PhotoSwipe({
      dataSource,
      index: startIndex,
      bgOpacity: 0.95,
      wheelToZoom: true,
      pinchToClose: true,
      closeOnVerticalDrag: true,
      paddingFn: (viewportSize) => ({
        top: 56,
        bottom: viewportSize.x < 640 ? 96 : 100,
        left: viewportSize.x < 640 ? 12 : 44,
        right: viewportSize.x < 640 ? 12 : 44,
      }),
    });

    // Clean PhotoSwipe Caption Bar (no instructional clutter)
    pswp.on("uiRegister", () => {
      pswp.ui.registerElement({
        name: "studio-caption",
        order: 9,
        isButton: false,
        appendTo: "root",
        html: "",
        onInit: (el) => {
          el.className = "pswp-studio-caption";
          const renderCaption = () => {
            const curr = pswp.currSlide && pswp.currSlide.data;
            if (!curr) return;
            el.innerHTML = `
              <div class="pswp-studio-title">${escapeHtml(project.title)}</div>
              <div class="pswp-studio-slide-caption">${escapeHtml(curr.caption)}</div>
            `;
          };
          pswp.on("change", renderCaption);
          renderCaption();
        },
      });
    });

    pswp.on("destroy", () => {
      activePswp = null;
      if (lenis) lenis.start();
      if (!isClosingFromHash) setProjectHash("");
      if (heroReelVideo && heroInView && !prefersReducedMotion && !saveData) {
        heroReelVideo.play().catch(() => {});
      }
      if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus();
      }
    });

    activePswp = pswp;
    pswp.init();
  }

  // ==================== DEEP LINK / BROWSER BACK BUTTON ====================
  function syncFromHash() {
    const match = window.location.hash.match(/^#project=([^&]+)/);
    if (match && match[1]) {
      const id = decodeURIComponent(match[1]);
      const proj = projects.find((p) => p.id === id);
      if (proj && !isOverlayOpen()) {
        openProjectById(id, null, true);
      }
    } else {
      isClosingFromHash = true;
      if (videoModal.classList.contains("is-open")) {
        closeVideoModal(true);
      }
      if (activePswp) {
        activePswp.close();
      }
      isClosingFromHash = false;
    }
  }

  window.addEventListener("popstate", syncFromHash);
  window.addEventListener("hashchange", syncFromHash);

  // ==================== COPY CONTACT BUTTONS ====================
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.getAttribute("data-copy");
      if (!val) return;
      await copyText(val);
      showToast(`Đã sao chép: ${val}`);

      const origHtml = btn.innerHTML;
      btn.classList.add("is-copied");
      btn.innerHTML = `<i data-lucide="check" class="w-3.5 h-3.5"></i><span>Đã chép</span>`;
      refreshIcons();

      window.setTimeout(() => {
        btn.classList.remove("is-copied");
        btn.innerHTML = origHtml;
        refreshIcons();
      }, 1800);
    });
  });

  // ==================== BOOTSTRAP ====================
  updateCounts();
  initHeroShowreel();
  renderWorks(false);
  initSmoothScroll();
  initCustomCursor();
  bindCursorTargets(document);
  initGsapAnimations();
  refreshIcons();

  // Open project immediately if shared via deep link (#project=...)
  if (window.location.hash.startsWith("#project=")) {
    window.setTimeout(syncFromHash, 250);
  }
})();
