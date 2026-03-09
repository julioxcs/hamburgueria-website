// ============================================
// Menu Scroll Animation
// ============================================

const initMenuScrollAnimation = () => {
  const siteHeader = document.querySelector('.site-header');
  if (!siteHeader) return;

  const maxScroll = 120;
  let ticking = false;

  const updateMenuProgress = () => {
    const scrollTop = window.scrollY || window.pageYOffset;
    const progress = Math.min(Math.max(scrollTop / maxScroll, 0), 1);

    siteHeader.style.setProperty('--menu-scroll-progress', progress.toFixed(3));
    ticking = false;
  };

  const onScroll = () => {
    if (ticking) return;
    ticking = true;

    window.requestAnimationFrame(updateMenuProgress);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  updateMenuProgress();
};

document.addEventListener('DOMContentLoaded', () => {
  initMenuScrollAnimation();
});
