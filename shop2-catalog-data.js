window.Shop2Catalog = (() => {
  const domains = {
    sommeil: { name: 'Sommeil et récupération', image: 'domain-sommeil-shop.jpg' },
    mental: { name: 'Mental et apprentissage', image: 'domain-new-mental-shop.jpg', world: 'mental', focus: ['Concentration','Choisis une seule tâche et essaie une session sans changer d’objectif.','pomodoro.html'] },
    routine: { name: 'Routine et motivation', image: 'domain-new-routine-shop.jpg', world: 'routine', focus: ['Petite routine','Transforme une intention en une action précise et coche-la quand elle est faite.','calendar.html'] },
    nutrition: { name: 'Santé et nutrition', image: 'domain-new-nutrition-shop.jpg', world: 'nutrition', focus: ['Liste de courses','Rassemble les ingrédients de tes prochains repas dans une liste que tu peux cocher.','outil.html?tool=courses'] },
    performance: { name: 'Corps et performance', image: 'domain-new-performance-shop.jpg', world: 'corps', focus: ['Préparer sa séance','Liste le matériel ou les quelques étapes dont tu as besoin pour te mettre en mouvement.','outil.html?tool=checklist'] }
  };
  const sommeil = [
    {
      id:'apprendre', title:'Apprendre', icon:'📖',
      items:[
        ['Média','Vidéos et audios','shop2-media.html','Des formats courts autour du coucher, des réveils et de la récupération.',0],
        ['5 min','Une idée ou un exercice court','shop2-5-min.html','Un format à glisser dans ta journée pour découvrir une idée, puis essayer un exercice à ton rythme.',1],
        ['Livre','Guides à parcourir à ton rythme','shop2-livre.html','Retrouve les fiches et les guides de lecture consacrés aux habitudes du soir et au sommeil.',2],
        ['Guide THE PROTOCOL','Les huit étapes du quiz','guide.html#parcours-sommeil','Le guide montre le chemin du quiz, de l’invitation de Lumi aux explications du résultat.','🧭'],
        ['Comprendre le sommeil','Des repères pour tes nuits','apprendre.html?domain=sommeil','Explore les contenus sur le rythme, le coucher et les réveils pour mieux comprendre tes nuits.','💡'],
        ['Quiz sommeil','Quatre questions pour faire le point','sommeil-quiz-score.html','Réponds aux quatre questions pour obtenir un score expliqué et des pistes à explorer.','🌙']
      ]
    },
    {
      id:'equiper', title:'S’équiper', icon:'🛏️',
      items:[
        ['Vêtements','Pyjamas et tenues du soir','shop2-vetements.html','La fiche présente la future sélection de vêtements confortables pour le soir.',3],
        ['Accessoires','Masques et essentiels de la chambre','shop2-accessoires.html','Découvre les accessoires de nuit et les petits objets qui peuvent trouver leur place près du lit.',4],
        ['Gadgets','Lampes, minuteurs et objets','shop2-gadgets.html','La fiche rassemble les idées d’objets pour éclairer la chambre ou accompagner la routine.',5],
        ['Préparer ta chambre','Lumière, bruit et confort','sommeil-outils.html','Fais le point sur ta chambre avec les outils et repères de l’univers Sommeil.','🛏️'],
        ['Essentiels Sommeil','La sélection de l’univers','shop-domaine.html?domain=sommeil','Ouvre la sélection Sommeil de la boutique par domaine pour retrouver les ressources de cet univers.','🧰'],
        ['Catalogue','Parcourir les fiches Sommeil','shop.html#sleep-recovery','Accède à la section Sommeil du catalogue général pour voir les fiches déjà disponibles.','🛍️']
      ]
    },
    {
      id:'booster', title:'Booster', icon:'🚀',
      items:[
        ['Compléments','Aperçu de la future gamme','shop2-complements.html','Cette fiche présente le type de produits prévus pour la collection Sommeil.',6],
        ['Recettes','Idées simples à préparer','shop2-recettes.html','Retrouve des idées de préparations simples à explorer pour ta routine du soir.',7],
        ['Aliments','Sélection à découvrir','shop2-aliments.html','La fiche présente les aliments envisagés pour la sélection Sommeil.',8],
        ['Sleep Saver','Une pause guidée','sleep-saver/index.html','Choisis une courte pratique guidée si tu as envie d’un moment calme pendant la nuit.','😴'],
        ['Suivre mon évolution','Le monde Sommeil dans la roue','roue-x.html#monde/sommeil/0','Retrouve tes mesures et tes bilans Sommeil dans la Roue de Vie.','🌈'],
        ['Mon tableau de bord','Quêtes, journal et minuteur','roue-x.html#tableau','Choisis une petite action à essayer et garde une trace de ce qui t’a aidé.','✅']
      ]
    }
  ];

  const editions = {
    mental: [
      [
        ['Média · Attention','Courtes vidéos et audios','Un aperçu des futurs formats audio et vidéo sur la concentration.','🎧'],
        ['5 min · Une seule tâche','Un exercice de concentration','Choisis une tâche et prépare un premier créneau de concentration.','⏳'],
        ['Livre · Apprendre autrement','Fiches de mémorisation','Une sélection de fiches de lecture sur le rappel actif et la révision.','📘']
      ],
      [
        ['Minuteur Focus','Un repère pour une session','Une fiche de sélection pour choisir un minuteur simple à lire.','⏱️'],
        ['Carnet de rappel','Cahier et fiches','Un support pour noter une idée et la rappeler avec tes mots.','🗒️'],
        ['Lampe de bureau','Éclairage du plan de travail','Une sélection à compléter autour des lampes orientables.','💡']
      ],
      [
        ['Défi Focus','Tester une seule tâche','Essaie une session courte avec un début, une fin et un objectif.','🎯'],
        ['Cartes de rappel','Revoir les notions choisies','Prépare des cartes avec une question d’un côté et ta réponse de l’autre.','🃏'],
        ['Atelier Apprentissage','Préparer une séance','Compose un plan court pour revoir une notion que tu veux retenir.','🧩']
      ]
    ],
    routine: [
      [
        ['Média · Habitudes','Vidéos et audios courts','Des formats courts sur les moments où une habitude commence.','🎧'],
        ['5 min · Le premier geste','Un essai pour aujourd’hui','Choisis un geste facile à refaire dans un moment déjà présent dans ta journée.','⏳'],
        ['Livre · Construire sa routine','Guides et fiches','Une sélection de lecture pour repérer les habitudes à garder et à ajuster.','📗']
      ],
      [
        ['Carnet de routines','Pages pour organiser la semaine','Une fiche de sélection pour suivre une habitude sur quelques jours.','📓'],
        ['Cartes Post-it','Rendre une intention visible','Un repère visuel à poser à l’endroit où tu veux commencer ton geste.','🗂️'],
        ['Organiseur hebdomadaire','Préparer des créneaux','Une sélection à compléter autour des agendas et tableaux de semaine.','🗓️']
      ],
      [
        ['Routine du matin','Démarrer avec une action','Prépare un premier geste pour le moment où tu commences ta journée.','🌤️'],
        ['Revue de semaine','Faire le point','Choisis ce que tu veux garder, simplifier ou déplacer.','📝'],
        ['Mission Starter','Trouver une version courte','Réduis une mission à une action qui tient en quelques minutes.','⭐']
      ]
    ],
    nutrition: [
      [
        ['Média · Les repas','Vidéos et audios courts','Des formats courts sur la préparation des repas et les courses.','🎧'],
        ['5 min · Préparer les courses','Un mémo à cocher','Note quelques ingrédients des repas que tu veux préparer.','⏳'],
        ['Livre · Cuisiner au quotidien','Guides et fiches','Une sélection de fiches pour organiser une liste de courses et rassembler tes recettes.','📗']
      ],
      [
        ['Boîtes de préparation','Ranger et emporter','Une fiche de sélection pour comparer formes et tailles de contenants.','🥡'],
        ['Gourde','À garder à portée de main','Une fiche de sélection autour des formats de gourdes.','🫗'],
        ['Ustensiles de cuisine','Mesurer et préparer','Une sélection à compléter pour préparer tes recettes habituelles.','🥄']
      ],
      [
        ['Recettes','Idées de repas','Un rayon pour retrouver et organiser les recettes à essayer.','🍲'],
        ['Aliments','Ingrédients du placard','Une fiche pour rassembler les ingrédients que tu utilises souvent.','🥕'],
        ['Compléments','Fiches produits à venir','Cet espace accueillera les références et leurs fiches produit.','📦']
      ]
    ],
    performance: [
      [
        ['Média · Mouvement','Vidéos et audios courts','Des formats courts pour préparer et observer tes séances.','🎧'],
        ['5 min · Prépare ton mouvement','Un essai court','Choisis un mouvement que tu connais ou prépare le matériel de ta prochaine séance.','⏳'],
        ['Livre · Mes séances','Guides et fiches','Des fiches pour noter la durée et ce que tu as remarqué pendant une séance.','📕']
      ],
      [
        ['Vêtements de mouvement','Tenues et confort','Une fiche de sélection pour retrouver les tenues dans lesquelles tu aimes bouger.','👕'],
        ['Tapis d’exercice','Préparer un espace','Une sélection à compléter autour des tapis de mouvement.','🧘'],
        ['Accessoires de séance','Rangement et petit matériel','Une fiche pour préparer les accessoires dont tu te sers.','🎒']
      ],
      [
        ['Carte Mouvement','Préparer une petite mission','Place un créneau pour une activité que tu aimerais essayer.','⚡'],
        ['Carnet d’entraînement','Suivre les séances','Retrouve tes observations au fil de tes séances.','📓'],
        ['Récupération','Repérer les temps calmes','Prépare un moment de récupération dans ton planning.','🌙']
      ]
    ]
  };

  function forDomain(id) {
    const domain = domains[id];
    if (id === 'sommeil') return sommeil;
    const query = '?domain=' + id;
    const world = 'roue-x.html#monde/' + domain.world + '/';
    const [focus, how, target] = domain.focus;
    const focusLink = target === 'calendar.html' ? target : target + (target.includes('?') ? '&domain=' + id : query);
    const tools = [
      [
        ['Découvrir l’univers',domain.name,id+'.html','Rencontre Lumi et retrouve les activités et les ressources de cet univers.','✨'],
        ['Leçons','Les repères pour commencer','apprendre.html'+query,'Parcours les contenus adaptés à cet univers.','📖'],
        ['Mon bilan','Le score de cet univers',world+'0','Ouvre les questions qui permettent de faire le point.','🌈']
      ],
      [
        ['Boîte à outils','Sélection de cet univers','toolbox.html'+query,'Choisis un support à essayer dans cet univers.','🧰'],
        [focus,'Un outil concret pour avancer',focusLink,how,'⏱️'],
        ['Mes outils dans la roue','Étapes et outils débloqués',world+'1','Consulte tes outils et la prochaine étape de maîtrise.','🧷']
      ],
      [
        ['Mission du jour','Une petite action à valider','calendar.html','Valide une mission une fois accomplie.','📅'],
        ['Mon tableau de bord','Quêtes et expérience de Lumi','roue-x.html#tableau','Retrouve tes quêtes et l’expérience de la semaine.','🎯'],
        ['Créer une règle','Choisir quand passer à l’action','roue-x.html#regle/'+domain.world,'Associe un moment précis à une action.','🧩']
      ]
    ];
    return sommeil.map((track,index)=>({...track,items:[
      ...editions[id][index].map(([title,label,detail,art],i)=>[
        title,label,'shop2-univers.html'+query+'&fiche='+track.id+'-'+(i+1),detail,art
      ]),
      ...tools[index]
    ]}));
  }

  return { domains, forDomain };
})();
