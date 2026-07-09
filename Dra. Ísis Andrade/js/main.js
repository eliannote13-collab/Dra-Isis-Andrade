document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.remove('no-js');

  // === PRELOADER ===
  const preloader = document.querySelector('.js-preloader');
  const preloaderBar = document.querySelector('.js-preloader-bar');
  const progressPath = document.querySelector('.preloader__card-border .progress');

  if (preloader) {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15 + 5;
      if (progress > 100) progress = 100;
      if (preloaderBar) preloaderBar.style.width = progress + '%';
      if (progressPath) {
        const offset = 1196 - (progress / 100) * 1196;
        progressPath.style.strokeDashoffset = offset;
      }
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          preloader.classList.add('is-hidden');
          document.body.style.overflow = '';
          initAnimations();
        }, 400);
      }
    }, 180);
  } else {
    initAnimations();
  }

  function initAnimations() {
    // === GSAP REGISTER ===
    gsap.registerPlugin(ScrollTrigger);

    // === HERO REVEAL ===
    const heroReveals = document.querySelectorAll('.js-reveal-hero');
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    heroReveals.forEach((el, i) => {
      heroTl.to(el, {
        opacity: 1,
        y: 0,
        duration: 1,
        delay: i === 0 ? 0.5 : 0.15
      }, i === 0 ? '+=0.3' : '-=0.5');
    });

    // === HERO PARALLAX ===
    const heroParallax = document.querySelector('.js-hero-parallax');
    if (heroParallax) {
      gsap.to(heroParallax, {
        y: '15%',
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1.5
        }
      });
    }

    // === HEADER SCROLL ===
    const header = document.querySelector('.js-header');
    if (header) {
      ScrollTrigger.create({
        start: 'top -80',
        onUpdate: self => {
          header.classList.toggle('scrolled', self.progress > 0);
        }
      });
    }

    // === REVEAL ELEMENTS ===
    const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');

    revealElements.forEach(el => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        onEnter: () => el.classList.add('is-visible'),
        once: true
      });
    });

    // === 3D CAROUSEL ===
    initCarousel();

    // === PROCEDURE ITEMS STAGGER (initial load) ===
    animateProcedureItems(document.querySelector('.procedures__panel.active'));

    // === SECTION TITLE ANIMATIONS ===
    document.querySelectorAll('.section__title').forEach(title => {
      ScrollTrigger.create({
        trigger: title,
        start: 'top 85%',
        onEnter: () => {
          gsap.from(title.querySelector('em') || title, {
            backgroundPosition: '0% 100%',
            duration: 1,
            ease: 'power2.out'
          });
        },
        once: true
      });
    });
  }

  // === TABS ===
  const tabs = document.querySelectorAll('.js-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      tabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      document.querySelectorAll('.procedures__panel').forEach(p => {
        p.classList.remove('active');
      });

      const panel = document.getElementById('panel-' + target);
      if (panel) {
        panel.classList.add('active');
        animateProcedureItems(panel);
      }
    });
  });

  function animateProcedureItems(panel) {
    const items = panel.querySelectorAll('.procedures__item');
    if (!items.length) return;
    gsap.fromTo(items,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out', stagger: 0.025, clearProps: 'all' }
    );
  }

  // === GALLERY CAROUSEL ===
  const gallery = document.querySelector('.js-gallery');
  const prevBtn = document.querySelector('.js-gallery-prev');
  const nextBtn = document.querySelector('.js-gallery-next');

  if (gallery && prevBtn && nextBtn) {
    const scrollAmount = 340;
    prevBtn.addEventListener('click', () => {
      gallery.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });
    nextBtn.addEventListener('click', () => {
      gallery.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });
  }

  // === BURGER MENU ===
  const burger = document.querySelector('.js-burger');
  const nav = document.querySelector('.js-header-nav');

  if (burger && nav) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('active');
      nav.classList.toggle('open');
      document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
    });

    document.querySelectorAll('.header__nav a').forEach(link => {
      link.addEventListener('click', () => {
        burger.classList.remove('active');
        nav.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  // === 3D CAROUSEL LOGIC ===
  function initCarousel() {
    const track = document.querySelector('.js-carousel-track');
    if (!track) return;
    const cards = track.querySelectorAll('.js-carousel-card');
    const prevBtn = document.querySelector('.js-carousel-prev');
    const nextBtn = document.querySelector('.js-carousel-next');
    const dotsContainer = document.querySelector('.js-carousel-dots');
    if (!cards.length) return;

    let currentIndex = 0;
    let autoInterval = null;
    const total = cards.length;
    const AUTO_DELAY = 5000;

    function buildDots() {
      if (!dotsContainer) return;
      dotsContainer.innerHTML = '';
      for (let i = 0; i < total; i++) {
        const dot = document.createElement('button');
        dot.setAttribute('aria-label', `Ir para card ${i + 1}`);
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(dot);
      }
    }

    function updateCards() {
      cards.forEach((card, i) => {
        card.classList.remove('active', 'prev-1', 'prev-2', 'next-1', 'next-2', 'hidden-card');

        let diff = i - currentIndex;

        if (diff === 0) {
          card.classList.add('active');
        } else if (diff === -1 || (currentIndex === 0 && i === total - 1)) {
          const isWrap = currentIndex === 0 && i === total - 1;
          card.classList.add(isWrap ? 'prev-1' : 'prev-1');
        } else if (diff === 1 || (currentIndex === total - 1 && i === 0)) {
          const isWrap = currentIndex === total - 1 && i === 0;
          card.classList.add(isWrap ? 'next-1' : 'next-1');
        } else if (diff === -2 || (currentIndex === 1 && i === total - 1) || (currentIndex === 0 && i === total - 2)) {
          card.classList.add('prev-2');
        } else if (diff === 2 || (currentIndex === total - 2 && i === 0) || (currentIndex === total - 1 && i === 1)) {
          card.classList.add('next-2');
        } else {
          card.classList.add('hidden-card');
        }
      });

      if (dotsContainer) {
        const dots = dotsContainer.querySelectorAll('button');
        dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
      }
    }

    function goTo(index) {
      if (index === currentIndex) return;
      currentIndex = index;
      updateCards();
      resetAutoPlay();
    }

    function next() {
      currentIndex = (currentIndex + 1) % total;
      updateCards();
      resetAutoPlay();
    }

    function prev() {
      currentIndex = (currentIndex - 1 + total) % total;
      updateCards();
      resetAutoPlay();
    }

    function startAutoPlay() {
      stopAutoPlay();
      autoInterval = setInterval(next, AUTO_DELAY);
    }

    function stopAutoPlay() {
      if (autoInterval) {
        clearInterval(autoInterval);
        autoInterval = null;
      }
    }

    function resetAutoPlay() {
      startAutoPlay();
    }

    if (prevBtn) prevBtn.addEventListener('click', prev);
    if (nextBtn) nextBtn.addEventListener('click', next);

    track.addEventListener('mouseenter', stopAutoPlay);
    track.addEventListener('mouseleave', startAutoPlay);
    track.addEventListener('touchstart', stopAutoPlay, { passive: true });

    buildDots();
    updateCards();
    startAutoPlay();
  }

  // === SMOOTH SCROLL FOR ANCHOR LINKS ===
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const headerH = document.querySelector('.js-header')?.offsetHeight || 80;
        const top = target.getBoundingClientRect().top + window.pageYOffset - headerH;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
});
