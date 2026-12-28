(() => {
  const banner = document.querySelector('.launch-banner');
  const slides = banner.querySelectorAll('.launch-slide');
  const controls = banner.querySelector('.slide-controls');
  const markers = controls.querySelectorAll('.slide-marker');
  const toggle = controls.querySelector('.slide-play');
  const status = controls.querySelector('[role="status"]');
  const guide = document.querySelector('#choice-guide');
  const compare = banner.querySelector('.choice-open');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !motion.matches;
  let index = 0;
  let timer;
  let progress;
  let touchStart;

  // Give each slide a full reading interval, including after a swipe or click.
  function schedule() {
    clearTimeout(timer);
    progress?.cancel();
    if (!playing || document.hidden || guide.open) return;

    const interval = slides[index].contains(compare) ? 10000 : 6000;
    timer = setTimeout(() => move(1, false), interval);
    if (!motion.matches) {
      progress = toggle.querySelector('.slide-timer').animate(
        [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], interval
      );
    }
  }

  function setPlaying(value) {
    playing = value;
    toggle.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
    toggle.querySelector('path[fill]').setAttribute('d', playing
      ? 'M13.5 13h3v10h-3zM19.5 13h3v10h-3z' : 'M15 12L24 18 15 24Z');
    schedule();
  }

  function move(direction, manual = true) {
    const previous = index;
    index = (index + direction + slides.length) % slides.length;
    direction = Math.sign(direction);
    markers[previous].removeAttribute('aria-current');
    markers[index].setAttribute('aria-current', 'true');

    slides.forEach((slide, i) => {
      slide.getAnimations().forEach(animation => animation.cancel());
      slide.setAttribute('aria-hidden', String(i !== index));
      slide.inert = i !== index;
      if (motion.matches || (i !== previous && i !== index)) return;

      // The entering panel covers the departing one as it recedes.
      const start = i === index ? direction * 100 : 0;
      const end = i === index ? 0 : -direction * 22;
      const zIndex = i === index ? 1 : 0;
      slide.animate([
        { transform: `translateX(${start}%)`, visibility: 'visible', zIndex },
        { transform: `translateX(${end}%)`, visibility: 'visible', zIndex }
      ], { duration: 780, easing: 'cubic-bezier(.65, 0, .16, 1)' });
    });
    if (manual) {
      const title = slides[index].querySelector('h1, h2').textContent;
      status.textContent = `Slide ${index + 1} of ${slides.length}. ${title}`;
    }
    schedule();
  }

  markers.forEach((marker, i) => marker.addEventListener('click', () => {
    if (i !== index) move(i - index);
  }));
  // Reuse the table headings as labels when each row stacks on a phone.
  const columns = guide.querySelector('thead tr').cells;
  guide.querySelectorAll('td').forEach(cell => {
    cell.dataset.label = columns[cell.cellIndex].textContent;
  });
  compare.addEventListener('focus', () => {
    if (compare.matches(':focus-visible')) setPlaying(false);
  });
  compare.addEventListener('click', () => {
    guide.showModal();
    schedule();
  });
  guide.addEventListener('close', schedule);
  controls.querySelector('.slide-prev').addEventListener('click', () => move(-1));
  controls.querySelector('.slide-next').addEventListener('click', () => move(1));
  toggle.addEventListener('click', () => setPlaying(!playing));
  controls.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  controls.addEventListener('focusin', event => {
    if (!controls.contains(event.relatedTarget) && event.target.matches(':focus-visible')) {
      setPlaying(false);
    }
  });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => setPlaying(false));

  banner.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  banner.addEventListener('touchend', event => {
    if (!touchStart) return;
    const dx = event.changedTouches[0].clientX - touchStart.clientX;
    const dy = event.changedTouches[0].clientY - touchStart.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      move(dx < 0 ? 1 : -1);
    }
    touchStart = null;
  });

  controls.hidden = false;
  setPlaying(playing);
})();
