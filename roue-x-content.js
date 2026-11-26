window.WheelContent = (() => {
  const days = '0–1 jour|2–3 jours|4–5 jours|6 jours|7 jours';
  const worlds = [
    ['corps','💪','Corps & Performance','Force','#ff5c6c','performance.html',[
      ['Combien de minutes d’endurance par semaine ?', 'Aucune|Moins de 60|60 à 149|150 à 299|300 ou plus'],
      ['Combien de séances de renforcement par semaine ?', 'Aucune|1|2|3|4 ou plus',[0,2,3,4,4]],
      ['Combien de jours es-tu resté actif ?',days],['Interromps-tu les longues périodes assises ?', 'Rarement|Parfois|Toutes les 2 h|Toutes les heures|Très souvent']
    ],'Mon corps, mon profil|Mon métabolisme|Mon évolution physique|Mon activité quotidienne|Mon cardio|Ma force|Ma mobilité|Ma récupération sportive|Mon programme|Mon bilan'],
    ['nutrition','🥗','Nutrition & Énergie','Vitalité','#2ecc8a','nutrition.html',[
      ['Combien de jours as-tu mangé des fruits et légumes variés ?',days],['Tes repas contiennent-ils une source de protéines ?', 'Rarement|Parfois|Environ un sur deux|La plupart|Presque tous'],
      ['Comment estimes-tu ton hydratation ?', 'Je bois peu|Plutôt insuffisante|Moyenne|Plutôt bonne|Régulière toute la journée'],['Combien de jours tes repas étaient-ils assez variés pour toi ?',days]
    ],'Mon assiette|Fruits & légumes|Mes protéines|Glucides, lipides & fibres|Mon journal photo|Mon hydratation|Ma diversité alimentaire|Faim, satiété & énergie|Calories & plan alimentaire|Mon bilan Nutrition'],
    ['sommeil','🌙','Sommeil & Récupération','Régénération','#4d8feb','ocean-knowledge.html',[
      ['Combien d’heures dors-tu généralement ?', 'Moins de 5 h|5 à 6 h|6 à 7 h|7 à 9 h|Plus de 9 h',[0,1,2,4,2]],
      ['Tes horaires sont-ils réguliers ?', 'Très irréguliers|Assez irréguliers|Moyennement|Plutôt réguliers|Très réguliers'],
      ['Combien de nuits ont été perturbées par des réveils ?', 'Presque toutes|4 à 5 nuits|2 à 3 nuits|1 nuit|Jamais'],
      ['Combien de matins t’es-tu senti reposé ?', '0 ou 1|2|3 ou 4|5 ou 6|7']
    ],'Mon horloge|Ma durée de sommeil|Mon endormissement|Mes réveils & ma qualité|Mon rythme biologique|Ma chambre idéale|Mes perturbateurs|Mes siestes|Mon Sleep Saver & rituel|Mon Sleep Lab'],
    ['mental','🧠','Mental & Apprentissage','Sagesse','#7c59d1','mental.html',[
      ['Comment décris-tu ton humeur récente ?', 'Très difficile|Plutôt basse|Variable|Plutôt bonne|Très bonne'],
      ['Comment évalues-tu ton stress ressenti ?', 'Très élevé|Élevé|Moyen|Faible|Très faible'],
      ['À quelle fréquence prends-tu un moment pour te recentrer ?', 'Jamais|Une fois|2 ou 3 fois|4 à 6 fois|Chaque jour'],
      ['Combien de jours as-tu pratiqué une activité d’apprentissage choisie ?',days]
    ],'Mon humeur|Mon stress perçu|Mes déclencheurs|Mon Brain Dump|Ma respiration|Ma méditation|Mon Focus|Apprendre 5 minutes|Ma mémoire|Mon bilan mental'],
    ['routine','⏱️','Routine & Habitudes','Constance','#ffda43','routine.html',[
      ['Combien de jours as-tu fixé tes priorités ?',days],['Combien de jours as-tu fait une petite action importante pour toi ?',days],
      ['À quelle fréquence revois-tu tes progrès ?', 'Jamais|Rarement|Une fois par mois|Une fois par semaine|Plusieurs fois par semaine'],
      ['Combien de jours as-tu pratiqué un rituel choisi ?',days]
    ],'Où passe mon temps ?|Mes distractions|Mes 3 priorités|Mes 3 quêtes|Mon planning & Pomodoro|Ma micro-habitude|Ma routine & mon plan B|Mon Habit Tracker|Ma revue hebdomadaire|Mon système personnel']
  ].map(([id,icon,name,power,color,url,questions,tools]) => ({id,icon,name,power,color,url,questions,tools:tools.split('|')}));
  const cosmetics = [
    ['gold','👑','Couronne dorée','crown',0,1],['rose','🌸','Couronne rose','crown',30,1],
    ['mint','🌿','Couronne menthe','crown',30,1],['ocean','🌊','Couronne océan','crown',40,2],
    ['rainbow','🌈','Couronne arc-en-ciel','crown',80,3],['night','🌙','Couronne nuit','crown',120,5],
    ['diamond','💎','Couronne diamant','crown',150,6],['glasses','👓','Lunettes rondes','accessory',40,1],
    ['bow','🎀','Nœud papillon','accessory',40,1],['sport','🏃','Bandeau sport','accessory',50,2],
    ['headset','🎧','Casque audio','accessory',60,3],['scarf','🧣','Écharpe','accessory',60,4],
    ['sun','☀️','Halo soleil','halo',50,1],['leaves','🍃','Halo menthe','halo',50,2],
    ['stars','🌌','Nuit étoilée','halo',90,5],['aurora','✨','Aurore','halo',120,7]
  ].map(([id,icon,name,group,cost,level])=>({id,icon,name,group,cost,level}));
  const toolPrompts = {
    corps: ['Quel mouvement te fait du bien ?', 'Quel effort te paraît facile à répéter ?', 'Quel changement dans ton activité aimerais-tu noter ?'],
    nutrition: ['Quels aliments composent ton assiette ?', 'Quels fruits ou légumes as-tu mangés ?', 'Quelles sources de protéines as-tu choisies ?'],
    sommeil: ['Quelle heure de lever souhaites-tu observer ?', 'À quelles heures t’es-tu couché et levé ?', 'Comment s’est passé ton endormissement ?'],
    mental: ['Comment décrirais-tu ton humeur en quelques mots ?', 'Quand as-tu remarqué ton stress aujourd’hui ?', 'Qu’est-ce qui se passait juste avant ?'],
    routine: ['À quoi as-tu consacré ton temps aujourd’hui ?', 'Quelle distraction as-tu remarquée ?', 'Quelles sont tes trois priorités ?']
  };
  const toolNames = {
    en: {
      corps:'My body and profile|My metabolism|My physical progress|Daily activity|Cardio|Strength|Mobility|Sports recovery|My training plan|My review',
      nutrition:'My plate|Fruit and vegetables|Protein|Carbs, fats and fibre|Photo journal|Hydration|Food variety|Hunger, fullness and energy|Calories and meal plan|Nutrition review',
      sommeil:'My clock|Sleep duration|Falling asleep|Awakenings and sleep quality|Body clock|My ideal bedroom|Sleep disruptors|Naps|Sleep Saver and ritual|Sleep Lab',
      mental:'My mood|Perceived stress|Triggers|Brain Dump|Breathing|Meditation|Focus|Learn for 5 minutes|Memory|Mind review',
      routine:'Where does my time go?|Distractions|My 3 priorities|My 3 quests|Schedule and Pomodoro|Micro-habit|Routine and plan B|Habit Tracker|Weekly review|My personal system'
    },
    hu: {
      corps:'Testem és profilom|Anyagcserém|Fizikai fejlődésem|Napi aktivitás|Kardió|Erő|Mobilitás|Regeneráció|Edzéstervem|Összegzésem',
      nutrition:'A tányérom|Gyümölcs és zöldség|Fehérjék|Szénhidrátok, zsírok és rostok|Fotónapló|Folyadékbevitel|Étrendi változatosság|Éhség, jóllakottság és energia|Kalóriák és étrend|Táplálkozási összegzés',
      sommeil:'Az órám|Alvásidő|Elalvás|Ébredések és alvásminőség|Belső óra|Ideális hálószobám|Alvást zavaró tényezők|Szunyókálás|Sleep Saver és esti rituálé|Sleep Lab',
      mental:'Hangulatom|Érzékelt stressz|Kiváltó okok|Gondolatnapló|Légzés|Meditáció|Összpontosítás|5 perc tanulás|Memória|Mentális összegzés',
      routine:'Mire megy el az időm?|Figyelemelterelés|A három prioritásom|A három küldetésem|Időbeosztás és Pomodoro|Apró szokás|Rutin és B terv|Szokáskövető|Heti áttekintés|Saját rendszerem'
    }
  };
  const promptTranslations = {
    en: {
      corps:['What movement feels good to you?','What effort feels easy to repeat?','What change in your activity would you like to note?'],
      nutrition:['What foods are on your plate?','What fruits or vegetables did you have?','What sources of protein did you choose?'],
      sommeil:['What wake-up time would you like to observe?','What time did you go to bed and wake up?','What was falling asleep like?'],
      mental:['How would you describe your mood in a few words?','When did you notice stress today?','What was happening just before?'],
      routine:['How did you spend your time today?','What distraction did you notice?','What are your three priorities?']
    },
    hu: {
      corps:['Milyen mozgás esik jól?','Milyen erőfeszítést ismételnél meg könnyen?','Milyen változást jegyeznél fel az aktivitásodban?'],
      nutrition:['Milyen ételek vannak a tányérodon?','Milyen gyümölcsöt vagy zöldséget ettél?','Milyen fehérjeforrást választottál?'],
      sommeil:['Milyen ébredési időt figyelnél meg?','Mikor feküdtél le és mikor keltél?','Hogyan ment az elalvás?'],
      mental:['Hogyan írnád le a hangulatodat néhány szóban?','Mikor éreztél ma stresszt?','Mi történt közvetlenül előtte?'],
      routine:['Mivel töltötted ma az idődet?','Mi terelte el a figyelmed?','Mi a három prioritásod?']
    }
  };
  const lumiSvg = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 74\" width=\"70\" height=\"80\" role=\"img\" aria-label=\"Lumi\"><defs><radialGradient id=\"mbl1\" cx=\".36\" cy=\".3\" r=\".8\"><stop offset=\"0\" stop-color=\"#fff2f9\"/><stop offset=\".35\" stop-color=\"#ffb8dc\"/><stop offset=\".75\" stop-color=\"#ff7ebd\"/><stop offset=\"1\" stop-color=\"#f2569f\"/></radialGradient><linearGradient id=\"mgl1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffe680\"/><stop offset=\"1\" stop-color=\"#ffb100\"/></linearGradient></defs><ellipse cx=\"32\" cy=\"70.5\" rx=\"16\" ry=\"2.6\" fill=\"rgba(28,22,64,.18)\"/><g class=\"marm l\"><path d=\"M12 46q-6 2-7 8\" stroke=\"#1c1640\" stroke-width=\"8\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M12 46q-6 2-7 8\" stroke=\"#ff8cc6\" stroke-width=\"4.4\" stroke-linecap=\"round\" fill=\"none\"/></g><g class=\"marm r\"><path d=\"M52 46q6-2 8-8\" stroke=\"#1c1640\" stroke-width=\"8\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M52 46q6-2 8-8\" stroke=\"#f56aae\" stroke-width=\"4.4\" stroke-linecap=\"round\" fill=\"none\"/></g><path d=\"M32 21c13.6 0 23 9.4 23 23 0 13-9.6 22-23 22S9 57 9 44c0-13.6 9.4-23 23-23z\" fill=\"url(#mbl1)\" stroke=\"#1c1640\" stroke-width=\"2.4\"/><ellipse cx=\"21\" cy=\"30\" rx=\"6\" ry=\"3.2\" fill=\"#fff\" opacity=\".6\" transform=\"rotate(-30 21 30)\"/><g class=\"mcrown\"><path d=\"M20 23L17.5 9.5L25.5 15L32 5.5L38.5 15L46.5 9.5L44 23Z\" fill=\"url(#mgl1)\" stroke=\"#1c1640\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M20.5 19.5h23\" stroke=\"#1c1640\" stroke-width=\"1.4\" opacity=\".5\"/><circle cx=\"32\" cy=\"5.5\" r=\"2.4\" fill=\"#ff4f93\" stroke=\"#1c1640\" stroke-width=\"1.4\"/><circle cx=\"17.5\" cy=\"9.5\" r=\"2\" fill=\"#49a6e0\" stroke=\"#1c1640\" stroke-width=\"1.4\"/><circle cx=\"46.5\" cy=\"9.5\" r=\"2\" fill=\"#5fd27a\" stroke=\"#1c1640\" stroke-width=\"1.4\"/><path class=\"mtw\" d=\"M51 4l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z\" fill=\"#ffd23d\" stroke=\"#1c1640\" stroke-width=\".8\"/></g><g class=\"eyes\"><ellipse cx=\"25\" cy=\"43\" rx=\"5\" ry=\"6.2\" fill=\"#fff\" stroke=\"#1c1640\" stroke-width=\"1.8\"/><ellipse cx=\"39\" cy=\"43\" rx=\"5\" ry=\"6.2\" fill=\"#fff\" stroke=\"#1c1640\" stroke-width=\"1.8\"/><circle cx=\"25.8\" cy=\"44.4\" r=\"3.2\" fill=\"#1c1640\"/><circle cx=\"39.8\" cy=\"44.4\" r=\"3.2\" fill=\"#1c1640\"/><circle cx=\"24.6\" cy=\"42.8\" r=\"1.3\" fill=\"#fff\"/><circle cx=\"38.6\" cy=\"42.8\" r=\"1.3\" fill=\"#fff\"/></g><ellipse cx=\"18\" cy=\"51\" rx=\"3.8\" ry=\"2.3\" fill=\"#ff3d84\" opacity=\".5\"/><ellipse cx=\"46\" cy=\"51\" rx=\"3.8\" ry=\"2.3\" fill=\"#ff3d84\" opacity=\".5\"/><path d=\"M27 51.5q5 6 10 0z\" fill=\"#3b1446\" stroke=\"#1c1640\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M29.5 54.3q2.5 1.5 5 0q-2.5-1.3-5 0z\" fill=\"#ff7aa5\"/></svg>";
  return {worlds, cosmetics, toolPrompts, toolNames, promptTranslations, lumiSvg};
})();
