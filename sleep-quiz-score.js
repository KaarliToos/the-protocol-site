(() => {
  const app = document.getElementById('score-app');
  if (!app) return;
  const modal = app.closest('dialog');
  let quizOpener;

  const questions = [
    {
      label: 'Durée', icon: '🛏️', tone: 'violet', topic: 'Horaire',
      title: 'Combien d’heures dors-tu la plupart des nuits ?',
      options: ['Moins de 5 heures', 'De 5 à moins de 6 heures', 'De 6 à moins de 7 heures', '7 heures ou plus'],
      feedback: ['Tes nuits sont courtes selon ta réponse.', 'La durée que tu indiques est un point à observer.', 'La durée de sommeil limite un peu ton score.', 'La durée que tu indiques soutient ton score.'],
      tip: 'Essaie de garder une heure de lever régulière et de te réserver assez de temps pour dormir.'
    },
    {
      label: 'Réveils', icon: '⏰', tone: 'gold', topic: 'Environnement',
      title: 'À quelle fréquence te réveilles-tu pendant la nuit ?',
      options: ['Presque toutes les nuits', 'Souvent', 'Parfois', 'Jamais ou presque'],
      feedback: ['Tu indiques des réveils presque chaque nuit.', 'Des réveils fréquents font baisser ce sous-score.', 'Tu décris quelques réveils occasionnels.', 'Tu décris des nuits avec peu de réveils.'],
      tip: 'Observe si le bruit, la lumière ou la température changent d’une nuit à l’autre.'
    },
    {
      label: 'Habitudes du soir', icon: '🛋️', tone: 'mint', topic: 'Habitudes',
      title: 'À quelle fréquence prends-tu un moment calme avant de dormir ?',
      options: ['Jamais ou presque', 'Une ou deux soirées par semaine', 'Plusieurs soirs par semaine', 'Tous les soirs ou presque'],
      feedback: ['Le moment calme du soir est rare dans tes habitudes.', 'Ton rituel du soir est encore occasionnel.', 'Tu as déjà un moment calme plusieurs soirs par semaine.', 'Ton moment calme est déjà bien installé.'],
      tip: 'Choisis un rituel simple à répéter, comme lire quelques pages ou couper les écrans un peu plus tôt.'
    },
    {
      label: 'Énergie au réveil', icon: '🔋', tone: 'pink', topic: 'Récupération',
      title: 'Comment te sens-tu au réveil la plupart des matins ?',
      options: ['Épuisé·e', 'Encore fatigué·e', 'Ça dépend des jours', 'Reposé·e'],
      feedback: ['Tu te sens souvent épuisé·e au réveil.', 'Tu indiques une fatigue fréquente le matin.', 'Ton énergie au réveil varie selon les jours.', 'Tu te sens généralement reposé·e au réveil.'],
      tip: 'Note ton énergie au réveil pendant quelques jours pour repérer ce qui change.'
    }
  ];

  const points = [0, 3, 7, 10];
  const format = new Intl.NumberFormat('fr', { maximumFractionDigits: 1 });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const answers = Array(questions.length).fill(null);
  let current = 0;
  let view = 'quiz';

  function allAnswered() {
    return answers.every(answer => answer !== null);
  }
  function formatNote(value) {
    return format.format(value);
  }
  function heading(title, subtitle) {
    return '<header class="score-heading"><h1 tabindex="-1">'+title+'</h1><p>'+subtitle+'</p></header>';
  }
  function tipFromLumi(copy) {
    return '<div class="score-lumi"><img src="lumi-roue.svg" width="55" height="63" alt="Lumi"><p>'+copy+'</p></div>';
  }
  function stepList() {
    const firstUnanswered = answers.indexOf(null);
    return '<nav class="score-steps" aria-label="Questions du quiz"><ol>'+questions.map((question,index) => {
      const unlocked = firstUnanswered === -1 || index <= firstUnanswered;
      return '<li><button type="button" class="score-step '+question.tone+'" data-step="'+index+'" '+
        (index === current ? 'aria-current="step" ' : '')+(unlocked ? '' : 'disabled ')+
        'aria-label="Question '+(index+1)+' · '+question.label+'"><b>'+(index+1)+'</b><span aria-hidden="true">'+question.icon+
        '</span><strong>'+question.label+'</strong></button></li>';
    }).join('')+'</ol></nav>';
  }
  function quiz() {
    const question = questions[current];
    const remaining = questions.length-current;
    const options = question.options.map((label,index) =>
      '<label class="score-answer"><input type="radio" name="answer" value="'+index+'" '+
      (index === answers[current] ? 'checked ' : '')+'required><span>'+label+'</span></label>'
    ).join('');
    const previous = current === 0
      ? modal ? '' : '<a class="score-button" href="ocean-knowledge.html#choice-title">← Retour au parcours</a>'
      : '<button class="score-button" type="button" data-action="previous">← Retour</button>';
    return heading('Ton quiz sommeil','Question '+(current+1)+' sur '+questions.length)+
      '<div class="score-quiz-grid">'+(modal?'':stepList())+'<form id="sleep-score-form" class="score-question">'+
      (modal?'':'<div class="score-question-top"><p class="score-question-count">Question '+(current+1)+'</p>'+
      tipFromLumi('Chaque réponse affine ton résultat ✨')+'</div>')+
      '<fieldset><legend tabindex="-1">'+question.title+'</legend>'+options+'</fieldset>'+
      '<div class="score-controls">'+previous+'<button class="score-button score-primary" type="submit">'+(remaining===1?'Terminer le quiz':'Suivant')+' →</button></div></form></div>';
  }
  function analysis() {
    return heading('Ton bilan est prêt ✨','Lumi a rassemblé tes quatre réponses.')+
      '<div class="score-ready"><div class="score-ring ready-ring"><span>✓<small>C’est prêt !</small></span></div>'+
      '<ul>'+questions.map(question=>'<li class="'+question.tone+'"><span aria-hidden="true">'+question.icon+'</span> '+question.label+' <span class="ready-check" aria-label="Réponse enregistrée">✓</span></li>').join('')+'</ul>'+
      '<button type="button" data-action="result" class="score-button score-gradient">Voir le résultat →</button>'+
      '<button type="button" data-action="edit" class="score-button">Revoir mes réponses</button></div>';
  }
  function result() {
    const details = questions.map((question,index) => ({
      ...question,
      answer: question.options[answers[index]],
      feedback: question.feedback[answers[index]],
      score: points[answers[index]]
    }));
    const global = details.reduce((sum,entry)=> sum+entry.score,0) / details.length;
    const strengths = details.filter(entry=>entry.score>=7);
    const priorities = details.filter(entry=>entry.score<7);
    const notes = (entries, empty) => '<ul>'+(
      entries.length ? entries.map(entry=>'<li>'+entry.feedback+'</li>').join('') : '<li>'+empty+'</li>'
    )+'</ul>';
    const rows = details.map(entry=>'<div class="score-metric '+entry.tone+'"><div class="score-metric-head">'+
      '<strong><span aria-hidden="true">'+entry.icon+'</span> '+entry.label+'</strong><b>'+formatNote(entry.score)+'/10</b></div>'+
      '<meter min="0" max="10" value="'+entry.score+'" aria-label="'+entry.label+'"></meter><small>'+entry.answer+'</small></div>'
    ).join('');
    const suggestions = (priorities.length?priorities:details).slice(0,3).map(entry=>'<article class="score-tip '+entry.tone+'">'+
      '<h3><span aria-hidden="true">'+entry.icon+'</span> '+entry.topic+'</h3><p>'+entry.tip+'</p></article>'
    ).join('');
    return heading('Comprendre ton score','Lumi te montre ce qui pèse dans ton bilan.')+
      '<div class="score-result-grid">'+
      '<section class="score-summary" aria-label="Ton score global"><div class="score-summary-note">'+
      '<div class="score-ring" style="--score-percent:'+(global*10)+'%"><span><strong>'+formatNote(global)+'</strong><small>/10</small></span></div>'+
      '<p>Moyenne de tes quatre notes sur 10, arrondie à un dixième.</p></div>'+
      '<div class="score-metrics">'+rows+'</div></section>'+
      '<div class="score-feedback"><section class="score-strengths"><h2>✓ Ce qui soutient ton score</h2>'+
      notes(strengths,'Aucun volet n’atteint encore 7/10. Choisis une petite piste à essayer.')+'</section>'+
      '<section class="score-priorities"><h2>↗ Ce que tu peux observer</h2>'+
      notes(priorities,'Tes quatre volets atteignent 7/10 ou plus. Garde les habitudes qui te conviennent.')+'</section></div></div>'+
      '<section class="score-recommendations" aria-labelledby="score-recommendations-title"><h2 id="score-recommendations-title">Tes pistes à essayer</h2>'+
      '<div class="score-tip-grid">'+suggestions+'</div><p class="score-method">Ce score repose sur un barème de jeu à quatre réponses. Il sert de repère personnel et ne remplace pas un avis médical. '+
      'Si la fatigue persiste, parle-en à un professionnel de santé. <a href="https://www.cdc.gov/sleep/about/">Repères sommeil du CDC</a></p></section>'+
      '<div class="score-controls"><button class="score-button" type="button" data-action="restart">Refaire le quiz</button>'+
      (modal?'<button class="score-button score-primary" type="button" data-action="close">Continuer le parcours →</button>':'<a class="score-button score-primary" href="ocean-knowledge.html#choice-title">Continuer le parcours →</a>')+'</div>';
  }
  function render(focus = false) {
    app.innerHTML = view === 'quiz' ? quiz() : view === 'analysis' ? analysis() : result();
    if (!focus) return;
    const target = app.querySelector(view === 'quiz' ? 'legend' : 'h1');
    target?.focus({preventScroll:true});
    if (modal) modal.scrollTop = 0;
    else if (view !== 'quiz') window.scrollTo(0,0);
    else if (target?.getBoundingClientRect().top < 0) target.scrollIntoView({behavior: reducedMotion.matches ? 'instant' : 'smooth', block:'center'});
  }
  app.addEventListener('change', event => {
    if (view === 'quiz' && event.target.name === 'answer') {
      answers[current] = Number(event.target.value);
    }
  });
  app.addEventListener('submit', event => {
    if (event.target.id !== 'sleep-score-form') return;
    event.preventDefault();
    const selected = new FormData(event.target).get('answer');
    if (selected === null || !/^[0-3]$/.test(selected)) return;
    answers[current] = Number(selected);
    if (current < questions.length-1) current++;
    else if (allAnswered()) view = modal ? 'result' : 'analysis';
    else current = answers.indexOf(null);
    render(true);
  });
  app.addEventListener('click', event => {
    const control = event.target.closest('button');
    if (!control) return;
    const {action,step} = control.dataset;
    if (step !== undefined) {
      const index = Number(step);
      if (view !== 'quiz' || control.disabled || index === current) return;
      current = index;
    } else if (action === 'close' && modal) { modal.close(); return; }
    else if (action === 'previous') current = Math.max(0,current-1);
    else if (action === 'result' && allAnswered()) view = 'result';
    else if (action === 'edit') {
      current = 0;
      view = 'quiz';
    } else if (action === 'restart') {
      answers.fill(null);
      current = 0;
      view = 'quiz';
    } else return;
    render(true);
  });
  if (modal) {
    document.addEventListener('click', event => {
      const link = event.target.closest('a[data-sleep-quiz]');
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const invitation = link.closest('dialog');
      quizOpener = invitation ? document.querySelector('.sleeping-lumi') : link;
      invitation?.close();
      modal.showModal();
      render(true);
    });
    modal.addEventListener('close', () => quizOpener?.focus({preventScroll:true}));
  } else render();
})();
