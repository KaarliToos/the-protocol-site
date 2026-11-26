(() => {
  const game = document.querySelector('[data-lumi-game]');
  if (!game) return;
  const running = game.dataset.lumiGame === 'run';
  const goal = running ? 12 : 8;
  const foods = ['🍓','🥕','🥝','🍇','🍒','🍊','🍐','🫐'];
  const opening = running ? 'Un clic, un peu plus vite.' : 'Un clic, une bouchée.';
  const action = running ? 'Accélérer le tapis' : 'Donner une bouchée';
  const victory = running ? 'Super Lumi ! Le tapis s’arrête, place à la pose de victoire.' : 'Pop ! Lumi revient au milieu d’une pluie de confettis.';
  const burst = Array.from({length:16}, (_, i) => {
    const angle = i / 16 * 2 * Math.PI;
    return '<i style="--x:'+Math.round(Math.cos(angle)*112)+'px;--y:'+Math.round(Math.sin(angle)*96)+'px;--hue:'+(26*i)+'">✦</i>';
  }).join('');
  game.innerHTML = '<div class="world-game-info">'+
    '<p class="world-game-tag">Mini-jeu avec Lumi</p><h1>'+(running?'Corps &amp; Performance':'Santé &amp; Nutrition')+'</h1>'+
    '<p class="world-game-rule">'+(running?'Fais courir Lumi jusqu’à sa transformation.':'Donne à Lumi les bouchées de son assiette surprise.')+'</p>'+
    '<div class="world-game-meter"><progress max="'+goal+'" value="0" aria-label="'+(running?'Énergie de Lumi':'Bouchées de Lumi')+'"></progress><span aria-hidden="true"></span></div>'+
    '<div class="world-game-buttons"><button type="button"></button><a href="#contenu-univers">Explorer l’univers ↓</a></div>'+
    '<p class="world-game-status" role="status"></p></div>'+
    '<div class="world-game-stage"><button type="button" class="world-game-hit"></button><div class="world-game-art" aria-hidden="true"><div class="game-burst">'+burst+'</div>'+
    '<div class="game-lumi"><div class="game-avatar"></div>'+(running?'<span class="game-shoe"></span><span class="game-shoe"></span>':'')+'</div>'+
    (running?'<div class="game-treadmill"><i></i></div>':'<div class="game-plate">'+foods.map(food=>'<i>'+food+'</i>').join('')+'</div>')+'</div></div>';

  const avatar = game.querySelector('.game-avatar');
  const meter = game.querySelector('progress');
  const counter = game.querySelector('.world-game-meter span');
  const control = game.querySelector('.world-game-buttons button');
  const hit = game.querySelector('.world-game-hit');
  const status = game.querySelector('[role="status"]');
  const bites = Array.from(game.querySelectorAll('.game-plate i'));
  let count = 0;

  function paint() {
    const won = count === goal;
    game.dataset.phase = won ? 'win' : count ? 'play' : 'ready';
    meter.value = count;
    counter.textContent = count + ' / ' + goal;
    control.textContent = won ? 'Rejouer' : action;
    hit.setAttribute('aria-label', won ? 'Rejouer avec Lumi' : action + ' avec Lumi');
    game.style.setProperty('--game-speed', Math.max(.14, .65 - count * .043) + 's');
    game.style.setProperty('--lumi-size', 1 + count * .034);
    bites.forEach((bite, index) => { bite.style.visibility = index < count ? 'hidden' : ''; });
  }

  avatar.innerHTML = window.lumi(running?'thinking':'happy');
  status.textContent = opening;
  paint();
  function play() {
    if (count === goal) {
      count = 0;
      avatar.innerHTML = window.lumi(running?'thinking':'happy');
      status.textContent = opening;
    } else {
      count++;
      if (count === goal) {
        avatar.innerHTML = window.lumi('celebrating');
        status.textContent = victory;
      } else if (count === Math.floor(goal/2)) status.textContent = running ? 'Lumi prend de la vitesse !' : 'L’assiette se vide…';
      else if (!running) {
        avatar.getAnimations().forEach(animation => animation.cancel());
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          avatar.animate([{transform:'scale(1)'},{transform:'scale(1.08,.91)'},{transform:'scale(1)'}], {duration:155});
        }
      }
    }
    paint();
  }
  control.addEventListener('click', play);
  hit.addEventListener('click', play);
})();
