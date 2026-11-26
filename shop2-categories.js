(() => {
  const rail = document.getElementById('shop2-carousel');
  const controls = document.querySelector('.shop2-carousel-controls');
  const previous = controls.querySelector('[data-scroll="-1"]');
  const next = controls.querySelector('[data-scroll="1"]');

  function update() {
    const max = rail.scrollWidth - rail.clientWidth;
    previous.disabled = rail.scrollLeft <= 1;
    next.disabled = rail.scrollLeft >= max - 1;
    controls.hidden = max <= 1;
  }

  controls.addEventListener('click', event => {
    const button = event.target.closest('button[data-scroll]');
    if (!button) return;
    const cards = rail.querySelectorAll('a');
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.scrollBy({left: step * Number(button.dataset.scroll), behavior: reduced ? 'instant' : 'smooth'});
  });
  rail.addEventListener('scroll',update,{passive:true});
  new ResizeObserver(update).observe(rail);
  update();
})();
