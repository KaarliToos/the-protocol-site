(() => {
  const search = document.querySelector('.red-search');
  const meeting = document.querySelector('.red-meeting');
  const canvas = document.querySelector('.red-trail');
  const ctx = canvas.getContext('2d');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const particles = [];
  let previous = null;
  let raf = 0;
  let scale = 1;

  function size() {
    scale = Math.min(2, devicePixelRatio);
    canvas.width = Math.round(innerWidth * scale);
    canvas.height = Math.round(innerHeight * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    previous = null;
  }

  function draw(now) {
    raf = 0;
    ctx.clearRect(0, 0, canvas.width / scale, canvas.height / scale);
    for (let i = particles.length - 1; i >= 0; i--) {
      const dot = particles[i];
      const age = (now - dot.birth) / dot.life;
      if (age >= 1) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = dot.alpha * (1 - Math.max(0, age));
      ctx.beginPath();
      ctx.arc(dot.x + dot.dx * age, dot.y + dot.dy * age, dot.radius, 0, 2 * Math.PI);
      ctx.fill();
    }
    if (particles.length) raf = requestAnimationFrame(draw);
    else previous = null;
  }

  function trail(event) {
    if (reducedMotion.matches || !meeting.hidden) return;
    const {clientX:x, clientY:y} = event;
    const from = previous || {x, y};
    const count = Math.min(20, Math.max(3, Math.ceil(Math.hypot(x - from.x, y - from.y) / 5)));
    const birth = performance.now();
    for (let i = 1; i <= count; i++) {
      const spread = i / count;
      particles.push({
        x: from.x + (x - from.x) * spread + (Math.random() - .5) * 9,
        y: from.y + (y - from.y) * spread + (Math.random() - .5) * 9,
        radius: .6 + Math.random() * 1.6,
        dx: (Math.random() - .5) * 24, dy: (Math.random() - .5) * 24,
        birth, life: 350 + Math.random() * 370, alpha: .55 + Math.random() * .45
      });
    }
    if (particles.length > 300) particles.splice(0, particles.length - 300);
    previous = {x, y};
    if (!raf) raf = requestAnimationFrame(draw);
  }

  function clearTrail() {
    cancelAnimationFrame(raf);
    raf = 0;
    particles.length = 0;
    previous = null;
    if (ctx) ctx.clearRect(0, 0, canvas.width / scale, canvas.height / scale);
  }

  if (ctx) {
    size();
    ctx.fillStyle = '#fff';
    addEventListener('resize', () => { size(); ctx.fillStyle = '#fff'; }, {passive:true});
    addEventListener('pointermove', trail, {passive:true});
    reducedMotion.addEventListener('change', clearTrail);
  }
  search.querySelector('.red-mascot').innerHTML = window.lumi('thinking');
  meeting.querySelector('.red-mascot').innerHTML = window.lumi('celebrating');
  search.querySelector('.red-lumi').addEventListener('click', () => {
    clearTrail();
    removeEventListener('pointermove', trail);
    canvas.hidden = true;
    search.hidden = true;
    meeting.hidden = false;
    document.body.classList.add('is-revealed');
    scrollTo(0,0);
    meeting.querySelector('h1').focus({preventScroll:true});
  });
  const start = meeting.querySelector('button');
  const choices = document.getElementById('red-choices');
  start.addEventListener('click', () => {
    choices.hidden = false;
    start.setAttribute('aria-expanded','true');
    start.hidden = true;
    choices.querySelector('a').focus();
  });
})();
