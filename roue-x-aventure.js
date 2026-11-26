window.createWheelAdventure = ({app, getState, save, refresh, finish, L, esc, wheel}) => {
  const scenes = () => [
    {
      theme: 'rose', mood: 'happy',
      title: L('Bienvenue, moi c’est Lumi ! 👑', 'Welcome, I’m Lumi! 👑', 'Üdv, Lumi vagyok! 👑'),
      message: L('Je t’aide à mieux te comprendre et à avancer à ton rythme, un petit pas à la fois.', 'I’ll help you understand yourself and move at your own pace, one small step at a time.', 'Segítek jobban megérteni magad, és a saját tempódban haladni, apró lépésekkel.')
    },
    {
      theme: 'sky', mood: 'encouraging',
      title: L('Voici ta Roue de Vie 🌈', 'Here’s your Wheel of Life 🌈', 'Íme az életkereked 🌈'),
      message: L('Ta roue te montre où tu en es. Chaque bilan met à jour le score du monde que tu explores.', 'Your wheel shows where you are. Each check-in updates the score for the world you explore.', 'A kerék mutatja, hol tartasz. Minden felmérés frissíti a felfedezett világ pontszámát.'),
      content: wheel
    },
    {
      theme: 'mint', mood: 'thinking',
      title: L('Joue à ton rythme ⚡', 'Play at your own pace ⚡', 'Játssz a saját tempódban ⚡'),
      message: L('Valide une quête ou essaie un outil pour gagner de l’XP. Tes XP te font monter de niveau, indépendamment du score de ta roue.', 'Complete a quest or try a tool to earn XP. Your XP raises your level, separately from your wheel score.', 'Teljesíts egy küldetést vagy próbálj ki egy eszközt az XP-ért. Az XP növeli a szintedet, a kerék pontszámától függetlenül.')
    },
    {
      theme: 'sun', mood: 'celebrating',
      title: L('Tes récompenses 🎁', 'Your rewards 🎁', 'A jutalmaid 🎁'),
      message: L('Retrouve tes badges, tes pièces et tes déblocages dans Mes récompenses. Ta roue t’attend !', 'Find your badges, coins and unlocks in My rewards. Your wheel is waiting!', 'A jelvényeidet, érméidet és feloldásaidat a Jutalmaim alatt találod. Vár a kereked!')
    }
  ];
  const last = 3;
  const seen = () => getState().guideStep > last;
  let step = 0;

  function initialize(replay = false) {
    const stored = getState().guideStep;
    step = !replay && Number.isInteger(stored) && stored >= 0 && stored <= last ? stored : 0;
  }

  function render() {
    const page = scenes()[step];
    const button = (action, label, style='') =>
      '<button type="button" class="'+style+'" data-story="'+action+'">'+esc(label)+'</button>';
    app.innerHTML = '<section class="lumi-adventure" data-no-translate style="--scene-color:var(--'+page.theme+')">'+
      '<div class="adventure-mascot'+(step===0?' mascot-welcome':'')+'" aria-hidden="true">'+window.lumi(page.mood)+'</div>'+
      '<h1 tabindex="-1">'+esc(page.title)+'</h1>'+
      '<div class="adventure-bubble"><p data-story-text></p></div>'+
      (page.content?page.content(true):'')+'<div class="adventure-progress"></div>'+
      '<nav class="lumi-dialogue-controls" aria-label="'+esc(L('Dialogue avec Lumi','Dialogue with Lumi','Beszélgetés Lumival'))+'">'+
      (step>0?button('back',L('Retour','Back','Vissza')):'')+
      (step<last?button('finish',L('Passer','Skip','Kihagyás')):'')+
      (step<last?button('next',L('Suivant →','Next →','Tovább →'),'lumi-next'):
        button('finish',L('Ouvrir ma roue →','Open my wheel →','Megnyitom a kerekem →'),'lumi-next'))+
      '</nav></section>';
    const count = last + 1;
    app.querySelector('.adventure-progress').append(LumiDialogue.dots(count,step,L('Étape ','Step ','Lépés ')+(step+1)+' / '+count));
    LumiDialogue.reveal(app.querySelector('[data-story-text]'), page.message, getState().profile.animations);
  }

  app.addEventListener('click', event => {
    const control = event.target.closest('[data-story]');
    if (!control) return;
    if (control.dataset.story === 'finish') {
      if (!seen()) {
        getState().guideStep = last + 1;
        save();
      }
      finish();
      return;
    }
    step += control.dataset.story === 'back' ? -1 : 1;
    if (!seen()) {
      getState().guideStep = step;
      save();
    }
    refresh();
  });

  return { initialize, render, seen };
};
