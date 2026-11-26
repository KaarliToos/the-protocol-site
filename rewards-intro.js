window.createRewardsIntro = ({app, L, esc, game, refresh, finish, hasMotion}) => {
  const needed = 3;
  let hits = 0;
  let step = 0;
  let justFound = false;
  let practice = createPractice();

  function createPractice() {
    const state = game.create();
    game.award(state,'example-start',game.threshold(2)-game.GAME.xp.quests[0]);
    return state;
  }

  function chapters() {
    return [
      [L('Jouer à ton rythme','Play at your pace','Játssz a saját tempódban'),'mint',[6,5,9]],
      [L('Avancer et débloquer','Progress and unlock','Haladj és oldj fel újdonságokat'),'sun',[0,1,2,3,4]],
      [L('Comprendre ta roue','Understand your wheel','Ismerd meg a kerekedet'),'sky',[7,8]]
    ];
  }

  function exampleLabel() {
    return esc(L('Par exemple','For example','Például'));
  }

  function practiceStats() {
    const {total,level} = game.progress(practice);
    return [
      ['⚡', L('XP','XP','XP'),total],
      ['🚀', L('Niveau','Level','Szint'),level],
      ['🪙', 'Lumi Coins',game.coins(practice)],
      ['🌙', L('Score Sommeil','Sleep score','Alváspontszám'),'65 / 100']
    ].map(([icon,label,value])=>'<div><dt><span aria-hidden="true">'+icon+'</span> '+esc(label)+'</dt><dd>'+value+'</dd></div>').join('');
  }

  function guide() {
    const pages = rules();
    return '<section class="game-rulebook" data-no-translate>'+
      '<a class="quiet game-guide-back" href="#recompenses">'+esc(L('‹ Récompenses','‹ Rewards','‹ Jutalmak'))+'</a>'+
      '<header class="game-guide-hero"><div><h1 tabindex="-1">'+esc(L('Les règles du jeu','Game rules','Játékszabályok'))+'</h1>'+
      '<p>'+esc(L('Choisis une petite action. Essaie-la. Observe ce qui change.','Pick a small action. Try it. See what changes.','Válassz egy kis lépést. Próbáld ki. Figyeld meg, mi változik.'))+'</p>'+
      '<a class="game-guide-link" href="#recompenses/couronne">'+esc(L('Jouer avec Lumi 👑','Play with Lumi 👑','Játssz Lumival 👑'))+'</a></div>'+
      '<span class="game-guide-lumi" aria-hidden="true">'+window.lumi('celebrating')+'</span></header>'+
      '<section class="game-practice" aria-labelledby="game-practice-title"><h2 id="game-practice-title">'+
      esc(L('Essaie une quête','Try a quest','Próbálj ki egy küldetést'))+'</h2>'+
      '<p>'+esc(L('Valide une quête fictive et regarde ce qui bouge. Tes vrais points restent intacts.','Complete a practice quest and see what changes. Your real points stay as they are.','Teljesíts egy próbaküldetést, és figyeld a változást. A valódi pontjaid érintetlenek maradnak.'))+'</p>'+
      '<dl class="game-practice-stats">'+practiceStats()+'</dl>'+
      '<div class="game-practice-actions">'+button('practice',L('Valider la quête Ancre','Complete the Anchor quest','Alap küldetés teljesítése'),'game-guide-link')+
      button('practice-reset',L('Rejouer','Reset','Újrajátszás'),'quiet')+'</div>'+
      '<p class="game-practice-status" role="status" aria-atomic="true"></p></section>'+
      '<div class="game-chapters">'+chapters().map(([label,tone,indices],chapter)=>
        '<section class="game-chapter" data-tone="'+tone+'" aria-labelledby="game-chapter-'+chapter+'">'+
        '<h2 id="game-chapter-'+chapter+'">'+esc(label)+'</h2>'+
        indices.map(index=>{
          const [icon,title,copy,example]=pages[index];
          return '<details><summary><span aria-hidden="true">'+icon+'</span><strong>'+esc(title)+'</strong></summary>'+
            '<div class="game-rule-detail"><p>'+esc(copy)+'</p><p><b>'+exampleLabel()+'</b> · '+esc(example)+'</p></div></details>';
        }).join('')+'</section>').join('')+'</div>'+
      '<a class="game-guide-link" href="#tableau">'+esc(L('Aller à mes quêtes →','Go to my quests →','Tovább a küldetéseimhez →'))+'</a></section>';
  }

  function playPractice(action) {
    let message;
    if (action === 'practice-reset') {
      practice = createPractice();
      message = L('La quête d’essai est de nouveau disponible.','The practice quest is ready again.','A próbaküldetés újra elérhető.');
    } else {
      const gained = game.award(practice,'example-quest',game.GAME.xp.quests[0],true);
      message = gained === null
        ? L('Cette quête a déjà été validée. Appuie sur Rejouer pour réessayer.','This quest is already complete. Choose Reset to try again.','Ezt a küldetést már teljesítetted. Új próbához válaszd az Újrajátszást.')
        : '+'+gained+' XP · '+L('Niveau 2 ! Ton score Sommeil reste à 65.','Level 2! Your sleep score stays at 65.','2. szint! Az alváspontszámod továbbra is 65.');
    }
    app.querySelector('.game-practice-stats').innerHTML = practiceStats();
    app.querySelector('.game-practice-status').textContent = message;
  }

  function rules() {
    const anchorXP = game.GAME.xp.quests[0];
    const nextLevel = game.threshold(2);
    const coinXP = game.GAME.xpPerCoin;
    const cap = game.GAME.dailyCap;
    return [
      [
        '⚡', L('Gagne de l’XP','Earn XP','Szerezz XP-t'),
        L('Certaines actions validées rapportent des XP. Les actions répétables sont limitées à '+cap+' XP par jour.','Some completed actions earn XP. Repeatable actions are capped at '+cap+' XP per day.','A teljesített lépések XP-t adnak. Az ismételhető lépések napi határa '+cap+' XP.'),
        L('La quête Ancre rapporte jusqu’à '+anchorXP+' XP. Une revue rapporte '+game.GAME.xp.review+' XP tous les sept jours.','The Anchor quest earns up to '+anchorXP+' XP. A review earns '+game.GAME.xp.review+' XP every seven days.','Az Alap küldetésért legfeljebb '+anchorXP+' XP jár. A heti összegzésért hét naponta '+game.GAME.xp.review+' XP jár.')
      ],
      [
        '🚀', L('Monte en niveau','Level up','Lépj szintet'),
        L('Tes XP s’accumulent et font avancer ta progression vers le prochain niveau.','Your XP adds up and moves you toward the next level.','Az XP gyűlik, és közelebb visz a következő szinthez.'),
        L('Tu commences au niveau 1. À '+nextLevel+' XP, tu passes au niveau 2.','You start at level 1. At '+nextLevel+' XP, you reach level 2.','Az 1. szinten kezdesz. '+nextLevel+' XP-nél elérsz a 2. szintre.')
      ],
      [
        '🔓', L('Débloque de nouvelles possibilités','Unlock new possibilities','Oldj fel új lehetőségeket'),
        L('Les conditions de déblocage sont affichées sur les outils et les récompenses.','Tools and rewards show what you need to unlock them.','Az eszközöknél és a jutalmaknál láthatod a feloldás feltételeit.'),
        L('Dans la roue, une observation enregistrée dans le premier outil Sommeil ouvre l’étape suivante.','In the wheel, saving an observation in the first Sleep tool opens the next step.','A kerék első Alvás eszközében mentett megfigyelés feloldja a következő lépést.')
      ],
      [
        '🎁', L('Découvre tes récompenses','Discover your rewards','Fedezd fel a jutalmaidat'),
        L('Gagne des Lumi Coins et utilise-les dans le Lumi Shop pour personnaliser Lumi.','Earn Lumi Coins and use them in the Lumi Shop to customize Lumi.','Szerezz Lumi érméket, és szabd személyre Lumit a Lumi Shopban.'),
        L('Chaque tranche de '+coinXP+' XP te rapporte 1 Lumi Coin. Équiper un objet ne dépense pas tes XP.','Every '+coinXP+' XP earns 1 Lumi Coin. Equipping an item doesn’t spend your XP.','Minden '+coinXP+' XP után 1 Lumi érme jár. A tárgyak felszerelése nem fogyaszt XP-t.')
      ],
      [
        '🏆', L('Collectionne tes badges','Collect your badges','Gyűjts jelvényeket'),
        L('Un badge garde la trace d’un accomplissement. Ta collection est dans Récompenses.','A badge marks an achievement. Your collection lives in Rewards.','A jelvény egy elért eredmény emléke. A gyűjteményed a Jutalmaknál találod.'),
        L('Explore les cinq mondes de la Roue de Vie pour recevoir le badge correspondant.','Explore all five worlds on the Wheel of Life to earn their badge.','Fedezd fel az Életkerék öt világát a hozzájuk tartozó jelvényért.')
      ],
      [
        '🔥', L('Construis ta régularité','Build a rhythm','Találd meg a ritmusod'),
        L('Le journal garde tes observations au fil des jours. Une pause ne te retire aucun XP.','The journal keeps your observations over time. Taking a break never costs XP.','A napló megőrzi a megfigyeléseidet. A pihenésért nem veszítesz XP-t.'),
        L('Note quelques mots pendant trois jours. Si tu fais une pause, reprends quand tu veux.','Write a few words for three days. If you take a break, come back whenever you like.','Három napig írj néhány szót. Ha szünetet tartasz, bármikor folytathatod.')
      ],
      [
        '🎯', L('Accomplis tes quêtes','Complete your quests','Teljesíts küldetéseket'),
        L('Ancre, Croissance, Équilibre. Dans ton tableau, choisis parmi trois quêtes chaque jour.','Anchor, Growth, Balance. Pick from three daily quests in your dashboard.','Alap, Fejlődés és Egyensúly. Válassz a három napi küldetés közül.'),
        L('Si tu explores Sommeil, ta quête Ancre peut être de préparer un coin calme pour ce soir.','If you’re exploring Sleep, your Anchor quest can be preparing a quiet spot for tonight.','Az Alvás világában az Alap küldetés lehet egy nyugodt esti hely előkészítése.')
      ],
      [
        '📊', L('Observe ton évolution','See what’s changed','Figyeld, mi változott'),
        L('Les bilans de la roue te donnent des repères que tu peux comparer dans le temps.','Wheel check-ins give you points of reference to compare over time.','A kerék felmérései idővel összehasonlítható támpontokat adnak.'),
        L('Refais le mini-quiz Sommeil après quelque temps et compare tes deux bilans dans Historique.','Retake the Sleep mini quiz later and compare your two check-ins in History.','Töltsd ki később újra az Alvás minikvízt, és hasonlítsd össze a két felmérést.')
      ],
      [
        '💡', L('L’XP récompense ta participation','XP rewards participation','Az XP a részvételt jutalmazza'),
        L('Ton XP et le score de ta roue évoluent séparément. Le score reflète les réponses à tes bilans.','Your XP and wheel score change independently. The score comes from your check-in answers.','Az XP és a kerék pontszáma külön változik. A pontszám a felmérés válaszaiból születik.'),
        L('Valider une quête peut t’ajouter des XP pendant que ton score Sommeil reste identique.','Completing a quest can add XP while your Sleep score stays the same.','Egy küldetésért kaphatsz XP-t, miközben az Alvás pontszámod változatlan.')
      ],
      [
        '🕹️', L('Joue à ton rythme','Play at your own pace','Játssz a saját tempódban'),
        L('Tu choisis le prochain pas qui te convient. Tu peux revenir et reprendre quand tu veux.','You choose the next step that fits you. Come back and pick up any time.','Te választod a következő hozzád illő lépést. Bármikor visszatérhetsz és folytathatod.'),
        L('Journée chargée ? Repousse ta mission ou joue sa version Starter de cinq minutes.','Busy day? Reschedule your mission or play its five-minute Starter version.','Sűrű nap? Tedd át a küldetést, vagy válaszd az ötperces Starter verziót.')
      ]
    ];
  }

  function button(action,label,style='') {
    return '<button type="button" class="'+style+'" data-reward-intro="'+action+'">'+esc(label)+'</button>';
  }

  function render() {
    const title = L('Mes récompenses','My rewards','Jutalmaim');
    const skip = L('Passer et voir mes récompenses','Skip to my rewards','Tovább a jutalmaimhoz');
    const found = hits >= needed;
    const definitions = rules();
    const ordered = chapters().flatMap(([label,tone,indices])=>indices.map(index=>({label,tone,page:definitions[index]})));
    const current = ordered[step];
    const complete = !current;
    let content;
    if (!found) {
      const line = [
        L('Bienvenue ! Ma couronne… ma couronne ! Tu m’aides à la retrouver ?','Welcome! My crown… my crown! Can you help me find it?','Üdv! A koronám… a koronám! Segítesz megkeresni?'),
        L('Un bout de couronne qui brille… encore un clic !','I see a bit of sparkle… one more tap!','Valami csillog… kattints még egyszer!'),
        L('Je la vois ! Un dernier clic et elle est à moi.','I see it! One last tap and it’s mine.','Látom! Még egy kattintás, és megvan.')
      ][hits];
      content = '<div class="reward-crown-stage" data-hits="'+hits+'">'+
        '<button class="reward-avatar" type="button" data-reward-intro="tap" aria-label="'+esc(L('Aider Lumi à retrouver sa couronne','Help Lumi find her crown','Segíts Luminak megtalálni a koronáját'))+'">'+
        '<span aria-hidden="true">'+window.lumi('thinking')+'</span></button></div>'+
        '<div class="reward-speech" role="status"><strong>'+esc(line)+'</strong></div>'+
        '<div class="reward-intro-progress"><progress max="'+needed+'" value="'+hits+'" aria-label="'+esc(L('Recherche de la couronne','Crown search','A korona keresése'))+'"></progress><span>'+hits+' / '+needed+'</span></div>'+
        button('finish',skip,'quiet');
    } else {
      const page = complete
        ? ['👑', L('La partie commence !','Let’s play!','Kezdődik a játék!'),
          L('Tu peux revoir ces règles quand tu veux. À toi de choisir ton prochain petit pas.','You can revisit the rules whenever you like. Choose your next small step.','Bármikor újra elolvashatod a szabályokat. Te választod a következő kis lépést.')]
        : current.page;
      const [icon, rule, explanation, example] = page;
      content = '<div class="reward-crown-stage crowned"'+(justFound?' data-new-crown':'')+'>'+
        '<div class="reward-avatar" aria-hidden="true">'+window.lumi(justFound||complete?'celebrating':'happy')+'</div></div>'+
        '<article class="reward-rule-card" aria-labelledby="reward-rule-title">'+
          (current?'<p class="reward-chapter" data-tone="'+current.tone+'">'+esc(current.label)+'</p>':'')+
          '<h2 id="reward-rule-title" tabindex="-1"><span aria-hidden="true">'+icon+'</span> '+esc(rule)+'</h2>'+
          '<p>'+esc(explanation)+'</p>'+
          (example?'<p class="reward-example"><strong>'+exampleLabel()+'</strong> '+esc(example)+'</p>':'')+
        '</article>'+
        (current?'<div class="reward-intro-progress"><progress max="'+ordered.length+'" value="'+(step+1)+'" aria-label="'+esc(L('Progression des règles','Rules progress','A szabályok áttekintése'))+'"></progress><span>'+(step+1)+' / '+ordered.length+'</span></div>':'')+
        '<div class="lumi-dialogue-controls">'+
          (step>0?button('back',L('Retour','Back','Vissza')):'')+
          (complete?button('finish',L('Voir mes récompenses','See my rewards','Jutalmaim megnyitása'),'lumi-next'):
            button('next',L('Suivant →','Next →','Tovább →'),'lumi-next'))+
        '</div>'+
        button('guide',L('Toutes les règles','All rules','Minden szabály'),'quiet')+
        (!complete?button('finish',skip,'quiet'):'');
    }
    app.innerHTML = '<section class="reward-intro" data-no-translate'+(hasMotion()?'':' data-still')+'><h1 tabindex="-1">'+esc(title)+'</h1>'+content+'</section>';
    justFound = false;
  }

  app.addEventListener('click', event => {
    const trigger = event.target.closest('[data-reward-intro]');
    if (!trigger) return;
    const action = trigger.dataset.rewardIntro;
    if (action === 'practice' || action === 'practice-reset') return playPractice(action);
    if (action === 'finish') return finish('recompenses');
    if (action === 'guide') return finish('recompenses/regles');
    if (action === 'tap' && hits < needed) {
      hits++;
      justFound = hits === needed;
    }
    if (action === 'next') step++;
    if (action === 'back' && step > 0) step--;
    refresh();
    app.querySelector(hits < needed ? '[data-reward-intro="tap"]' : '#reward-rule-title')?.focus({preventScroll:true});
  });

  return {
    render, guide,
    reset() { hits = 0; step = 0; justFound = false; practice = createPractice(); }
  };
};
