(() => {
  const banner = document.querySelector('.launch-banner');
  const stacks = banner.querySelectorAll('.slide-stack');
  const titles = banner.querySelectorAll('h1 span');
  const controls = banner.querySelector('.slide-controls');
  const toggle = controls.querySelector('.slide-play');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !motion.matches;
  let index = 0;
  let timer;
  let touchStart;

  function schedule() {
    clearTimeout(timer);
    if (playing && !document.hidden) {
      timer = setTimeout(() => move(1, false), 9000);
    }
  }

  function setPlaying(value) {
    playing = value;
    toggle.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
    toggle.querySelector('path').setAttribute('d', playing
      ? 'M3 2h4v12H3zM9 2h4v12H9z' : 'M4 2L14 8 4 14Z');
    schedule();
  }

  function move(direction, manual = true) {
    index = (index + direction + titles.length) % titles.length;
    stacks.forEach(stack => {
      [...stack.children].forEach((item, i) => {
        item.setAttribute('aria-hidden', String(i !== index));
      });
    });
    controls.querySelector('.slide-count').textContent = `${index + 1} / ${titles.length}`;
    if (manual) {
      setPlaying(false);
      controls.querySelector('[role="status"]').textContent =
        `Slide ${index + 1} of ${titles.length}. ${titles[index].textContent}`;
    } else {
      schedule();
    }
  }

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
    if (event.target.matches(':focus-visible')) setPlaying(false);
  });
  banner.addEventListener('mouseenter', () => clearTimeout(timer));
  banner.addEventListener('mouseleave', schedule);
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

  setPlaying(playing);
  controls.hidden = false;
})();
