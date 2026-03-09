// ============================================
// Menu drawer (mobile)
// ============================================

const toggleDrawer = (open) => {
  const drawer = document.getElementById('nav-drawer');
  const overlay = document.querySelector('.drawer-overlay');
  const toggle = document.querySelector('.menu-toggle');
  if (!drawer || !overlay || !toggle) return;

  const isOpen = Boolean(open);
  const isCurrentlyOpen = drawer.classList.contains('is-open');
  if (isOpen === isCurrentlyOpen) return;

  drawer.classList.toggle('is-open', isOpen);
  drawer.setAttribute('aria-hidden', String(!isOpen));
  overlay.classList.toggle('is-active', isOpen);
  overlay.hidden = !isOpen;
  toggle.setAttribute('aria-expanded', String(isOpen));
  toggle.classList.toggle('is-active', isOpen);
  toggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');

  if (isOpen) {
    const firstFocusable = drawer.querySelector('a, button, [tabindex]:not([tabindex="-1"])');
    firstFocusable?.focus();
    document.body.dataset.previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  } else {
    toggle.focus();
    document.body.style.overflow = document.body.dataset.previousOverflow ?? '';
    delete document.body.dataset.previousOverflow;
  }
};

const initDrawer = () => {
  const toggle = document.querySelector('.menu-toggle');
  const closeBtn = document.querySelector('.drawer-close');
  const overlay = document.querySelector('.drawer-overlay');
  const drawer = document.getElementById('nav-drawer');
  const drawerLinks = document.querySelectorAll('.drawer-links a');

  if (!toggle || !overlay || !drawer) return;

  toggle.addEventListener('click', () => {
    const isOpen = drawer.classList.contains('is-open');
    toggleDrawer(!isOpen);
  });
  closeBtn?.addEventListener('click', () => toggleDrawer(false));
  overlay.addEventListener('click', () => toggleDrawer(false));
  drawerLinks.forEach((link) => {
    link.addEventListener('click', () => toggleDrawer(false));
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
      toggleDrawer(false);
    }

    if (event.key !== 'Tab' || !drawer.classList.contains('is-open')) return;

    const focusableElements = Array.from(
      drawer.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])'),
    ).filter((element) => !element.hasAttribute('disabled'));

    if (focusableElements.length === 0) return;

    const first = focusableElements[0];
    const last = focusableElements[focusableElements.length - 1];
    const activeElement = document.activeElement;

    if (event.shiftKey && activeElement === first) {
      event.preventDefault();
      last.focus();
      return;
    }

    if (!event.shiftKey && activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
};

// ============================================
// Carrossel de Ingredientes (Mobile)
// ============================================

const initIngredientsCarousel = () => {
  const grid = document.querySelector('.ingredients-section__grid');
  if (!grid) return;

  // No mobile, native momentum scroll is smoother than manual touch handlers.
  grid.setAttribute('aria-label', 'Lista horizontal de ingredientes');
};

// ============================================
// Ingredientes Premium Reveal Animation
// ============================================

const initIngredientsSectionReveal = () => {
  const section = document.querySelector('.ingredients-section');
  if (!section) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = Array.from(section.querySelectorAll('.ingredient-card'));

  const revealCardsSequentially = () => {
    cards.forEach((card, index) => {
      const delay = 260 + (index * 110);

      window.setTimeout(() => {
        card.classList.add('is-revealed');
        card.classList.add('is-bouncing');

        window.setTimeout(() => {
          card.classList.remove('is-bouncing');
        }, 180);
      }, delay);
    });
  };

  if (reducedMotion) {
    section.classList.add('is-animated');
    cards.forEach((card) => card.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      section.classList.add('is-animated');
      revealCardsSequentially();
      obs.unobserve(entry.target);
    });
  }, {
    threshold: 0.2,
    rootMargin: '0px 0px -80px 0px',
  });

  observer.observe(section);
};

// ============================================
// Carrossel Ninja (Kids Menu)
// ============================================

