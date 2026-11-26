(() => {
  const stage = document.querySelector('.earth-hero');
  const control = stage?.querySelector('.motion-toggle');
  const video = stage?.querySelector('video[data-src]');
  if (!control || !video) return;

  document.querySelector('.protocol-header .site-preferences')?.prepend(control);
  const source = matchMedia('(max-width: 740px)').matches ? video.dataset.srcCompact : video.dataset.src;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let wanted = !reducedMotion.matches;
  let inView = true;
  let posterPainted = false;
  let pending = null;

  function update() {
    const labels = {
      fr: ['Lancer la vidéo', 'Mettre la vidéo en pause'],
      en: ['Play the video', 'Pause the video'],
      hu: ['Videó lejátszása', 'Videó szüneteltetése']
    };
    const language = labels[document.documentElement.lang] || labels.fr;
    const playing = !video.paused;
    control.dataset.playing = String(playing);
    control.setAttribute('aria-label', language[playing ? 1 : 0]);
  }

  function sync() {
    if (!wanted || !posterPainted || !inView || document.hidden) {
      if (!video.paused) video.pause();
      return;
    }
    if (!video.paused || pending) return;
    if (!video.hasAttribute('src')) video.src = source || video.dataset.src;
    else if (video.error) video.load();
    const playing = video.play();
    pending = playing;
    playing.then(() => {
      pending = null;
      sync();
    }, error => {
      pending = null;
      if (error.name !== 'AbortError') wanted = false;
      update();
    });
  }

  control.addEventListener('click', () => {
    wanted = video.paused && !pending;
    posterPainted = true;
    sync();
  });
  video.addEventListener('play', update);
  video.addEventListener('playing', () => {
    video.hidden = false;
    update();
    if (!wanted || !inView || document.hidden) sync();
  });
  video.addEventListener('pause', update);
  video.addEventListener('error', () => {
    wanted = false;
    video.hidden = true;
    update();
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }, {threshold: 0}).observe(stage);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', event => {
    if (event.matches) wanted = false;
    sync();
  });
  new MutationObserver(update).observe(document.documentElement, {attributes:true,attributeFilter:['lang']});
  update();
  const poster = stage.querySelector('.hero-still');
  (poster?.decode?.() || Promise.resolve()).catch(() => {}).then(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      posterPainted = true;
      sync();
    }));
  });
})();
