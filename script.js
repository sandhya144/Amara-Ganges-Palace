/* ============================================================
   AMARA GANGES PALACE — script.js
   Vanilla JS interactions:
   1.  Page loader
   2.  AOS init
   3.  Scroll progress bar
   4.  Sticky navbar + active link (IntersectionObserver)
   5.  Mobile nav panel
   6.  Hero parallax
   7.  Ripple effect
   8.  Gallery lightbox
   9.  Testimonials carousel
   10. Stats count-up
   11. FAQ accordion
   12. Contact form validation
   13. Newsletter
   14. Back-to-top + floating buttons
   15. Footer year
   ============================================================ */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Page loader ---------- */
  function initLoader() {
    const loader = document.getElementById('loader');
    if (!loader) return;
    window.addEventListener('load', function () {
      setTimeout(function () {
        loader.classList.add('loader--hidden');
        setTimeout(function () { loader.style.display = 'none'; }, 600);
      }, 400);
    });
  }

  /* ---------- 2. AOS init ---------- */
  function initAOS() {
    if (typeof AOS !== 'undefined') {
      AOS.init({
        duration: 800,
        once: true,
        disable: prefersReducedMotion
      });
    }
  }

  /* ---------- 3. Scroll progress bar ---------- */
  function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;
    function update() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      bar.style.width = pct + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ---------- 4. Sticky navbar + active link ---------- */
  function initNavbar() {
    const header = document.getElementById('header');
    const navLinks = document.querySelectorAll('.nav__link');
    const sections = [];

    navLinks.forEach(function (link) {
      const id = link.getAttribute('href');
      if (id && id.startsWith('#')) {
        const sec = document.querySelector(id);
        if (sec) sections.push({ link: link, el: sec });
      }
    });

    function onScroll() {
      const y = window.scrollY;
      if (header) {
        if (y > 80) header.classList.add('header--scrolled');
        else header.classList.remove('header--scrolled');
      }
    }

    // Active link via IntersectionObserver
    if ('IntersectionObserver' in window && sections.length) {
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navLinks.forEach(function (l) { l.classList.remove('active'); });
            const match = sections.find(function (s) { return s.el === entry.target; });
            if (match) match.link.classList.add('active');
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
      sections.forEach(function (s) { observer.observe(s.el); });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 5. Mobile nav panel ---------- */
  function initMobileNav() {
    const toggle = document.getElementById('nav-toggle');
    const panel = document.getElementById('nav-panel');
    const close = document.getElementById('nav-close');
    if (!toggle || !panel || !close) return;

    function openPanel() {
      panel.classList.add('nav-panel--open');
      panel.setAttribute('aria-hidden', 'false');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }
    function closePanel() {
      panel.classList.remove('nav-panel--open');
      panel.setAttribute('aria-hidden', 'true');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    toggle.addEventListener('click', openPanel);
    close.addEventListener('click', closePanel);
    panel.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closePanel);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('nav-panel--open')) closePanel();
    });
  }

  /* ---------- 6. Hero parallax ---------- */
  function initParallax() {
    const bg = document.getElementById('hero-bg');
    if (!bg || prefersReducedMotion) return;
    let ticking = false;
    function update() {
      const y = window.scrollY;
      if (y < window.innerHeight) {
        bg.style.transform = 'translateY(' + (y * 0.35) + 'px)';
      }
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
  }

  /* ---------- 7. Ripple effect ---------- */
  function initRipple() {
    document.querySelectorAll('.btn--ripple').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = (e.clientX || rect.left + rect.width / 2) - rect.left - size / 2;
        const y = (e.clientY || rect.top + rect.height / 2) - rect.top - size / 2;
        const span = document.createElement('span');
        span.className = 'ripple';
        span.style.width = span.style.height = size + 'px';
        span.style.left = x + 'px';
        span.style.top = y + 'px';
        btn.appendChild(span);
        setTimeout(function () { span.remove(); }, 600);
      });
    });
  }

  /* ---------- 8. Gallery lightbox ---------- */
  function initLightbox() {
    const items = document.querySelectorAll('.gallery__item img');
    const lb = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbClose = document.getElementById('lightbox-close');
    const lbPrev = document.getElementById('lightbox-prev');
    const lbNext = document.getElementById('lightbox-next');
    if (!items.length || !lb) return;

    const srcs = Array.prototype.map.call(items, function (img) {
      return img.src.replace(/w=800/, 'w=1600');
    });
    let current = 0;

    function show(i) {
      current = (i + srcs.length) % srcs.length;
      lbImg.src = srcs[current];
      lbImg.alt = items[current].alt;
    }
    function open(i) {
      show(i);
      lb.classList.add('lightbox--open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      lb.classList.remove('lightbox--open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    items.forEach(function (img, i) {
      img.parentElement.addEventListener('click', function () { open(i); });
    });
    lbClose.addEventListener('click', close);
    lbPrev.addEventListener('click', function () { show(current - 1); });
    lbNext.addEventListener('click', function () { show(current + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('lightbox--open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(current - 1);
      else if (e.key === 'ArrowRight') show(current + 1);
    });
  }

  /* ---------- 9. Testimonials carousel ---------- */
  function initCarousel() {
    const track = document.getElementById('carousel-track');
    const prev = document.getElementById('carousel-prev');
    const next = document.getElementById('carousel-next');
    const dotsWrap = document.getElementById('carousel-dots');
    const carousel = document.getElementById('carousel');
    if (!track) return;

    const slides = track.children;
    let index = 0;
    let timer = null;

    // Build dots
    if (dotsWrap) {
      for (let i = 0; i < slides.length; i++) {
        const dot = document.createElement('button');
        dot.className = 'carousel__dot' + (i === 0 ? ' carousel__dot--active' : '');
        dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
        dot.addEventListener('click', function () { goTo(i); });
        dotsWrap.appendChild(dot);
      }
    }

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + (index * 100) + '%)';
      if (dotsWrap) {
        dotsWrap.querySelectorAll('.carousel__dot').forEach(function (d, di) {
          d.classList.toggle('carousel__dot--active', di === index);
        });
      }
    }
    function nextSlide() { goTo(index + 1); }
    function prevSlide() { goTo(index - 1); }

    if (next) next.addEventListener('click', nextSlide);
    if (prev) prev.addEventListener('click', prevSlide);

    function startAuto() {
      if (prefersReducedMotion) return;
      timer = setInterval(nextSlide, 5000);
    }
    function stopAuto() { if (timer) clearInterval(timer); }

    if (carousel) {
      carousel.addEventListener('mouseenter', stopAuto);
      carousel.addEventListener('mouseleave', startAuto);
    }

    // Touch swipe
    let startX = 0;
    track.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', function (e) {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) { dx > 0 ? prevSlide() : nextSlide(); }
    }, { passive: true });

    startAuto();
  }

  /* ---------- 10. Stats count-up ---------- */
  function initCounters() {
    const nums = document.querySelectorAll('.stat__num');
    if (!nums.length) return;

    function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

    function run(el) {
      const target = parseFloat(el.getAttribute('data-count'));
      const suffix = el.getAttribute('data-suffix') || '';
      const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      const duration = prefersReducedMotion ? 100 : 2000;
      const start = performance.now();
      function frame(now) {
        const p = Math.min((now - start) / duration, 1);
        const val = target * easeOut(p);
        el.textContent = val.toFixed(decimals) + suffix;
        if (p < 1) requestAnimationFrame(frame);
        else el.textContent = target.toFixed(decimals) + suffix;
      }
      requestAnimationFrame(frame);
    }

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            run(entry.target);
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      nums.forEach(function (n) { obs.observe(n); });
    } else {
      nums.forEach(run);
    }
  }

  /* ---------- 11. FAQ accordion ---------- */
  function initAccordion() {
    const headers = document.querySelectorAll('.accordion__header');
    if (!headers.length) return;

    headers.forEach(function (header) {
      header.addEventListener('click', function () {
        const item = header.parentElement;
        const panel = header.nextElementSibling;
        const isOpen = item.classList.contains('accordion__item--open');

        // Single-open behavior
        document.querySelectorAll('.accordion__item--open').forEach(function (open) {
          if (open !== item) {
            open.classList.remove('accordion__item--open');
            open.querySelector('.accordion__header').setAttribute('aria-expanded', 'false');
            open.querySelector('.accordion__panel').style.maxHeight = null;
          }
        });

        if (isOpen) {
          item.classList.remove('accordion__item--open');
          header.setAttribute('aria-expanded', 'false');
          panel.style.maxHeight = null;
        } else {
          item.classList.add('accordion__item--open');
          header.setAttribute('aria-expanded', 'true');
          panel.style.maxHeight = panel.scrollHeight + 'px';
        }
      });
    });
  }

  /* ---------- 12. Contact form validation ---------- */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const success = document.getElementById('form-success');
    if (!form) return;

    function validateField(input) {
      let valid = true;
      if (input.hasAttribute('required') && !input.value.trim()) valid = false;
      if (input.type === 'email' && input.value.trim()) {
        valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      }
      input.classList.toggle('invalid', !valid);
      return valid;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const fields = form.querySelectorAll('input[required]');
      let ok = true;
      fields.forEach(function (f) { if (!validateField(f)) ok = false; });
      if (ok) {
        form.reset();
        if (success) {
          success.hidden = false;
          setTimeout(function () { success.hidden = true; }, 6000);
        }
      }
    });

    // Clear invalid on input
    form.querySelectorAll('input').forEach(function (input) {
      input.addEventListener('input', function () { input.classList.remove('invalid'); });
    });
  }

  /* ---------- 13. Newsletter ---------- */
  function initNewsletter() {
    const form = document.getElementById('newsletter-form');
    const success = document.getElementById('newsletter-success');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const email = form.querySelector('input[type="email"]');
      if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        form.reset();
        if (success) {
          success.hidden = false;
          setTimeout(function () { success.hidden = true; }, 5000);
        }
      }
    });
  }

  /* ---------- 14. Back-to-top + floating buttons ---------- */
  function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;
    function onScroll() {
      if (window.scrollY > 400) btn.classList.add('is-visible');
      else btn.classList.remove('is-visible');
    }
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 15. Footer year ---------- */
  function initYear() {
    const el = document.getElementById('year');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------- 16. Booking widget default dates ---------- */
  function initBookingDates() {
    const ci = document.getElementById('check-in');
    const co = document.getElementById('check-out');
    if (!ci || !co) return;
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const fmt = function (d) {
      return d.toISOString().split('T')[0];
    };
    ci.min = fmt(today);
    co.min = fmt(tomorrow);
    ci.addEventListener('change', function () {
      const d = new Date(ci.value);
      d.setDate(d.getDate() + 1);
      co.min = fmt(d);
      if (co.value && new Date(co.value) <= new Date(ci.value)) {
        co.value = fmt(d);
      }
    });
  }

  /* ---------- Init all ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    initLoader();
    initAOS();
    initScrollProgress();
    initNavbar();
    initMobileNav();
    initParallax();
    initRipple();
    initLightbox();
    initCarousel();
    initCounters();
    initAccordion();
    initContactForm();
    initNewsletter();
    initBackToTop();
    initYear();
    initBookingDates();
  });
})();