const initNinjaCarousel = () => {
  const section = document.querySelector('.ninja-carousel');
  const track = section?.querySelector('[data-ninja-track]');
  const slides = track ? Array.from(track.querySelectorAll('[data-ninja-slide]')) : [];
  const slideImages = track ? Array.from(track.querySelectorAll('img[data-animated-sources]')) : [];
  const prevButton = section?.querySelector('[data-ninja-prev]');
  const nextButton = section?.querySelector('[data-ninja-next]');
  const dots = section ? Array.from(section.querySelectorAll('[data-ninja-dot]')) : [];

  if (!section || !track || !prevButton || !nextButton || slides.length === 0) return;

  // Load the first available animated asset in priority order (webp -> gif).
  slideImages.forEach((imageElement) => {
    const animatedSources = imageElement
      .getAttribute('data-animated-sources')
      ?.split(',')
      .map((source) => source.trim())
      .filter(Boolean);

    if (!animatedSources || animatedSources.length === 0) return;

    const trySource = (sourceIndex) => {
      if (sourceIndex >= animatedSources.length) return;

      const probe = new Image();
      probe.onload = () => {
        imageElement.src = animatedSources[sourceIndex];
      };
      probe.onerror = () => {
        trySource(sourceIndex + 1);
      };
      probe.src = animatedSources[sourceIndex];
    };

    trySource(0);
  });

  let currentIndex = 0;
  let autoPlayTimer = null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const autoPlayDelay = 4200;

  const render = () => {
    slides.forEach((slide, index) => {
      slide.classList.toggle('is-active', index === currentIndex);
      slide.setAttribute('aria-hidden', String(index !== currentIndex));
    });

    dots.forEach((dot, index) => {
      const isActive = index === currentIndex;
      dot.classList.toggle('is-active', isActive);
      dot.setAttribute('aria-selected', String(isActive));
      dot.setAttribute('tabindex', isActive ? '0' : '-1');
    });

    prevButton.disabled = false;
    nextButton.disabled = false;
  };

  const normalizeIndex = (targetIndex) => {
    const total = slides.length;
    return (targetIndex % total + total) % total;
  };

  const goTo = (targetIndex) => {
    currentIndex = normalizeIndex(targetIndex);
    render();
  };

  const stopAutoPlay = () => {
    if (!autoPlayTimer) return;
    window.clearInterval(autoPlayTimer);
    autoPlayTimer = null;
  };

  const startAutoPlay = () => {
    if (reducedMotion || autoPlayTimer) return;
    autoPlayTimer = window.setInterval(() => {
      goTo(currentIndex + 1);
    }, autoPlayDelay);
  };

  const restartAutoPlay = () => {
    stopAutoPlay();
    startAutoPlay();
  };

  prevButton.addEventListener('click', () => {
    goTo(currentIndex - 1);
    restartAutoPlay();
  });

  nextButton.addEventListener('click', () => {
    goTo(currentIndex + 1);
    restartAutoPlay();
  });

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      goTo(index);
      restartAutoPlay();
    });
  });

  section.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(currentIndex - 1);
      restartAutoPlay();
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(currentIndex + 1);
      restartAutoPlay();
    }
  });

  section.addEventListener('mouseenter', stopAutoPlay);
  section.addEventListener('mouseleave', startAutoPlay);
  section.addEventListener('focusin', stopAutoPlay);
  section.addEventListener('focusout', (event) => {
    const nextFocused = event.relatedTarget;
    if (nextFocused instanceof Node && section.contains(nextFocused)) return;
    startAutoPlay();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopAutoPlay();
      return;
    }

    startAutoPlay();
  });

  render();
  startAutoPlay();
};

// ============================================
// Filtros do Menu (Nosso Menu)
// ============================================

const initMenuFilters = () => {
  const filters = document.querySelectorAll('.menu-filter');
  const cards = document.querySelectorAll('.menu-card');

  if (filters.length === 0 || cards.length === 0) return;

  const filterCards = (category) => {
    cards.forEach((card) => {
      const cardCategory = card.getAttribute('data-category');
      const isVisible = category === 'todos' || cardCategory === category;
      
      if (isVisible) {
        card.classList.remove('is-hidden');
        card.classList.add('is-visible');
      } else {
        card.classList.remove('is-visible');
        card.classList.add('is-hidden');
      }

      card.setAttribute('aria-hidden', String(!isVisible));
      card.setAttribute('tabindex', isVisible ? '0' : '-1');
    });
  };

  filters.forEach((filter) => {
    filter.addEventListener('click', () => {
      // Remove estado ativo de todos os filtros
      filters.forEach((f) => {
        f.classList.remove('menu-filter--active');
        f.setAttribute('aria-selected', 'false');
      });

      // Ativa o filtro clicado
      filter.classList.add('menu-filter--active');
      filter.setAttribute('aria-selected', 'true');

      // Filtra os cards
      const category = filter.getAttribute('data-category');
      filterCards(category);
    });
  });

  // Estado inicial - mostrar todos
  filterCards('todos');
};

