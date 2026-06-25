/* ─── Pikasso Presents — script.js ────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {

  /* ── HERO SLIDESHOW ───────────────────────────────────── */
  const heroSlides = document.querySelectorAll('.hero-slide');
  let heroIndex = 0;

  setInterval(() => {
    heroSlides[heroIndex].classList.remove('active');
    heroIndex = (heroIndex + 1) % heroSlides.length;
    heroSlides[heroIndex].classList.add('active');
  }, 5000);


  /* ── NAV SCROLL BEHAVIOUR ─────────────────────────────── */
  const nav = document.getElementById('nav');

  const handleNavScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', handleNavScroll, { passive: true });


  /* ── MOBILE MENU ──────────────────────────────────────── */
  const toggle     = document.querySelector('.nav-toggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  const closeMenu = () => {
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  };

  toggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  mobileLinks.forEach(link => link.addEventListener('click', closeMenu));


  /* ── SCROLL REVEAL ────────────────────────────────────── */
  const reveals = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // stagger siblings inside the same parent
        const siblings = [...entry.target.parentElement.querySelectorAll('.reveal:not(.visible)')];
        const delay = siblings.indexOf(entry.target) * 0.1;
        entry.target.style.transitionDelay = `${delay}s`;
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  reveals.forEach(el => revealObserver.observe(el));


  /* ── ACTIVE NAV LINK ON SCROLL ────────────────────────── */
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-link');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.style.opacity = link.getAttribute('href') === `#${id}` ? '1' : '0.45';
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => sectionObserver.observe(s));


  /* ── WORK GRID LIGHTBOX ───────────────────────────────── */
  const lightbox        = document.getElementById('lightbox');
  const lightboxImg     = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose   = document.getElementById('lightboxClose');
  const lightboxPrev    = document.getElementById('lightboxPrev');
  const lightboxNext    = document.getElementById('lightboxNext');

  // All images in the work section
  const workItems = [...document.querySelectorAll('.work-item')];
  let currentIndex = 0;

  const openLightbox = (index) => {
    currentIndex = index;
    const item   = workItems[index];
    const img    = item.querySelector('img');
    const caption = item.querySelector('.work-caption')?.textContent || '';

    lightboxImg.src         = img.src;
    lightboxImg.alt         = img.alt;
    lightboxCaption.textContent = caption;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { lightboxImg.src = ''; }, 400);
  };

  const showPrev = () => {
    currentIndex = (currentIndex - 1 + workItems.length) % workItems.length;
    openLightbox(currentIndex);
  };
  const showNext = () => {
    currentIndex = (currentIndex + 1) % workItems.length;
    openLightbox(currentIndex);
  };

  workItems.forEach((item, i) => {
    item.style.cursor = 'pointer';
    item.addEventListener('click', () => openLightbox(i));
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', (e) => { e.stopPropagation(); showPrev(); });
  lightboxNext.addEventListener('click', (e) => { e.stopPropagation(); showNext(); });

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')      closeLightbox();
    if (e.key === 'ArrowLeft')   showPrev();
    if (e.key === 'ArrowRight')  showNext();
  });


  /* ── COLLECTION ITEMS — click to show filtered lightbox ─ */
  const collectionItems = document.querySelectorAll('.collection-item');

  // Street + Nightlife share one combined pool
  const streetAndNightlife = [
    'assets/photos/street/photo-18.JPG','assets/photos/street/photo-19.JPG',
    'assets/photos/street/photo-20.JPG','assets/photos/street/photo-21.JPG',
    'assets/photos/street/photo-23.JPG','assets/photos/street/photo-24.JPG',
    'assets/photos/night life/photo-13.JPG','assets/photos/night life/photo-14.JPG',
    'assets/photos/night life/photo-15.JPG','assets/photos/night life/photo-16.JPG',
    'assets/photos/night life/photo-17.JPG',
  ];

  // Map collection names to photo ranges
  const collectionPhotos = {
    culture:   ['assets/photos/culture/photo-01.JPG','assets/photos/culture/photo-02.JPG',
                 'assets/photos/culture/photo-03.JPG','assets/photos/culture/photo-04.JPG'],
    street:    streetAndNightlife,
    nightlife: streetAndNightlife,
    movement:  ['assets/photos/movement/photo-05.JPG','assets/photos/movement/photo-06.JPG',
                 'assets/photos/movement/photo-07.JPG','assets/photos/movement/photo-08.JPG',
                 'assets/photos/movement/photo-09.JPG','assets/photos/movement/photo-10.JPG',
                 'assets/photos/movement/photo-11.JPG','assets/photos/movement/photo-12.JPG'],
  };

  let collectionSlides = [];
  let collectionIndex  = 0;
  let carouselTimer    = null;
  const CAROUSEL_MS    = 4000;

  const stopCarousel = () => { clearInterval(carouselTimer); carouselTimer = null; };

  const startCarousel = () => {
    stopCarousel();
    carouselTimer = setInterval(() => {
      collectionIndex = (collectionIndex + 1) % collectionSlides.length;
      showCollectionSlide(false);
    }, CAROUSEL_MS);
  };

  const showCollectionSlide = (resetTimer = true) => {
    if (!collectionSlides.length) return;
    lightboxImg.style.opacity = '0';
    setTimeout(() => {
      lightboxImg.src = collectionSlides[collectionIndex];
      lightboxImg.alt = '';
      lightboxImg.style.opacity = '1';
    }, 220);
    lightboxCaption.textContent = `${collectionIndex + 1} / ${collectionSlides.length}`;
    if (resetTimer) startCarousel();
  };

  // Build a small modal for collections (reuse lightbox, switch mode)
  const enterCollectionMode = (key) => {
    collectionSlides = collectionPhotos[key] || [];
    collectionIndex  = 0;
    showCollectionSlide();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  collectionItems.forEach(item => {
    item.addEventListener('click', () => enterCollectionMode(item.dataset.collection));
  });

  // Override prev/next for collection mode when active
  const isCollectionMode = () => collectionSlides.length > 0;

  lightboxPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isCollectionMode()) {
      collectionIndex = (collectionIndex - 1 + collectionSlides.length) % collectionSlides.length;
      showCollectionSlide();
    }
  });

  lightboxNext.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isCollectionMode()) {
      collectionIndex = (collectionIndex + 1) % collectionSlides.length;
      showCollectionSlide();
    }
  });

  // Pause on hover, resume on leave
  lightbox.addEventListener('mouseenter', stopCarousel);
  lightbox.addEventListener('mouseleave', () => { if (isCollectionMode()) startCarousel(); });

  // Reset on close
  const resetCollectionMode = () => { stopCarousel(); collectionSlides = []; };
  lightboxClose.addEventListener('click', resetCollectionMode);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) resetCollectionMode(); });


  /* ── CONTACT FORM ─────────────────────────────────────── */
  const submitBtn   = document.getElementById('contactSubmit');
  const thanksMsg   = document.getElementById('contactThanks');
  const nameInput   = document.getElementById('name');
  const emailInput  = document.getElementById('email');
  const msgInput    = document.getElementById('message');

  submitBtn.addEventListener('click', () => {
    const name  = nameInput.value.trim();
    const email = emailInput.value.trim();
    const msg   = msgInput.value.trim();

    if (!name || !email || !msg) {
      // Shake the empty fields
      [nameInput, emailInput, msgInput].forEach(field => {
        if (!field.value.trim()) {
          field.style.borderBottomColor = '#c87878';
          field.addEventListener('input', () => {
            field.style.borderBottomColor = '';
          }, { once: true });
        }
      });
      return;
    }

    submitBtn.disabled   = true;
    submitBtn.textContent = 'Sending…';

    // Simulate send
    setTimeout(() => {
      submitBtn.style.display = 'none';
      thanksMsg.classList.add('show');
      nameInput.value  = '';
      emailInput.value = '';
      msgInput.value   = '';
    }, 1000);
  });




});