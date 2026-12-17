/* ==========================================================================
   ForenSys Suite — Application Interactions & Scroll Choreography
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Data Sources
     ------------------------------------------------------------------------ */
  const HERO_STAGES = [
    'EXP-01 · FORENSYS LAB — SISTEMA AFIS BIOMÉTRICO',
    'EXP-02 · FORENSYS VISION — RECONOCIMIENTO FACIAL EN VIVO',
    'EXP-03 · FORENSYS LAB — SIMULACIÓN BALLISTICS 3D',
    'EXP-04 · FORENSYS VISION — TRAZADOR GEOESPACIAL DE RUTAS',
  ];

  const VISION_TELEMETRY = [
    'EXP-V01 · BIOMETRÍA FACIAL EN TIEMPO REAL',
    'EXP-V02 · CENTRO DE MONITOREO Y LECTURA LPR',
    'EXP-V03 · CARTOGRAFÍA Y TRAZADO DE RUTAS',
    'EXP-V04 · EXPORTACIÓN DE REPORTE PERICIAL PDF',
  ];

  const CAPTURE_ARCHIVE = [
    {
      platform: 'vision',
      src: 'assets/media/vision-control.webp',
      alt: 'Panel principal de control y monitoreo en ForenSys Vision',
      caption: 'ForenSys Vision — Centro de Control y Monitoreo',
      width: 1440,
      height: 712,
    },
    {
      platform: 'vision',
      src: 'assets/media/vision-facial.webp',
      alt: 'Detección y alerta biométrica facial en ForenSys Vision',
      caption: 'ForenSys Vision — Reconocimiento Facial en Vivo',
      width: 1440,
      height: 541,
    },
    {
      platform: 'vision',
      src: 'assets/media/vision-rutas.webp',
      alt: 'Mapa interactivo del Trazador de Rutas Forense',
      caption: 'ForenSys Vision — Trazador de Rutas Forense',
      width: 1085,
      height: 624,
    },
    {
      platform: 'lab',
      src: 'assets/media/lab-afis-panel.webp',
      alt: 'Panel ForenSys Lab v2.0 con módulo de cotejo dactilar AFIS',
      caption: 'ForenSys Lab — Consola Central y Cotejo AFIS',
      width: 1600,
      height: 933,
    },
    {
      platform: 'lab',
      src: 'assets/media/lab-metainspect.webp',
      alt: 'Módulo Cyber y MetaInspect analizando EXIF y hashes SHA-256',
      caption: 'ForenSys Lab — Cyber & MetaInspect',
      width: 811,
      height: 540,
    },
    {
      platform: 'lab',
      src: 'assets/media/lab-ballistics3d.webp',
      alt: 'Simulación tridimensional de trayectoria en Ballistics 3D',
      caption: 'ForenSys Lab — Ballistics 3D',
      width: 818,
      height: 544,
    },
    {
      platform: 'lab',
      src: 'assets/media/lab-osint.webp',
      alt: 'Panel OSINT y NetTracker con grafo de entidades y dominios',
      caption: 'ForenSys Lab — OSINT & NetTracker',
      width: 813,
      height: 542,
    },
    {
      platform: 'lab',
      src: 'assets/media/lab-mobile.webp',
      alt: 'Interfaz móvil de ForenSys Mobile realizando verificación biométrica',
      caption: 'ForenSys Lab — Mobile / Cloud',
      width: 804,
      height: 535,
    },
  ];

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Navigation, Scroll Progress & Mobile Drawer
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const header = document.getElementById('siteHeader');
    const progressBar = document.getElementById('scrollProgress');
    const menuToggle = document.getElementById('menuToggle');
    const drawer = document.getElementById('mobileDrawer');
    const navAnchors = Array.from(document.querySelectorAll('.nav-list a'));
    const sections = navAnchors
      .map((a) => document.querySelector(a.getAttribute('href')))
      .filter(Boolean);

    let scrollTicking = false;

    function updateScrollUI() {
      scrollTicking = false;
      const y = window.scrollY;
      if (header) {
        header.classList.toggle('is-scrolled', y > 24);
      }
      if (y < 240) {
        navAnchors.forEach((link) => link.classList.remove('is-current'));
      }
      if (progressBar) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
        progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!scrollTicking) {
          scrollTicking = true;
          requestAnimationFrame(updateScrollUI);
        }
      },
      { passive: true }
    );
    updateScrollUI();

    // Active section indicator (includes #inicio so scrolling to top clears active state)
    const heroSection = document.getElementById('inicio');
    if ('IntersectionObserver' in window && sections.length > 0) {
      const sectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            if (entry.target.id === 'inicio') {
              navAnchors.forEach((link) => link.classList.remove('is-current'));
              return;
            }
            const id = `#${entry.target.id}`;
            navAnchors.forEach((link) => {
              link.classList.toggle('is-current', link.getAttribute('href') === id);
            });
          });
        },
        { rootMargin: '-35% 0px -55% 0px' }
      );
      if (heroSection) sectionObserver.observe(heroSection);
      sections.forEach((sec) => sectionObserver.observe(sec));
    }

    // Mobile drawer controls
    if (menuToggle && drawer) {
      function setDrawerOpen(open) {
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
        drawer.classList.toggle('is-open', open);
        drawer.setAttribute('aria-hidden', String(!open));
        document.body.classList.toggle('is-locked', open);
      }

      menuToggle.addEventListener('click', () => {
        const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
        setDrawerOpen(!isOpen);
      });

      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setDrawerOpen(false));
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
          setDrawerOpen(false);
          menuToggle.focus();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Hero Keynote Interactive Hardware Switcher
     ------------------------------------------------------------------------ */
  function initHeroStage() {
    const pills = Array.from(document.querySelectorAll('.stage-pill'));
    const slides = Array.from(document.querySelectorAll('.stage-slide'));
    const labelEl = document.getElementById('heroStageLabel');
    if (pills.length === 0 || slides.length === 0) return;

    function selectStage(index) {
      pills.forEach((pill, i) => {
        const active = i === index;
        pill.classList.toggle('is-active', active);
        pill.setAttribute('aria-selected', String(active));
      });
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === index);
      });
      if (labelEl && HERO_STAGES[index]) {
        labelEl.textContent = HERO_STAGES[index];
      }
    }

    pills.forEach((pill, idx) => {
      pill.addEventListener('click', () => selectStage(idx));
    });
  }

  /* ------------------------------------------------------------------------
     3. ForenSys Vision Pinned Chapter Switcher
     ------------------------------------------------------------------------ */
  function initVisionShowcase(openLightboxBySrc) {
    const cards = Array.from(document.querySelectorAll('.chapter-card'));
    const panels = Array.from(document.querySelectorAll('[data-vision-panel]'));
    const codeEl = document.getElementById('visionMonitorCode');
    const expandBtn = document.getElementById('visionExpandBtn');

    if (cards.length === 0 || panels.length === 0) return { setVisionIndex: () => {} };

    let activeIndex = 0;

    function setVisionIndex(index) {
      if (index === activeIndex && cards[index]?.classList.contains('is-active')) return;
      activeIndex = index;

      cards.forEach((card, i) => {
        const isCurrent = i === index;
        card.classList.toggle('is-active', isCurrent);
        const btn = card.querySelector('.chapter-trigger');
        if (btn) btn.setAttribute('aria-selected', String(isCurrent));
      });

      panels.forEach((panel, i) => {
        panel.classList.toggle('is-active', i === index);
      });

      if (codeEl && VISION_TELEMETRY[index]) {
        codeEl.textContent = VISION_TELEMETRY[index];
      }

      if (expandBtn) {
        const activePanel = panels[index];
        const hasImage = Boolean(activePanel?.dataset.lightboxSrc);
        expandBtn.disabled = !hasImage;
        expandBtn.hidden = !hasImage;
      }
    }

    cards.forEach((card, idx) => {
      const trigger = card.querySelector('.chapter-trigger');
      if (trigger) {
        trigger.addEventListener('click', () => setVisionIndex(idx));
      }
    });

    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        const activePanel = panels[activeIndex];
        if (activePanel?.dataset.lightboxSrc) {
          openLightboxBySrc(activePanel.dataset.lightboxSrc, activePanel.dataset.lightboxCaption || '');
        }
      });
    }

    setVisionIndex(0);
    return { setVisionIndex };
  }

  /* ------------------------------------------------------------------------
     4. Unified Lightbox & Filterable Capture Archive
     ------------------------------------------------------------------------ */
  function initArchiveAndLightbox() {
    const grid = document.getElementById('archiveGrid');
    const filterButtons = Array.from(document.querySelectorAll('.filter-pill'));
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxCounter = document.getElementById('lightboxCounter');
    const prevBtn = document.getElementById('lightboxPrev');
    const nextBtn = document.getElementById('lightboxNext');
    const closeBtn = document.getElementById('lightboxClose');

    let currentLightboxIndex = 0;
    let lastFocusedEl = null;

    function updateLightboxFrame(index) {
      const total = CAPTURE_ARCHIVE.length;
      currentLightboxIndex = ((index % total) + total) % total;
      const item = CAPTURE_ARCHIVE[currentLightboxIndex];
      if (!lightboxImg || !item) return;

      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt;
      if (lightboxCaption) lightboxCaption.textContent = item.caption;
      if (lightboxCounter) lightboxCounter.textContent = `${currentLightboxIndex + 1} / ${total}`;
    }

    function openLightbox(index) {
      if (!lightbox) return;
      lastFocusedEl = document.activeElement;
      updateLightboxFrame(index);
      lightbox.hidden = false;
      document.body.classList.add('is-locked');
      if (closeBtn) closeBtn.focus();
    }

    function openLightboxBySrc(src, fallbackCaption = '') {
      const idx = CAPTURE_ARCHIVE.findIndex((item) => item.src === src);
      if (idx !== -1) {
        openLightbox(idx);
        return;
      }
      if (!lightbox || !lightboxImg) return;
      lastFocusedEl = document.activeElement;
      lightboxImg.src = src;
      lightboxImg.alt = fallbackCaption;
      if (lightboxCaption) lightboxCaption.textContent = fallbackCaption;
      if (lightboxCounter) lightboxCounter.textContent = '1 / 1';
      lightbox.hidden = false;
      document.body.classList.add('is-locked');
      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      if (!lightbox || lightbox.hidden) return;
      lightbox.hidden = true;
      document.body.classList.remove('is-locked');
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', () => updateLightboxFrame(currentLightboxIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => updateLightboxFrame(currentLightboxIndex + 1));
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

    document.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox || lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') updateLightboxFrame(currentLightboxIndex - 1);
      if (e.key === 'ArrowRight') updateLightboxFrame(currentLightboxIndex + 1);
    });

    // Bind Lab & static zoom triggers
    document.querySelectorAll('.media-zoom-trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const src = trigger.dataset.lightboxSrc;
        const caption = trigger.dataset.lightboxCaption || '';
        if (src) openLightboxBySrc(src, caption);
      });
    });

    // Render archive grid safely without innerHTML
    function renderArchive(filter = 'all') {
      if (!grid) return;
      const fragment = document.createDocumentFragment();

      CAPTURE_ARCHIVE.forEach((item, globalIndex) => {
        if (filter !== 'all' && item.platform !== filter) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'archive-tile';
        btn.setAttribute('aria-label', `Ampliar captura: ${item.caption}`);
        btn.addEventListener('click', () => openLightbox(globalIndex));

        const img = document.createElement('img');
        img.src = item.src;
        img.alt = item.alt;
        img.width = item.width;
        img.height = item.height;
        img.loading = 'lazy';
        img.decoding = 'async';

        btn.appendChild(img);
        fragment.appendChild(btn);
      });

      grid.replaceChildren(fragment);
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter || 'all';
        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderArchive(filter);
      });
    });

    renderArchive('all');
    return { openLightboxBySrc };
  }

  /* ------------------------------------------------------------------------
     5. Interactive Architecture Schematic Readout
     ------------------------------------------------------------------------ */
  function initArchitectureSchematic() {
    const leaves = Array.from(document.querySelectorAll('.arch-leaf'));
    const readout = document.getElementById('archReadoutText');
    if (leaves.length === 0 || !readout) return;

    function selectLeaf(leaf) {
      leaves.forEach((node) => node.classList.toggle('is-selected', node === leaf));
      const info = leaf.dataset.archInfo;
      if (info) readout.textContent = info;
    }

    leaves.forEach((leaf) => {
      leaf.addEventListener('click', () => selectLeaf(leaf));
      leaf.addEventListener('mouseenter', () => selectLeaf(leaf));
      leaf.addEventListener('focus', () => selectLeaf(leaf));
    });

    selectLeaf(leaves[0]);
  }

  /* ------------------------------------------------------------------------
     6. Apple / Tesla Keynote GSAP Choreography
     ------------------------------------------------------------------------ */
  function initMotionChoreography(visionController) {
    if (prefersReducedMotion || typeof window.gsap === 'undefined') return;

    const gsap = window.gsap;
    const hasScrollTrigger = typeof window.ScrollTrigger !== 'undefined';
    if (hasScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    // Hero entrance wave (one-shot on load, non-uniform staggered rhythm)
    const heroElements = document.querySelectorAll('[data-hero-enter]');
    if (heroElements.length > 0) {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      const eyebrow = document.querySelector('[data-hero-enter="0"]');
      const title = document.querySelector('[data-hero-enter="1"]');
      const lead = document.querySelector('[data-hero-enter="2"]');
      const actions = document.querySelector('[data-hero-enter="3"]');
      const showcase = document.querySelector('[data-hero-enter="4"]');

      if (eyebrow) tl.from(eyebrow, { opacity: 0, duration: 0.45 }, 0);
      if (title) tl.from(title, { opacity: 0, y: 20, duration: 0.72 }, 0.04);
      if (lead) tl.from(lead, { opacity: 0, y: 14, duration: 0.62 }, 0.16);
      if (actions) tl.from(actions, { opacity: 0, y: 10, duration: 0.55 }, 0.24);
      if (showcase) tl.from(showcase, { opacity: 0, y: 28, duration: 0.82 }, 0.3);
    }

    if (!hasScrollTrigger) return;

    const ScrollTrigger = window.ScrollTrigger;

    // Responsive desktop-only scrubbed keynote depth (Apple MacBook Pro unfold)
    const mm = gsap.matchMedia();

    mm.add('(min-width: 1081px)', () => {
      const deviceFrame = document.querySelector('.device-frame');
      if (deviceFrame) {
        gsap.fromTo(
          deviceFrame,
          { rotateX: 8, scale: 0.96 },
          {
            rotateX: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '#heroShowcase',
              start: 'top 92%',
              end: 'top 22%',
              scrub: 0.5,
            },
          }
        );
      }

      // Sync ForenSys Vision chapters smoothly to scroll position
      const visionCards = document.querySelectorAll('.chapter-card');
      visionCards.forEach((card, index) => {
        ScrollTrigger.create({
          trigger: card,
          start: 'top 54%',
          end: 'bottom 46%',
          onEnter: () => visionController.setVisionIndex(index),
          onEnterBack: () => visionController.setVisionIndex(index),
        });
      });

      // Subtle studio backdrop parallax (compositor-only, never touches copy)
      const stageImg = document.querySelector('.hero-stage-img');
      if (stageImg) {
        gsap.to(stageImg, {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: '#inicio',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    });

    // Studio-White Methodology Pipeline SVG hairline draw
    const pipelineFill = document.getElementById('pipelineFill');
    const pipelineSteps = document.querySelectorAll('[data-step]');
    if (pipelineFill) {
      gsap.fromTo(
        pipelineFill,
        { strokeDashoffset: 1000 },
        {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '#forensicPipeline',
            start: 'top 85%',
            end: 'top 24%',
            scrub: 0.6,
          },
        }
      );
    }

    if (pipelineSteps.length > 0) {
      gsap.from(pipelineSteps, {
        opacity: 0,
        y: 18,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#forensicPipeline',
          start: 'top 80%',
          once: true,
        },
      });
    }

    // Coherent batched reveals for content blocks (never chaotic per-card bouncing)
    const revealEls = gsap.utils.toArray('[data-reveal]');
    gsap.set(revealEls, { opacity: 0, y: 20 });

    ScrollTrigger.batch(revealEls, {
      start: 'top 86%',
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.68,
          stagger: 0.08,
          ease: 'power3.out',
          overwrite: true,
        });
      },
    });

    // Recalculate trigger geometry once web fonts finish rendering
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  function bootstrap() {
    initNavigation();
    initHeroStage();
    const { openLightboxBySrc } = initArchiveAndLightbox();
    const visionController = initVisionShowcase(openLightboxBySrc);
    initArchitectureSchematic();
    initMotionChoreography(visionController);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