// ============================================
// Flip dos Cards (Nosso Menu)
// ============================================

const initMenuCardFlip = () => {
  const cards = document.querySelectorAll('.menu-card');
  if (cards.length === 0) return;

  const clearFlippedState = () => {
    cards.forEach((menuCard) => {
      menuCard.classList.remove('is-flipped');
      menuCard.setAttribute('aria-expanded', 'false');
    });
  };

  cards.forEach((card) => {
    if (!card.hasAttribute('tabindex')) {
      card.setAttribute('tabindex', '0');
    }
    card.setAttribute('role', 'button');
    card.setAttribute('aria-expanded', 'false');

    const name = card.querySelector('.menu-card__name-back, .menu-card__name')?.textContent?.trim();
    const description = card.querySelector('.menu-card__description')?.textContent?.trim();
    if (!card.hasAttribute('aria-label') && name) {
      const accessibleLabel = description ? `${name}. ${description}` : name;
      card.setAttribute('aria-label', accessibleLabel);
    }

    card.addEventListener('click', () => {
      const wasFlipped = card.classList.contains('is-flipped');
      clearFlippedState();

      if (!wasFlipped) {
        card.classList.add('is-flipped');
        card.setAttribute('aria-expanded', 'true');
      }
    });

    card.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;

      if (card.getAttribute('tabindex') === '-1') return;

      event.preventDefault();
      card.click();
    });
  });

  document.addEventListener('click', (event) => {
    const clickedInsideCard = event.target.closest('.menu-card');
    if (!clickedInsideCard) {
      clearFlippedState();
    }
  });
};

// ============================================
// Product Showcase Reveal Animation
// ============================================

const initProductShowcaseReveal = () => {
  const section = document.querySelector('.product-showcase');
  if (!section) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      section.classList.add('is-animated');
      obs.unobserve(entry.target);
    });
  }, {
    threshold: 0.25,
    rootMargin: '0px 0px -80px 0px',
  });

  observer.observe(section);
};

// ============================================
// Crispy Chicken Nuggets Reveal Animation
// ============================================

const initHmmSectionReveal = () => {
  const section = document.querySelector('.hmm-section');
  if (!section) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      section.classList.add('is-animated');
      obs.unobserve(entry.target);
    });
  }, {
    threshold: 0.2,
    rootMargin: '0px 0px -80px 0px',
  });

  observer.observe(section);
};

// ============================================
// Mais Promocoes Reveal Animation
// ============================================

const splitPromoTitleLetters = (title) => {
  if (!title || title.dataset.lettersReady === 'true') return;

  const text = title.textContent?.trim() ?? '';
  if (!text) return;

  title.setAttribute('aria-label', text);
  title.textContent = '';

  Array.from(text).forEach((char, index) => {
    const letter = document.createElement('span');
    letter.className = 'promo-banner__title-letter';
    letter.style.setProperty('--letter-index', String(index));
    letter.setAttribute('aria-hidden', 'true');

    if (char === ' ') {
      letter.classList.add('is-space');
      letter.textContent = ' ';
    } else {
      letter.textContent = char;
    }

    title.appendChild(letter);
  });

  title.dataset.lettersReady = 'true';
};

const animatePromoCounter = (element, endValue, duration) => {
  if (!element) return;

  const easeOutCubic = (progress) => 1 - ((1 - progress) ** 3);
  const startTime = performance.now();

  element.classList.remove('is-counted');
  element.classList.add('is-counting');

  element.textContent = '0';

  const step = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const value = Math.round(easeOutCubic(progress) * endValue);
    element.textContent = String(value);

    if (progress < 1) {
      window.requestAnimationFrame(step);
      return;
    }

    element.textContent = String(endValue);
    element.classList.remove('is-counting');
    element.classList.add('is-counted');
  };

  window.requestAnimationFrame(step);
};

const readPromoMsToken = (styles, token, fallback) => {
  const raw = styles.getPropertyValue(token).trim();
  if (!raw) return fallback;

  if (raw.endsWith('ms')) {
    const value = Number.parseFloat(raw);
    return Number.isFinite(value) ? value : fallback;
  }

  if (raw.endsWith('s')) {
    const value = Number.parseFloat(raw) * 1000;
    return Number.isFinite(value) ? value : fallback;
  }

  const value = Number.parseFloat(raw);
  return Number.isFinite(value) ? value : fallback;
};

