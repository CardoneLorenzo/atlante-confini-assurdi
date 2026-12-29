// Inizializzazione del carosello Swiper per il glossario delle tipologie

// Su iPhone/iPad abilita lo stato :active anche su card non cliccabili
document.addEventListener('touchstart', function () {}, { passive: true });

(function () {
  const swiperEl = document.querySelector('.glossary-swiper');
  if (!swiperEl) return;

  if (typeof Swiper === 'undefined') {
    // Fallback leggibile se la CDN di Swiper non fosse raggiungibile
    swiperEl.classList.add('glossary-swiper--fallback');
    return;
  }

  new Swiper(swiperEl, {
    slidesPerView: 1,
    spaceBetween: 20,
    grabCursor: true,
    watchOverflow: true,
    keyboard: {
      enabled: true
    },
    navigation: {
      prevEl: '#glossary-prev',
      nextEl: '#glossary-next'
    },
    pagination: {
      el: '.glossary-pagination',
      clickable: true
    },
    breakpoints: {
      768: {
        slidesPerView: 2
      },
      1024: {
        slidesPerView: 3
      }
    }
  });
})();
