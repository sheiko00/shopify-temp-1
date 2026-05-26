/* ═══════════════════════════════════════════════════════════
   IRTH — theme.js  (Shopify Theme)
   All interactive behaviours: cursor, nav, reveal, veil,
   carousel, lang toggle, filter, product thumbs, audio.
════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  /* ── Page veil ── */
  const veil = document.getElementById('page-veil');
  if (veil) {
    requestAnimationFrame(() => requestAnimationFrame(() => veil.classList.add('transparent')));
    document.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (!a || !veil) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || a.target === '_blank') return;
      if (href.startsWith('http') && !href.includes(location.hostname)) return;
      e.preventDefault();
      veil.classList.remove('transparent');
      veil.classList.add('leaving');
      setTimeout(() => { window.location.href = href; }, 480);
    });
  }

  /* ── Custom cursor (desktop fine-pointer only) ── */
  const cur = document.getElementById('cursor');
  const ring = document.getElementById('cursor-ring');
  if (cur && ring && isFinePointer && !prefersReducedMotion) {
    let mx = -100, my = -100, rx = -100, ry = -100;
    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
    (function animCursor() {
      cur.style.left = mx + 'px'; cur.style.top = my + 'px';
      rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
      requestAnimationFrame(animCursor);
    })();
    document.querySelectorAll('a, button, .product-card, .grid-card, .variety-item').forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('hovering'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('hovering'));
    });
  } else if (cur && ring) {
    cur.style.display = 'none';
    ring.style.display = 'none';
    document.body.style.cursor = '';
  }

  /* ── Scrolled nav ── */
  const nav = document.getElementById('nav');
  if (nav && !nav.classList.contains('nav-solid')) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
  }

  /* ── Scroll reveal ── */
  if (prefersReducedMotion) {
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => el.classList.add('visible'));
  } else {
    const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const delay = parseFloat(e.target.dataset.delay || 0);
          setTimeout(() => e.target.classList.add('visible'), delay * 1000);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('section, #collection-grid').forEach(sec => {
      sec.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach((el, i) => {
        if (!el.dataset.delay) el.dataset.delay = (i * 0.08).toFixed(2);
      });
    });
    revealEls.forEach(el => io.observe(el));
  }

  /* ── Hero video autoplay ── */
  const heroVideo = document.getElementById('hero-video');
  if (heroVideo) {
    heroVideo.muted = true;
    const tryPlay = () => heroVideo.play().catch(() => {});
    tryPlay();
    document.addEventListener('click', tryPlay, { once: true });
    document.addEventListener('touchstart', tryPlay, { once: true });
  }

  /* ── Hero parallax ── */
  const heroContent = document.querySelector('.hero-content');
  if (!prefersReducedMotion && heroVideo) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (heroVideo) heroVideo.style.transform = `translateY(${y * 0.35}px) scale(1.05)`;
      if (heroContent) {
        heroContent.style.transform = `translateY(${y * 0.18}px)`;
        heroContent.style.opacity = Math.max(0, 1 - y / 600);
      }
    }, { passive: true });
  }

  /* ── Atmosphere zoom ── */
  const atmo = document.getElementById('atmosphere');
  if (atmo) {
    new IntersectionObserver(([e]) => atmo.classList.toggle('visible', e.isIntersecting), { threshold: 0.1 }).observe(atmo);
  }

  /* ── Product card 3D tilt (desktop only) ── */
  if (!prefersReducedMotion && isFinePointer) {
    document.querySelectorAll('.product-card, .grid-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width  - 0.5;
        const y = (e.clientY - r.top)  / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * -10}deg) rotateX(${y * 6}deg) translateY(-6px)`;
        card.style.boxShadow = `${x * -20}px ${y * -10 + 24}px 60px rgba(28,23,16,0.14), 0 4px 20px rgba(201,164,92,0.08)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.boxShadow = '';
      });
    });
  }

  /* ── Products carousel ── */
  const track = document.getElementById('productsTrack');
  const nextBtn = document.getElementById('nextBtn');
  const prevBtn = document.getElementById('prevBtn');
  if (track && nextBtn && prevBtn) {
    const cardW = () => (track.querySelector('.product-card')?.offsetWidth || 340) + 28;
    nextBtn.addEventListener('click', () => track.scrollBy({ left: cardW(), behavior: 'smooth' }));
    prevBtn.addEventListener('click', () => track.scrollBy({ left: -cardW(), behavior: 'smooth' }));
  }

  /* ── Language toggle ── */
  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) {
    langBtn.addEventListener('click', function () {
      const html = document.documentElement;
      const isAr = html.lang === 'ar';
      html.lang = isAr ? 'en' : 'ar';
      html.dir = isAr ? 'ltr' : 'rtl';
      this.textContent = isAr ? 'AR' : 'EN';
      try { sessionStorage.setItem('irth-lang', html.lang); } catch (e) {}
    });
    // Restore saved lang
    try {
      const saved = sessionStorage.getItem('irth-lang');
      if (saved && saved !== document.documentElement.lang) langBtn.click();
    } catch (e) {}
  }

  /* ── Mobile nav ── */
  const hamburger = document.querySelector('.nav-hamburger');
  const mobileOverlay = document.querySelector('.nav-mobile-overlay');
  const mobileClose = document.querySelector('.nav-mobile-close');
  if (hamburger && mobileOverlay) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileOverlay.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', mobileOverlay.classList.contains('open'));
    });
    if (mobileClose) mobileClose.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileOverlay.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
    mobileOverlay.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileOverlay.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ── Collection filter ── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const gridCards = document.querySelectorAll('.grid-card');
  const gridSections = document.querySelectorAll('.grid-section-title');
  const filterCount = document.querySelector('.filter-count');

  if (filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        let visible = 0;
        gridCards.forEach(card => {
          const show = filter === 'all' || card.dataset.category === filter;
          card.style.display = show ? '' : 'none';
          if (show) visible++;
        });

        // Show/hide section titles + their product-grid sibling
        gridSections.forEach(title => {
          const cat = title.dataset.category;
          const hasVisible = filter === 'all' || cat === filter;
          title.style.display = hasVisible ? '' : 'none';
          const grid = title.nextElementSibling;
          if (grid && grid.classList.contains('product-grid')) {
            grid.style.display = hasVisible ? '' : 'none';
          }
        });

        // Show/hide editorial banner
        document.querySelectorAll('.editorial-banner').forEach(b => {
          b.style.display = filter === 'all' ? '' : 'none';
        });

        // Update count
        if (filterCount) {
          const isAr = document.documentElement.lang !== 'en';
          const arNums = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
          const toAr = n => String(n).split('').map(d => arNums[+d] || d).join('');
          document.querySelectorAll('.filter-count').forEach(el => {
            if (el.classList.contains('ar-text')) el.textContent = toAr(visible) + ' منتجاً';
            else el.textContent = visible + ' Products';
          });
        }
      });
    });
  }

  /* ── Product detail: thumbnail switcher ── */
  const thumbs = document.querySelectorAll('.product-thumb');
  const mainImg = document.querySelector('.product-img-main img');
  if (thumbs.length && mainImg) {
    thumbs.forEach(thumb => {
      thumb.addEventListener('click', () => {
        thumbs.forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
        const src = thumb.querySelector('img')?.src;
        if (src) mainImg.src = src;
      });
    });
  }

  /* ── Audio ambient ── */
  const audioBtn = document.getElementById('audio-btn');
  const aud = document.getElementById('ambient-audio');
  if (audioBtn && aud) {
    aud.volume = 0.18;
    audioBtn.addEventListener('click', () => {
      if (aud.paused) { aud.play().catch(() => {}); audioBtn.classList.add('playing'); }
      else { aud.pause(); audioBtn.classList.remove('playing'); }
    });
  }

})();