const initPromoSectionReveal = () => {
  const section = document.querySelector('#mais-promocoes');
  if (!section) return;

  const title = section.querySelector('.promo-banner__title');
  const options = Array.from(section.querySelectorAll('.promo-banner__option'));
  const number = section.querySelector('.promo-banner__number');
  const price = section.querySelector('.promo-banner__price-amount');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sectionStyles = window.getComputedStyle(section);
  const numberCounterDuration = readPromoMsToken(sectionStyles, '--promo-counter-number-duration', 780);
  const priceCounterDuration = readPromoMsToken(sectionStyles, '--promo-counter-price-duration', 1200);
  const offerDuration = readPromoMsToken(sectionStyles, '--promo-offer-duration', 560);
  const offerLastDelay = readPromoMsToken(sectionStyles, '--promo-offer-delay-3', 420);
  const postFadeBuffer = readPromoMsToken(sectionStyles, '--promo-post-fade-buffer', 20);
  const fallbackPostFadeDelay = offerLastDelay + offerDuration + postFadeBuffer;

  splitPromoTitleLetters(title);

  // Keep counters at zero until the reveal sequence reaches the counting step.
  if (number) number.textContent = '0';
  if (price) price.textContent = '0';

  let postFadeStarted = false;
  const startPostFadeAnimations = () => {
    if (postFadeStarted) return;
    postFadeStarted = true;

    section.classList.add('is-letter-animated');

    if (reducedMotion) {
      if (number) number.textContent = '2';
      if (price) price.textContent = '25';
      return;
    }

    animatePromoCounter(number, 2, numberCounterDuration);
    animatePromoCounter(price, 25, priceCounterDuration);
  };

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      section.classList.add('is-animated');

      if (reducedMotion) {
        startPostFadeAnimations();
      } else {
        const lastOption = options[options.length - 1];

        if (!lastOption) {
          window.setTimeout(startPostFadeAnimations, offerDuration + postFadeBuffer);
        } else {
          const onOptionFadeEnd = (event) => {
            if (event.propertyName !== 'opacity') return;
            lastOption.removeEventListener('transitionend', onOptionFadeEnd);
            startPostFadeAnimations();
          };

          lastOption.addEventListener('transitionend', onOptionFadeEnd);
          window.setTimeout(startPostFadeAnimations, fallbackPostFadeDelay);
        }
      }

      obs.unobserve(entry.target);
    });
  }, {
    threshold: 0.06,
    rootMargin: '0px 0px 120px 0px',
  });

  observer.observe(section);
};

// ============================================
// App Section Text Reveal Animation
// ============================================

const splitAppPhraseIntoWords = (phraseElement) => {
  if (!phraseElement || phraseElement.dataset.wordsReady === 'true') return;

  const text = phraseElement.textContent?.trim() ?? '';
  if (!text) return;

  phraseElement.textContent = '';

  const words = text.split(/\s+/).filter(Boolean);
  words.forEach((word, index) => {
    const wordSpan = document.createElement('span');
    wordSpan.className = 'app-download__word';
    wordSpan.style.setProperty('--word-index', String(index));
    wordSpan.textContent = word;
    phraseElement.appendChild(wordSpan);

    if (index < words.length - 1) {
      phraseElement.appendChild(document.createTextNode(' '));
    }
  });

  phraseElement.dataset.wordsReady = 'true';
};

const initAppSectionReveal = () => {
  const section = document.querySelector('#app');
  if (!section) return;

  const phrase = section.querySelector('[data-app-phrase]');
  if (!phrase) return;

  splitAppPhraseIntoWords(phrase);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) {
    section.classList.add('is-animated');
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      section.classList.add('is-animated');
      obs.unobserve(entry.target);
    });
  }, {
    threshold: 0.3,
    rootMargin: '0px 0px -60px 0px',
  });

  observer.observe(section);
};

// ============================================
// Init
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  initDrawer();
  initProductShowcaseReveal();
  initHmmSectionReveal();
  initPromoSectionReveal();
  initAppSectionReveal();
  initIngredientsCarousel();
  initIngredientsSectionReveal();
  initNinjaCarousel();
  initMenuFilters();
  initMenuCardFlip();
});
