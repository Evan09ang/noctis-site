(() => {
  const story = document.querySelector('.scroll-story');
  if (!story) return;

  const steps = [...story.querySelectorAll('[data-story-step]')];
  const posters = [...story.querySelectorAll('[data-poster]')];
  const links = [...story.querySelectorAll('[data-story-link]')];
  const images = [...story.querySelectorAll('[data-story-view]')];
  const header = document.querySelector('.landing .top');
  const meter = document.querySelector('.page-progress');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const large = matchMedia('(min-width: 820px) and (min-height: 640px)');
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  let frame = 0;
  let active;

  function render() {
    frame = 0;
    const viewport = window.innerHeight;
    if (!reduced.matches) {
      const length = document.documentElement.scrollHeight - viewport;
      meter.style.setProperty('--reading-progress', length > 0 ? clamp(scrollY / length, 0, 1) : 0);
    }

    const rect = story.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > viewport) return;
    const center = viewport * .52;
    const pinned = story.classList.contains('story-is-pinned');
    const positions = steps.map(step => step.getBoundingClientRect());
    let index = positions.findIndex((position) => position.bottom > center);
    if (index < 0) index = steps.length - 1;
    const name = steps[index].dataset.storyStep;
    if (name !== active) {
      active = name;
      links.forEach(link => {
        if (link.dataset.storyLink === name) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      images.forEach(image => image.classList.toggle('is-current', image.dataset.storyView === name));
    }

    if (reduced.matches) return;
    if (pinned) {
      const step = positions[index];
      const depth = clamp((center - step.top) / step.height, 0, 1);
      story.style.setProperty('--story-depth', depth - .5);
      story.style.setProperty('--story-progress', (index + depth) / steps.length);
    } else {
      const posterPositions = posters.map(poster => poster.getBoundingClientRect());
      posters.forEach((poster, i) => {
        const position = posterPositions[i];
        if (position.bottom < 0 || position.top > viewport) return;
        const drift = clamp((center - position.top - position.height / 2) / viewport, -.5, .5);
        poster.style.setProperty('--poster-drift', `${drift * 43}px`);
      });
    }
  }

  function requestRender() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(render);
  }

  function resize() {
    story.classList.toggle('story-is-pinned', large.matches && !reduced.matches);
    story.style.setProperty('--story-header', `${header.offsetHeight}px`);
    meter.classList.toggle('is-enabled', !reduced.matches);
    requestRender();
  }

  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pageshow', resize);
  document.addEventListener('visibilitychange', requestRender);
  reduced.addEventListener('change', resize);
  resize();
})();
