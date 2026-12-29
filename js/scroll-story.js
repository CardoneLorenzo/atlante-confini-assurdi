// Gestione condivisa dello scorrimento a sezioni sovrapposte, altezza menù fisso e tasto fisso di ritorno

(function () {
  const headerEl = document.querySelector('.site-header');
  const sezioneIntroEl = document.querySelector('.story-intro');
  const sezioniLista = document.querySelectorAll('.story-list');
  const returnButtons = document.querySelectorAll('[data-scroll-return]');

  function aggiornaAltezzaHeader() {
    if (!headerEl) return;
    const altezza = Math.ceil(headerEl.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--header-height', `${altezza}px`);
    document.documentElement.style.setProperty('--header-offset', `${altezza + 12}px`);
    window.dispatchEvent(new CustomEvent('header:resize'));
  }

  function aggiornaPulsantiRitorno() {
    returnButtons.forEach((btn) => {
      const triggerSel = btn.getAttribute('data-scroll-trigger');
      const triggerEl = triggerSel ? document.querySelector(triggerSel) : null;
      if (!triggerEl) return;
      const superato = triggerEl.getBoundingClientRect().top <= window.innerHeight * 0.65;
      btn.hidden = !superato;
    });
  }

  aggiornaAltezzaHeader();

  if (typeof ResizeObserver !== 'undefined' && headerEl) {
    const ro = new ResizeObserver(aggiornaAltezzaHeader);
    ro.observe(headerEl);
  } else {
    window.addEventListener('resize', aggiornaAltezzaHeader);
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let scrollTicking = false;
  const onScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      scrollTicking = false;
      if (sezioneIntroEl && !reducedMotion) {
        const distanza = Math.max(1, sezioneIntroEl.offsetHeight);
        const progresso = Math.min(1, Math.max(0, window.scrollY / distanza));
        sezioneIntroEl.style.setProperty('--intro-progress', progresso.toFixed(3));
      }
      aggiornaPulsantiRitorno();
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', aggiornaPulsantiRitorno);
  onScroll();

  if (!reducedMotion && 'IntersectionObserver' in window) {
    sezioniLista.forEach((sezione) => {
      sezione.classList.add('is-entering');
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              sezione.classList.remove('is-entering');
              io.disconnect();
            }
          });
        },
        { threshold: 0.08 }
      );
      io.observe(sezione);
    });
  }
})();
