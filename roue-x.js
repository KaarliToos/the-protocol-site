(() => {
  'use strict';
  const {worlds, cosmetics, toolPrompts, toolNames, promptTranslations, lumiSvg} = WheelContent;
  const game = WheelGame;
  const demo = new URLSearchParams(location.search).has('demo');
  let state = demo?game.create():game.load();
  let quiz = null;
  let preview = '';
  let storageAvailable = true;
  const app = document.getElementById('wheel-app');
  const topbar = document.getElementById('wheel-controls');
  const dock = document.querySelector('.wheel-dock');
  const toast = document.getElementById('wheel-toast');
  const sheet = document.getElementById('wheel-sheet');
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  let toastTimer;
  let routineTimer;
  let routineEnd = 0;
  let audio;
  const toastQueue = [];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  const language = () => ['en','hu'].includes(state.profile.language) ? state.profile.language : 'fr';
  const L = (fr,en,hu) => ({en,hu}[language()] || fr);
  const worldName = world => {
    const names = {
      corps: ['Body & Performance','Test és teljesítmény'], nutrition: ['Nutrition & Energy','Táplálkozás és energia'],
      sommeil: ['Sleep & Recovery','Alvás és regeneráció'], mental: ['Mind & Learning','Elme és tanulás'],
      routine: ['Routine & Habits','Rutin és szokások']
    };
    return L(world.name,...names[world.id]);
  };
  const today = () => game.localDay();
  const timestamp = () => new Date().toISOString();
  const latest = world => state.history[world.id]?.at(-1);
  const mastery = world => state.mastery[world.id] || 1;
  const toolName = (world,index) => {
    if (state.profile.age==='under18'||state.profile.bodyMode==='no-weight') {
      if (world.id==='corps'&&index===0) return L('Mes repères de mouvement','My movement basics','Mozgás alapok');
      if (world.id==='corps'&&index===1) return L('Mon confort en mouvement','How movement feels','Mozgásérzet');
      if (world.id==='corps'&&index===2) return L('Mes progrès en mouvement','My movement progress','Mozgásfejlődésem');
      if (world.id==='nutrition'&&index===8) return L('Mes repères aux repas','My mealtime routines','Étkezési szokásaim');
    }
    return toolNames[language()]?.[world.id].split('|')[index] ?? world.tools[index];
  };
  const toolPrompt = (world,index) => promptTranslations[language()]?.[world.id][index] ?? toolPrompts[world.id][index];
  const route = () => location.hash.slice(1).split('/');
  const showsAdventure = (view, id) => view==='profil'&&(id==='aventure'||id==='apercu'||(!id&&!adventure.seen()));
  const worldURL = (world, tab = 0) => '#monde/'+world.id+'/'+tab;
  const tabLabels = () => [L('Score','Score','Pontszám'),L('Outils','Tools','Eszközök'),L('Historique','History','Előzmények'),L('Règles','Rules','Szabályok')];
  const insufficient = () => L('Données insuffisantes','Not enough answers','Nincs elég válasz');
  const track = () => game.progress(state);
  const hasProfileDetails = () => Boolean((state.profile.ageYears || state.profile.age && state.profile.age !== 'private') &&
    ['female','male','other'].includes(state.profile.sex));
  const profileLabel = () => hasProfileDetails()
    ? L('Modifier mon profil','Edit my profile','Profilom szerkesztése')
    : L('Créer mon profil','Create my profile','Profil létrehozása');
  const options = (values,current) => values.map(([value,label])=>'<option value="'+esc(value)+'"'+(String(current)===value?' selected':'')+'>'+esc(label)+'</option>').join('');
  const button = (action,label,style='',value) => '<button type="button" class="'+style+'" data-action="'+action+'"'+(value===undefined?'':' data-value="'+esc(value)+'"')+'>'+label+'</button>';
  const link = (href,label,style='tile') => '<a class="'+style+'" href="'+href+'">'+label+'</a>';
  const card = content => '<section class="card">'+content+'</section>';
  const section = label => '<h2 class="section-label">'+label+'</h2>';
  const pill = (href,label) => link(href,label,'pill');

  function announce(message) {
    if (!message) return;
    toastQueue.push(message);
    if (toastTimer) return;
    function nextToast() {
      const message = toastQueue.shift();
      toast.hidden = !message;
      toast.textContent = message || '';
      toastTimer = message ? setTimeout(nextToast,2500) : null;
    }
    nextToast();
  }

  const badges = [
    ['quiz','Premier quiz','First quiz','Első kvíz',()=>Object.keys(state.ledger).some(id=>id.startsWith('first-quiz:'))],
    ['worlds','5 mondes explorés','5 worlds explored','5 felfedezett világ',()=>Object.keys(state.visits).length>=5],
    ['checkins','7 check-ins','7 check-ins','7 bejelentkezés',()=>Object.keys(state.journal).length>=7],
    ['review','Première revue','First review','Első áttekintés',()=>Boolean(state.review)],
    ['day','Première journée 3/3','First 3/3 day','Első 3/3 nap',()=>Object.values(state.quests).some(day=>day.every(Boolean))],
    ['routine','Première routine','First routine','Első rutin',()=>Boolean(state.usage['routine:0'])],
    ['lesson','Première leçon','First lesson','Első lecke',()=>Object.keys(state.lessons).length>=1],
    ['lessons','5 leçons','5 lessons','5 lecke',()=>Object.keys(state.lessons).length>=5],
    ['profile','Profil complété','Completed profile','Kész profil',()=>hasProfileDetails()||Boolean(state.profile.name.trim()&&state.profile.age&&state.profile.age!=='private')],
    ['object','Premier objet Lumi','First Lumi item','Első Lumi-tárgy',()=>Object.keys(state.transactions).length>0],
    ['level5','Niveau 5','Level 5','5. szint',()=>track().level>=5],
    ['level10','Niveau 10','Level 10','10. szint',()=>track().level>=10]
  ];
  function save(previousLevel=track().level) {
    for (const [id,fr,en,hu,earned] of badges) {
      if (!state.badges[id]&&earned()) {
        state.badges[id]=timestamp();
        announce('🏅 '+L('Nouveau badge','New badge','Új jelvény')+' · '+L(fr,en,hu));
      }
    }
    try { if (!demo) { game.syncCalendar(state); game.persist(state); } storageAvailable=true; }
    catch { storageAvailable=false; announce(L('Sauvegarde indisponible','Saving unavailable','A mentés nem elérhető')); }
    if (track().level>previousLevel&& !sheet.open) openSheet('level-up');
  }
  function repeat(id,amount) {
    if (!demo) game.syncCalendar(state);
    if (game.award(state,id,amount,true)===0) announce(L('L’XP reprend demain.','XP resumes tomorrow.','Holnap újra szerezhetsz XP-t.'));
  }

  function lumi(item) {
    const equipped = {...state.equipped, ...(item?{[item.group]:item.id}:{})};
    const accessory=cosmetics.find(entry=>entry.id===equipped.accessory);
    const crowns = {
      rose:['#ffd4e8','#ff4fa0'], mint:['#d8ffe8','#49c990'], ocean:['#c9f6ff','#3a80e7'],
      rainbow:['#ff5c9a','#ffda43','#54d6b9','#7187ff'], night:['#7970b5','#24194d'], diamond:['#fff','#8ed8fe','#f1d6ff']
    };
    const colors=crowns[equipped.crown];
    const face=colors?lumiSvg.replace(/<linearGradient id="mgl1"[^>]*>.*?<\/linearGradient>/,
      '<linearGradient id="mgl1" x2="0" y2="1">'+colors.map((color,index)=>'<stop offset="'+index/(colors.length-1)+'" stop-color="'+color+'"/>').join('')+'</linearGradient>'):lumiSvg;
    return '<span class="wheel-lumi" data-halo="'+esc(equipped.halo||'')+'">'+face+(accessory?'<span class="lumi-wear" data-item="'+accessory.id+'" aria-hidden="true">'+accessory.icon+'</span>':'')+'</span>';
  }
  function heading(title, subtitle='',item) {
    return '<header class="wheel-heading"><div><h1 tabindex="-1">'+title+'</h1>'+(subtitle?'<p class="muted">'+subtitle+'</p>':'')+'</div>'+lumi(item)+'</header>';
  }

  function wheel(previewOnly = false) {
    const polar = (angle,radius) => [160+Math.sin(angle)*radius,160-Math.cos(angle)*radius];
    const sectors=worlds.map((world,index)=>{
      const record=latest(world);
      const previousAnswer=state.flash[world.id];
      const provisional=!record&&previousAnswer!=null;
      const value=provisional?(world.questions[0][2]?.[previousAnswer]??previousAnswer)*25:record?.score;
      const from = (index*72+2)*Math.PI/180;
      const to = ((index+1)*72-2)*Math.PI/180;
      const middle=(from+to)/2;
      const sector = radius => 'M'+polar(from,26)+'L'+polar(from,radius)+'A'+radius+','+radius+' 0 0 1 '+polar(to,radius)+'L'+polar(to,26)+'A26,26 0 0 0 '+polar(from,26)+'Z';
      const [labelX,labelY]=polar(middle,84);
      const [iconX,iconY]=polar(middle,139);
      const description=worldName(world)+', '+(provisional&&value!=null?L('Esquisse','Draft','Vázlat'):value!=null?value+' / 100':L('À découvrir','To explore','Felfedezésre vár'));
      const suffix=record?.count===3?'*':'';
      const drawing='<path d="'+sector(118)+'" fill="'+world.color+'" fill-opacity=".23" stroke="currentColor" stroke-width="2" '+(provisional||value==null?'stroke-dasharray="4 4"':'')+'/>'+
        (value!=null?'<path d="'+sector(26+92*Math.max(.12,value/100))+'" fill="'+world.color+'" opacity="'+(provisional?.45:1)+'"/>':'')+
        '<text x="'+labelX+'" y="'+(labelY+5)+'" text-anchor="middle">'+(value==null?'?':provisional?'~':value+suffix)+'</text>'+
        '<circle cx="'+iconX+'" cy="'+iconY+'" r="17" fill="transparent"/><text class="wheel-icon" x="'+iconX+'" y="'+(iconY+6)+'" text-anchor="middle">'+world.icon+'</text>';
      return previewOnly?'<g>'+drawing+'</g>':'<a href="'+worldURL(world)+'" aria-label="'+esc(description)+'">'+drawing+'</a>';
    }).join('');
    return '<svg class="wheel-graphic" viewBox="0 0 320 320" role="group" aria-label="'+L('Roue de vie','Wheel of life','Életkerék')+'">'+sectors+'<circle cx="160" cy="160" r="25" fill="var(--card)" stroke="currentColor" stroke-width="2"/><text x="160" y="166" text-anchor="middle">👑</text></svg>';
  }

  function wheelHome() {
    const measured=worlds.filter(world=>latest(world)?.score!=null).length;
    const guide=[
      ['🎮 '+L('Les règles du jeu','Game rules','Játékszabályok'),L('Trois quêtes par jour. Une quête terminée rapporte de l’XP. Le repos ne retire aucun point.','Three quests a day. Completing one earns XP. Rest days never cost points.','Naponta három küldetés. A teljesítés XP-t ad. Pihenésért nem jár levonás.')],
      ['🕹️ '+L('Comment jouer','How to play','Hogyan játssz'),L('Observer → Comprendre → Choisir → Expérimenter → Ajuster','Observe → Understand → Choose → Try → Adjust','Figyelj → Értsd meg → Válassz → Próbáld ki → Igazítsd')],
      ['📈 '+L('Faire évoluer ta roue','Grow your wheel','Az életkerék alakítása'),L('Essaie une petite action, puis refais le quiz du monde pour observer ce qui change.','Try one small action, then retake the world quiz to see what changes.','Próbálj ki egy kis lépést, majd töltsd ki újra az adott világ kvízét.')]
    ];
    const tiles = worlds.map(world=>{
      const record=latest(world);
      const refresh=record && game.dayNumber(today())-game.dayNumber(record.day||game.localDay(new Date(record.date)))>=28;
      return link(worldURL(world),'<span class="tile-icon" style="--world:'+world.color+'">'+world.icon+'</span><span><strong>'+worldName(world)+(state.profile.priority===world.id?' ⭐':'')+'</strong><small>'+L('Maîtrise','Mastery','Tudásszint')+' '+mastery(world)+'/10 · '+toolName(world,Math.min(mastery(world)-1,9))+(refresh?' · 🔁 '+L('Quiz conseillé','Retake suggested','Új kvíz ajánlott'):'')+'</small><span class="mastery-track" aria-hidden="true">'+Array.from({length:10},(_,index)=>'<i '+(index<mastery(world)?'class="filled"':'')+'></i>').join('')+'</span></span><span class="score-chip" style="--world:'+world.color+'">'+(record?.score??'?')+'</span>','tile world-tile');
    }).join('');
    const priority=worlds.find(world=>world.id===state.profile.priority);
    const name=state.profile.name;
    return heading(L('Ma roue de vie','My wheel of life','Az életkerekem'),(name?esc(name)+' · ':'')+'Life is a game. You just need better rules.')+
      '<p class="lumi-note">'+L('Explore les cinq mondes et choisis une petite action qui te ressemble.','Explore five worlds and choose one small action that suits you.','Fedezd fel az öt világot, és válassz egy hozzád illő kis lépést.')+'</p>'+
      '<div class="wheel-start">'+wheel()+link(adventure.seen()?'#profil/personnage':'#profil',profileLabel()+' →','primary rainbow wheel-profile-cta')+'</div><p class="dashed">📊 '+L('Le score de 0 à 100 suit tes réponses. Il peut monter ou descendre. Ce repère ne constitue pas un diagnostic.','Scores from 0 to 100 follow your answers. They can rise or fall. This is not a diagnosis.','A 0–100 közötti pontszám a válaszaidtól függ, és változhat. Ez nem diagnózis.')+' '+measured+'/5</p>'+
      '<nav class="wheel-quick" aria-label="'+L('Ton prochain pas','Your next step','A következő lépésed')+'">'+
        (priority?link(worldURL(priority),'<span>'+priority.icon+'</span><strong>'+L('Mon monde prioritaire','My priority world','Az elsődleges világom')+'</strong><small>'+worldName(priority)+'</small>','tile mission-shortcut'):'')+
        link('#regles','<span>🧩</span><strong>'+L('Mes règles','My rules','A szabályaim')+'</strong><small>'+L('Écris une action à essayer','Write an action to try','Írj le egy kipróbálható lépést')+'</small>','tile rule-shortcut')+'</nav>'+
      section(L('Comment ça marche','How it works','Hogyan működik'))+link('#recompenses/regles','🎮 '+L('Toutes les règles avec Lumi','All the rules with Lumi','Minden szabály Lumival'),'game-guide-link')+guide.map(([title,copy])=>'<details class="card guide"><summary>'+title+'</summary><p>'+copy+'</p></details>').join('')+
      section(L('Les cinq mondes','The five worlds','Az öt világ'))+'<div class="world-list">'+tiles+'</div>'+
      link('#recompenses','🎁 '+L('Toutes les récompenses','All rewards','Összes jutalom'))+link('#profil/aventure',L('Revoir la présentation de Lumi','Review Lumi’s introduction','Lumi bemutatójának megtekintése'),'quiet profile-help');
  }

  const ruleURL = world => '#regle/'+world.id;
  const ruleSentence = ({moment,action}) => L('Quand ','When ','Amikor ')+moment+', '+action+'.';
  const rulePart = value => String(value||'').trim().replace(/[.!?]+$/u,'').trim().slice(0,120);
  const ruleExamples = {
    corps:[
      ['je ferme mon ordinateur','je me lève et je bouge deux minutes','je fais quelques pas'],
      ['I close my laptop','I stand up and move for two minutes','I take a few steps'],
      ['becsukom a laptopom','felállok és két percet mozgok','teszek pár lépést']
    ],
    nutrition:[
      ['je prépare mon déjeuner','je pose un verre d’eau à côté de mon assiette','je remplis ma gourde'],
      ['I make lunch','I put a glass of water next to my plate','I fill my water bottle'],
      ['elkészítem az ebédem','egy pohár vizet teszek a tányérom mellé','megtöltöm a kulacsom']
    ],
    sommeil:[
      ['j’ai fini de me brosser les dents','je laisse mon téléphone hors du lit','je le mets en silencieux'],
      ['I finish brushing my teeth','I leave my phone out of bed','I silence it'],
      ['befejezem a fogmosást','a telefonomat az ágyon kívül hagyom','lenémítom']
    ],
    mental:[
      ['je m’assois pour apprendre','je note une question à explorer','j’écris un seul mot-clé'],
      ['I sit down to learn','I note one question to explore','I write one keyword'],
      ['leülök tanulni','leírok egy kérdést','leírok egy kulcsszót']
    ],
    routine:[
      ['j’ai pris mon petit-déjeuner','je choisis une priorité pour aujourd’hui','je note la première idée'],
      ['I finish breakfast','I choose one priority for today','I write down my first idea'],
      ['befejezem a reggelit','kiválasztok egy mai prioritást','leírom az első ötletem']
    ]
  };
  const schoolExample = [
    ['je pose mon sac en rentrant','je note une tâche à faire','je note un seul mot'],
    ['I put my bag down at home','I write down one thing to do','I write one word'],
    ['otthon leteszem a táskám','leírok egy feladatot','leírok egyetlen szót']
  ];
  function ruleCard(world) {
    const rule=state.rules[world.id];
    const title=rule?L('Ma règle','My rule','A szabályom'):L('Créer ma règle','Create my rule','Létrehozom a szabályom');
    return '<section class="card rule-card" style="--world:'+world.color+'"><h2>'+title+'</h2>'+
      (rule?'<p class="rule-sentence">'+esc(ruleSentence(rule))+'</p>'+
        (rule.fallback?'<p class="muted"><b>Plan B</b> · '+esc(rule.fallback)+'</p>':'')+
        '<div class="row">'+link(ruleURL(world),L('Modifier','Edit','Szerkesztés'),'pill')+
        button('try-rule',L('Tester aujourd’hui','Try today','Kipróbálom ma'),'pill rule-today')+'</div>'
      :'<p>'+L('Partons d’un moment qui revient souvent. Lumi t’aide à y associer une petite action.','Start with a moment that happens regularly. Lumi will help you pair it with a small action.','Indulj egy gyakori helyzetből. Lumi segít egy kis lépést társítani hozzá.')+'</p>'+
        link(ruleURL(world),L('Composer ma règle →','Build my rule →','Megalkotom a szabályom →'),'pill rule-today'))+'</section>';
  }

  function ruleLibrary() {
    return pill('#roue','‹ '+L('Ma roue','My wheel','Életkerekem'))+
      heading(L('Mes règles','My rules','A szabályaim'),L('Un geste à tester dans chacun de tes mondes.','One action to try in each world.','Egy kipróbálható lépés minden világban.'))+
      '<div class="world-list">'+worlds.map(world=>link(ruleURL(world),'<span class="tile-icon" style="--world:'+world.color+'">'+world.icon+'</span><span><strong>'+worldName(world)+'</strong><small>'+
        (state.rules[world.id]?esc(ruleSentence(state.rules[world.id])):L('Créer une règle','Create a rule','Szabály létrehozása'))+'</small></span><span aria-hidden="true">›</span>','tile world-tile')).join('')+'</div>';
  }

  function ruleEditor(world) {
    const rule=state.rules[world.id]||{};
    const translations=state.profile.age==='under18'&&['mental','routine'].includes(world.id)?schoolExample:ruleExamples[world.id];
    const [moment,action,fallback]=L(...translations);
    const fields=[
      ['moment',L('Quand…','When…','Amikor…'),L('Choisis un moment que tu reconnais facilement.','Choose a moment you’ll easily recognize.','Válassz egy könnyen felismerhető pillanatot.'),moment,true],
      ['action',L('Alors…','Then…','Akkor…'),L('Écris ce que tu feras, en pensant au temps dont tu disposes.','Write what you’ll do with the time you have.','Írd le, mit teszel a rendelkezésedre álló időben.'),action,true],
      ['fallback',L('Plan B · facultatif','Plan B · optional','B terv · választható'),L('Prévois une version encore plus courte pour les jours chargés.','Make a shorter version for busy days.','Készíts rövidebb változatot a sűrű napokra.'),fallback,false]
    ];
    return pill(worldURL(world,3),'‹ '+L('Règles du monde','World rules','A világ szabályai'))+
      heading(L('Composer ma règle','Build my rule','Megalkotom a szabályom'),world.icon+' '+worldName(world))+
      '<p class="lumi-note">'+L('Si le moment se présente, essaie ton petit geste. Ajuste-le après l’avoir testé.','When the moment comes, try your small action. Adjust it after testing it.','Ha eljön a pillanat, próbáld ki a kis lépést. Utána alakítsd át, ha kell.')+'</p>'+
      '<form class="card rule-editor" style="--world:'+world.color+'" data-form="rule">'+
      fields.map(([name,label,hint,example,required])=>'<label>'+label+'<small id="hint-'+name+'">'+hint+'</small><input aria-describedby="hint-'+name+'" name="'+name+'" maxlength="120" '+(required?'required ':'')+
        'placeholder="'+esc(example)+'" value="'+esc(rule[name])+'"></label>').join('')+
      '<div class="rule-preview"><strong>'+L('Ta règle','Your rule','A szabályod')+'</strong><p data-rule-preview>'+esc(ruleSentence({moment:rule.moment||moment,action:rule.action||action}))+'</p></div>'+
      (!rule.action?'<button type="button" class="quiet" data-rule-example>'+L('Utiliser cet exemple','Use this example','A példa használata')+'</button>':'')+
      '<button class="primary rainbow">'+L('Enregistrer ma règle','Save my rule','Mentem a szabályom')+'</button></form>';
  }

  function updateRulePreview(form) {
    const text=name=>rulePart(form.elements[name].value)||form.elements[name].placeholder;
    form.querySelector('[data-rule-preview]').textContent=ruleSentence({moment:text('moment'),action:text('action')});
  }
  function renderWorld(world,tab) {
    const record=latest(world);
    let panel;
    if (tab===0) {
      panel='<section class="card score-card" style="--world:'+world.color+'"><div class="score">'+(record?.score??'—')+'</div><strong>'+
        (record?.score==null?insufficient():record.count===3?L('Score partiel','Partial score','Részpontszám'):L('Score provisoire','Provisional score','Ideiglenes pontszám'))+
        '</strong><p>'+L('Moyenne de tes réponses (0 à 4 points) × 25. Trois réponses minimum.','Average of your answers (0–4 points) × 25. At least three answers.','A válaszok (0–4 pont) átlaga × 25. Legalább három válasz.')+'</p></section>'+
        button('quiz',record?L('Refaire le mini-quiz','Retake the mini quiz','Kvíz újrakezdése'):L('Mini-quiz · 4 questions · 1 min','Mini quiz · 4 questions · 1 min','Mini kvíz · 4 kérdés · 1 perc'),'primary rainbow');
      if (record) panel+=card(world.questions.map((_,index)=>{
        const [question,labels,points]=getQuestion(world,index);
        const answer=record.answers[index];
        return '<div class="review-row"><strong>'+question+'</strong><small>'+(answer==null?L('Passée','Skipped','Kihagyva'):labels[answer]+' · '+(points?.[answer]??answer)+'/4')+'</small></div>';
      }).join(''));
    } else if (tab===1) {
      panel=link(ruleURL(world),'🧩 '+L('Composer une règle pour ce monde','Build a rule for this world','Szabály alkotása ehhez a világhoz'),'tile rule-shortcut')+card(world.tools.map((_,index)=>{
        const locked=index>=mastery(world);
        const done=index<mastery(world)-1||Boolean(state.usage[world.id+':'+index]);
        const available=!locked&&Boolean(toolPrompts[world.id][index]);
        const label=locked?L('Se débloque après l’étape ','Unlocks after step ','Feloldás a következő után: ')+index:available?L('Disponible dans l’app','Available in the app','Elérhető az appban'):L('En construction','In development','Fejlesztés alatt');
        const body='<span class="tool-index">'+(done?'✓':locked?'🔒':index+1)+'</span><span><strong>'+toolName(world,index)+'</strong><small>'+label+'</small></span>';
        return available?link('#outil/'+world.id+'/'+index+'/0',body,'tool-row'):'<div class="tool-row muted">'+body+'</div>';
      }).join(''));
    } else if (tab===2) {
      const history=state.history[world.id]||[];
      panel=card(history.map((record,index)=>{
        const prior=history[index-1]?.score;
        const change=record.score!=null&&prior!=null?record.score-prior:null;
        return '<div class="review-row"><span>'+new Date(record.date).toLocaleDateString(language())+' · '+record.count+'/4</span><strong>'+(record.score??insufficient())+(change==null?'':' <small>('+(change>0?'+':'')+change+')</small>')+'</strong></div>';
      }).reverse().join('')||L('Aucune mesure enregistrée.','No scores recorded.','Még nincs mérés.'));
    } else {
      panel=ruleCard(world)+card('<p>🎯 '+L('Le score suit tes réponses. Il peut monter ou descendre.','Your score follows your answers. It can rise or fall.','A pontszám a válaszoktól függ. Nőhet és csökkenhet.')+'</p><p>🏔️ '+L('La maîtrise monte avec les outils et ne redescend jamais.','Mastery rises with tools and never decreases.','A tudásszint az eszközökkel nő, és soha nem csökken.')+'</p><p>⭐ '+L('L’XP et les Coins récompensent la participation.','XP and Coins reward participation.','Az XP és a Coin a részvételt jutalmazza.')+'</p><p>😴 '+L('Repose-toi quand tu en as besoin.','Rest whenever you need to.','Pihenj, amikor szükséged van rá.')+'</p>');
    }
    return pill('#roue','‹ '+L('Ma roue','My wheel','Életkerekem'))+heading(world.icon+' '+worldName(world),L('Maîtrise','Mastery','Tudásszint')+' '+mastery(world)+'/10 · '+world.power)+
      '<nav class="world-tabs" aria-label="'+L('Rubriques du monde','World sections','A világ lapjai')+'">'+tabLabels().map((label,index)=>'<a href="'+worldURL(world,index)+'" '+(tab===index?'aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>'+panel;
  }

  function getQuestion(world,index) {
    const [question,labels,points]=world.questions[index];
    const translation=window.WheelQuestions?.[language()]?.[world.id]?.[index];
    return [translation?.[0]||question,(translation?.[1]||labels).split('|'),points];
  }

  function questionView(world,index) {
    const [question,labels]=getQuestion(world,index);
    const step=index+1;
    const count=world.questions.length;
    return heading(world.icon+' '+worldName(world),step+'/'+count)+
      '<progress value="'+step+'" max="'+count+'" aria-label="'+L('Progression','Progress','Haladás')+'"></progress>'+
      card('<h2 tabindex="-1">'+question+'</h2><div class="question-options">'+labels.map((label,value)=>button('answer',label,'choice',value)).join('')+'</div><p class="row">'+
        (index>0?button('back-question',L('Précédente','Previous','Előző'),'quiet'):'')+
        button('answer',L('Passer cette question','Skip this question','Kérdés kihagyása'),'quiet')+'</p>');
  }
  function choices(name,values,current) {
    return '<div class="form-choices">'+values.map(([value,label])=>'<label><input type="radio" name="'+name+'" value="'+esc(value)+'" '+(String(current)===value?'checked':'')+'><span>'+esc(label)+'</span></label>').join('')+'</div>';
  }
  function levelCard() {
    const {level,total,start,next}=track();
    return card('<div class="level-line"><strong>'+L('Niv.','Lv.','Szint')+' '+level+'</strong><b>'+total+' XP</b></div><progress value="'+(total-start)+'" max="'+(next-start)+'" aria-label="XP"></progress><p class="muted">'+(next-total)+' XP '+L('avant le niveau','to level','a következő szintig:')+' '+(level+1)+' · 🪙 '+game.coins(state)+'</p>');
  }
  function profileOverview() {
    return heading(L('Mon profil','My profile','A profilom'))+
      link('#profil/personnage',profileLabel()+' →','primary rainbow wheel-profile-cta')+
      link('#roue','🌈 '+L('Ma Roue de Vie','My Wheel of Life','Az életkerekem'),'tile profile-wheel-link')+
      link('#recompenses','🎁 '+L('Mes récompenses','My rewards','Jutalmaim')+' <small>'+Object.keys(state.badges).length+'/12 · 🪙 '+game.coins(state)+'</small>','tile gold-tile')+
      link('#recompenses/regles','👑 '+L('Les règles du jeu avec Lumi','Game rules with Lumi','Játékszabályok Lumival'),'tile')+
      link('#preferences','⚙️ '+L('Mes réglages','Settings','Beállításaim'),'tile')+
      link('#profil/aventure',L('Revoir la présentation de Lumi','Review Lumi’s introduction','Lumi bemutatójának megtekintése'),'quiet profile-help');
  }

  function profile() {
    const p=state.profile;
    const sexes=[
      ['',L('Choisir si tu veux','Select if you like','Válassz, ha szeretnél')],
      ['female',L('Féminin','Female','Nő')],['male',L('Masculin','Male','Férfi')],
      ['other',L('Autre','Other','Más')],['private',L('Je préfère ne pas répondre','Prefer not to answer','Nem szeretnék válaszolni')]
    ];
    return pill('#roue',L('‹ Ma roue','‹ My wheel','‹ A kerekem'))+
      heading(profileLabel(),L('Ces réponses sont facultatives et restent sur cet appareil.','These answers are optional and stay on this device.','A válaszok önkéntesek, és ezen az eszközön maradnak.'))+
      '<form class="card profile-details" data-form="profile">'+
      '<label for="profile-age">'+L('Ton âge','Your age','Életkorod')+'</label>'+
      '<input id="profile-age" name="ageYears" type="number" min="1" max="120" inputmode="numeric" value="'+esc(p.ageYears)+'">'+
      '<label for="profile-sex">'+L('Ton sexe','Your sex','Nemed')+'</label>'+
      '<select id="profile-sex" name="sex">'+options(sexes,p.sex)+'</select>'+
      '<button type="submit" class="primary rainbow">'+L('Enregistrer et revenir à ma roue','Save and return to my wheel','Mentés és vissza a kerékhez')+'</button></form>';
  }

  function ageBand(age) {
    if (age<18) return 'under18';
    if (age<25) return '18–24';
    if (age<35) return '25–34';
    if (age<45) return '35–44';
    if (age<55) return '45–54';
    return '55+';
  }

  function profilePreferences() {
    const p=state.profile;
    const toggle=(name,label)=>'<label class="switch-row">'+label+'<input type="checkbox" role="switch" name="'+name+'" '+(p[name]?'checked':'')+'></label>';
    return pill('#profil',L('‹ Mon profil','‹ My profile','‹ A profilom'))+heading(L('Préférences','Preferences','Beállítások'))+
      card('<strong>📱 '+(storageAvailable?L('Enregistré sur cet appareil','Saved on this device','Ezen az eszközön mentve'):L('Sauvegarde indisponible','Saving unavailable','A mentés nem elérhető'))+'</strong>')+
      link('#recompenses','🎁 '+L('Mes récompenses','My rewards','Jutalmaim')+'<small>'+Object.keys(state.badges).length+'/12 · 🪙 '+game.coins(state)+'</small>','tile gold-tile')+
      section(L('Mon niveau','My level','A szintem'))+levelCard()+link('#profil/personnage','🧭 '+L('Modifier mon âge et mon sexe','Edit my age and sex','Életkor és nem módosítása'))+
      section(L('Réglages','Settings','Beállítások'))+
      '<form class="card" data-form="settings"><fieldset><legend>'+L('Langue','Language','Nyelv')+'</legend>'+choices('language',[['fr','FR'],['en','EN'],['hu','HU']],language())+'</fieldset><fieldset><legend>'+L('Thème','Theme','Téma')+'</legend>'+choices('theme',[['light',L('Clair','Light','Világos')],['dark',L('Sombre','Dark','Sötét')],['auto','Auto']],p.theme)+'</fieldset></form>'+
      '<form class="card" data-form="settings"><fieldset><legend>'+L('Mon moment','My time of day','A napszakom')+'</legend>'+
      choices('moment',[['morning',L('Matin','Morning','Reggel')],['day',L('En journée','During the day','Napközben')],['evening',L('Soir','Evening','Este')]],p.moment)+'</fieldset></form>'+
      section(L('Confort','Comfort','Kényelem'))+'<form class="card" data-form="comfort">'+toggle('series',L('Afficher ma série de jours','Show my streak','Sorozat mutatása'))+toggle('sounds',L('Sons des routines et minuteurs','Routine and timer sounds','Rutin és időzítő hangjai'))+toggle('animations',L('Animations','Animations','Animációk'))+'</form>'+
      '<p class="row">'+button('export',L('Exporter mes données','Export my data','Adatok exportálása'),'quiet')+button('erase',L('Effacer mes données','Erase my data','Adatok törlése'),'quiet')+'</p>';
  }

  function rewardEarnings() {
    const {xp,dailyCap}=game.GAME;
    const rows=[
      ['📖',L('Réussir le mini-quiz d’une leçon','Pass a lesson quiz','Teljesíts egy leckekvízt'),xp.lesson,L('Une fois par univers','Once per world','Világonként egyszer'),'#roue'],
      ['🧰',L('Compléter un mini-outil','Complete a mini tool','Végezz el egy mini eszközt'),xp.tool,L('À la première observation enregistrée','On the first saved observation','Az első mentett megfigyeléskor'),'#roue'],
      ['✨',L('Jouer une expérience de Lumi','Try a Lumi experiment','Próbáld ki Lumi kísérletét'),xp.experience,L('Une récompense par semaine','One reward per week','Hetente egy jutalom'),'#tableau'],
      ['🎯',L('Terminer les trois quêtes du jour','Finish all three daily quests','Teljesítsd mindhárom napi küldetést'),xp.quests.reduce((sum,points)=>sum+points,0),xp.quests.join(' + ')+' XP','#tableau'],
      ['📝',L('Faire ta revue hebdomadaire','Write your weekly review','Írd meg a heti összegzésed'),xp.review,L('Un gain tous les sept jours','One award every seven days','Hét naponta egyszer'),'#tableau']
    ];
    return '<section class="earn-xp" aria-labelledby="earn-xp-title"><h2 id="earn-xp-title">'+L('Gagner de l’XP','Earn XP','XP szerzése')+'</h2>'+
      '<p>'+L('Les actions répétables partagent un plafond de '+dailyCap+' XP par jour. Les premiers essais et la revue hebdomadaire ont leur propre limite.','Repeatable actions share a cap of '+dailyCap+' XP per day. First completions and weekly reviews have their own limits.','Az ismételhető lépések napi kerete '+dailyCap+' XP. Az első teljesítések és a heti összegzések határa külön van.')+'</p>'+
      '<div class="earn-xp-list">'+rows.map(([icon,title,points,condition,href])=>
        '<a href="'+href+'"><span class="earn-xp-icon" aria-hidden="true">'+icon+'</span><span><strong>'+title+'</strong><small>'+condition+'</small></span><b>+'+points+' XP</b></a>'
      ).join('')+'</div></section>';
  }

  function rewards() {
    const {level}=track();
    const badgeCount=Object.keys(state.badges).length;
    const unlocks=[
      L('Roue, profil, quêtes, routines et journal','Wheel, profile, quests, routines and journal','Életkerék, profil, küldetések, rutinok és napló'),
      'Mouvement · IMC facultatif','Métabolisme · cartes Nutrition','Journal du sommeil · rappels','Suivi physique',
      'Programmes guidés','Défis multi-mondes','Programmes avancés','Collections Lumi','Expérience Lumi spéciale'
    ];
    return pill('#profil','‹ '+L('Retour','Back','Vissza'))+heading(L('Mes récompenses','My rewards','Jutalmaim'),L('Ton niveau, tes déblocages et tes badges.','Your level, unlocks and badges.','Szinted, feloldásaid és jelvényeid.'))+
      '<div class="rewards-dashboard">'+levelCard()+
      '<nav class="reward-shortcuts" aria-label="'+L('Récompenses et règles','Rewards and rules','Jutalmak és szabályok')+'">'+
        link('#lumi-shop','<span aria-hidden="true">👑</span> Lumi Shop','reward-shop-shortcut')+
        link('#recompenses/regles','<span aria-hidden="true">🎮</span> '+L('Règles du jeu','Game rules','Játékszabályok'),'reward-rules-link')+
        link('#tableau','<span aria-hidden="true">🎯</span> '+L('Mes quêtes','My quests','Küldetéseim'),'reward-quest-shortcut')+'</nav></div>'+
      rewardEarnings()+
      '<section class="reward-collection" aria-labelledby="badge-collection"><h2 id="badge-collection">'+L('Mes badges','My badges','Jelvényeim')+' <small>'+badgeCount+'/'+badges.length+'</small></h2>'+
      '<div class="badge-grid">'+badges.map(([id,fr,en,hu])=>button('badge',(state.badges[id]?'🏅 ':'🔒 ')+L(fr,en,hu),'badge',id)).join('')+'</div></section>'+
      '<details class="card reward-levels"><summary>'+L('La carte des niveaux','Level roadmap','Szinttérkép')+'</summary>'+Array.from({length:Math.max(10,level+1)},(_,index)=>{
        const objects=cosmetics.filter(item=>item.level===index+1);
        return '<div class="reward-row"><span class="level-number '+(level===index+1?'current':'')+'">'+(index+1)+'<small>'+game.threshold(index+1)+'</small></span><div><strong>'+(level>index?'✓ '+L('Atteint','Reached','Elérve'):'🔒 '+game.threshold(index+1)+' XP')+'</strong>'+
          (unlocks[index]?'<small>'+unlocks[index]+' · '+(index===0?L('Déjà ouvert','Available','Elérhető'):L('Bientôt','Coming soon','Hamarosan'))+'</small>':'')+
          (objects.length?'<small>Lumi Shop · '+objects.map(item=>item.icon+' '+item.name).join(', ')+'</small>':'')+'</div></div>';
      }).join('')+'</details>'+
      '<section id="reward-community" class="card reward-community" aria-labelledby="community-title">'+
        '<h2 id="community-title">'+L('Retrouve THE PROTOCOL','Find THE PROTOCOL','Találd meg a THE PROTOCOL-t')+'</h2>'+
        '<div class="community-links"></div>'+
        '<button type="button" class="quiet" aria-expanded="false" aria-controls="community-videos">'+L('Afficher les vidéos TikTok','Show TikTok videos','TikTok-videók megjelenítése')+'</button>'+
        '<div id="community-videos" class="community-player" hidden></div></section>';

  }

  function shop() {
    const item=cosmetics.find(item=>item.id===preview);
    return pill('#recompenses','‹ '+L('Récompenses','Rewards','Jutalmak'))+heading('Lumi Shop','🪙 '+game.coins(state)+' · '+L('Cosmétiques','Cosmetics','Kozmetikai tárgyak'),item)+
      (item?card('<h2>'+item.icon+' '+item.name+'</h2><p>'+L('Aperçu sur Lumi','Preview on Lumi','Előnézet Lumin')+'</p>'+
        (state.equipped[item.group]===item.id?L('Équipé','Equipped','Felszerelve'):state.inventory[item.id]?button('buy',L('Équiper','Equip','Felszerelés'),'primary',item.id):
        track().level<item.level?'🔒 '+L('Niveau','Level','Szint')+' '+item.level:game.coins(state)<item.cost?L('Coins insuffisants','Not enough Coins','Nincs elég Coin'):button('buy',L('Choisir pour','Choose for','Kiválasztás ennyiért:')+' '+item.cost+' 🪙','primary',item.id))):'')+
      '<div class="world-list">'+cosmetics.map(item=>button('preview',item.icon+' '+item.name+'<small>'+(state.inventory[item.id]?'✓':item.cost+' 🪙 · Niv. '+item.level)+'</small>','tile',item.id)).join('')+'</div>';
  }

  function missionQuests(world,practice) {
    const anchors={
      sommeil: L('Prépare un coin calme pour ce soir.','Prepare a quiet spot for tonight.','Készíts elő egy nyugodt sarkot estére.'),
      corps: L('Choisis un mouvement simple à essayer deux minutes.','Pick a simple movement to try for two minutes.','Válassz egy egyszerű mozdulatot két percre.'),
      nutrition: L('Pose un verre d’eau près de ton prochain repas.','Put a glass of water next to your next meal.','Tegyél egy pohár vizet a következő étkezésedhez.'),
      mental: L('Note une question que tu aimerais explorer.','Write a question you’d like to explore.','Írj le egy kérdést, amelyet felfedeznél.'),
      routine: L('Écris une priorité pour aujourd’hui.','Write one priority for today.','Írj le egy mai prioritást.')
    };
    return [
      [L('⚓ Ancre','⚓ Anchor','⚓ Alap'),anchors[world?.id]||anchors.routine],
      [L('🌱 Croissance','🌱 Growth','🌱 Fejlődés'),practice?.action?esc(ruleSentence(practice)):
        world?L('Découvre ','Discover ','Fedezd fel: ')+toolName(world,0):L('Essaie le premier outil de ton monde.','Try the first tool in your world.','Próbáld ki a világod első eszközét.')],
      [L('⚖️ Équilibre','⚖️ Balance','⚖️ Egyensúly'),L('Explore un autre monde pour comparer tes repères.','Explore another world to compare your starting points.','Fedezz fel egy másik világot, hogy összevesd a kiindulópontjaidat.')]
    ];
  }
  function experienceCard(practice) {
    const key=game.weekStart();
    const done=state.experiences[key];
    const task=done?.task||(practice?.action?ruleSentence(practice):L(
      'Prends deux minutes sans écran. Observe ce que tu remarques ensuite.',
      'Take two minutes away from a screen. Notice what you observe afterward.',
      'Tarts két perc képernyőmentes szünetet. Figyeld meg, mit veszel észre utána.'
    ));
    return '<details class="card lumi-experience"><summary>✨ '+L('L’expérience de Lumi','Lumi’s experiment','Lumi kísérlete')+' <small>'+
      (done?'✓ '+L('Jouée','Completed','Teljesítve'):'+'+game.GAME.xp.experience+' XP')+'</small></summary><p>'+esc(task)+'</p>'+
      (done?'<p><strong>'+L('Ton observation','Your observation','A megfigyelésed')+'</strong><br>'+esc(done.note)+'</p>':
        '<form data-form="experience"><label>'+L('Qu’as-tu remarqué après l’essai ?','What did you notice after trying it?','Mit vettél észre a próba után?')+
        '<textarea name="note" required maxlength="600"></textarea></label><button class="primary">'+L('Valider mon expérience','Complete my experiment','Kísérlet teljesítése')+'</button></form>')+'</details>';
  }
  function dashboard() {
    const date=today();
    const quests=state.quests[date]||[false,false,false];
    const days=game.streak(state);
    const practiceWorld=state.rulePractice?.day===date?state.rulePractice.world:state.profile.priority;
    const practice=state.rules[practiceWorld];
    const world=worlds.find(item=>item.id===practiceWorld);
    const name=state.profile.name;
    const routineLabels={
      morning:L('Réveil en douceur','Morning Reset','Nyugodt ébredés'),
      day:L('Démarrage focus','Focus start','Fókusz kezdés'),
      evening:L('Soirée calme','Calm evening','Nyugodt este')
    };
    return heading(L('Tableau','Dashboard','Áttekintés'),new Date().toLocaleDateString(language(),{day:'numeric',month:'long',year:'numeric'}))+
      '<p class="lumi-note">'+(name?L('Coucou, ','Hi, ','Szia, ')+esc(name)+' ! ':'')+L('Tes trois quêtes t’attendent.','Your three quests are ready.','Három küldetés vár rád.')+'</p>'+
      (world?'<div class="row">'+pill(worldURL(world,1),'🔓 '+toolName(world,0))+pill('#roue','🌈 '+L('Revoir ma roue','See my wheel','Megnézem a kereket'))+'</div>':'')+
      (state.profile.series?'<p class="lumi-note">🔥 '+days+' '+L('jours dans ta série','days in your streak','nap a sorozatodban')+'</p>':'')+
      '<section class="game-quests" aria-labelledby="game-quest-title"><header><h2 id="game-quest-title">'+L('Mes quêtes du jour','My daily quests','Napi küldetéseim')+'</h2>'+
      '<span>'+quests.filter(Boolean).length+'/3</span></header>'+
      missionQuests(world,practice).map(([title,copy],index)=>{
        const done=Boolean(quests[index]);
        const earned=state.ledger['quest:'+date+':'+index];
        const points=typeof earned==='number'?earned:earned?.amount??0;
        const xpLabel=done?'✓ '+L('Jouée','Completed','Teljesítve')+' · '+points+' XP':L('Jusqu’à','Up to','Legfeljebb')+' '+game.GAME.xp.quests[index]+' XP';
        return '<article class="game-quest" data-done="'+done+'"><div><h3>'+title+'</h3><p>'+copy+'</p>'+
          (index===1&&practice?.fallback?'<p><b>Plan B</b> · '+esc(practice.fallback)+'</p>':'')+
          '<small>'+xpLabel+'</small></div>'+button('quest',done?L('Annuler','Undo','Visszavonás'):L('Valider','Complete','Teljesítem'),'small',index)+'</article>';
      }).join('')+link('#recompenses/regles',L('Comment fonctionnent les quêtes ?','How do quests work?','Hogyan működnek a küldetések?'),'quiet')+'</section>'+
      experienceCard(practice)+'<div class="dashboard-wheel">'+wheel()+'</div>'+
      section(routineLabels[state.profile.moment]||L('Pause minuteur','Timed break','Időzített szünet'))+card('<div class="row"><output id="routine-clock" aria-label="'+L('Temps restant','Time remaining','Hátralévő idő')+'">'+routineTime()+'</output>'+
        button('timer',routineEnd?L('Arrêter','Stop','Leállítás'):L('Démarrer','Start','Indítás'),'small')+'</div>')+
      section(L('Journal du jour','Daily journal','Napi napló'))+'<form class="card" data-form="journal"><label>'+L('Qu’as-tu remarqué aujourd’hui ?','What did you notice today?','Mit vettél észre ma?')+
      '<textarea required name="note" maxlength="600">'+esc(state.journal[date]||'')+'</textarea></label><button class="primary">'+L('Enregistrer le check-in','Save check-in','Bejegyzés mentése')+'</button></form>'+
      section(L('Revue hebdomadaire','Weekly review','Heti áttekintés'))+'<form class="card" data-form="review"><label>'+L('Que veux-tu garder ou ajuster ?','What will you keep or adjust?','Mit tartanál meg vagy változtatnál?')+
      '<textarea required name="note" maxlength="600">'+esc(state.review?.note||'')+'</textarea></label><button class="primary">'+L('Enregistrer la revue','Save review','Áttekintés mentése')+'</button></form>';
  }
  function routineTime() {
    const seconds=routineEnd?Math.max(0,Math.ceil((routineEnd-Date.now())/1000)):Number(state.profile.time||5)*60;
    return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  }
  function stopTimer() {
    clearInterval(routineTimer);
    routineTimer=null;
    routineEnd=0;
  }
  function timerSound() {
    if (!state.profile.sounds||!audio||audio.state!=='running') return;
    const chime=audio.createOscillator();
    const volume=audio.createGain();
    const start=audio.currentTime;
    chime.frequency.value=660;
    volume.gain.setValueAtTime(.055,start);
    volume.gain.exponentialRampToValueAtTime(.001,start+.24);
    chime.connect(volume).connect(audio.destination);
    chime.start(start); chime.stop(start+.25);
  }
  function lessonQuiz(world) {
    if (Object.hasOwn(state.ledger,'lesson-quiz:'+world.id)) return '<p class="lesson-success">✓ '+L('Mini-quiz réussi','Quiz passed','Sikeres minikvíz')+'</p>';
    const observations={
      sommeil:[L('J’ai noté deux réveils cette nuit.','I wrote down two awakenings last night.','Két ébredést jegyeztem fel az éjjel.'),L('Mes nuits sont toutes fichues.','All my nights are hopeless.','Minden éjszakám reménytelen.')],
      mental:[L('J’ai travaillé dix minutes avant de changer de tâche.','I worked for ten minutes before switching tasks.','Tíz percig dolgoztam, aztán feladatot váltottam.'),L('Je suis incapable de me concentrer.','I can’t concentrate at all.','Egyáltalán nem tudok figyelni.')],
      routine:[L('J’ai préparé mon sac après le dîner.','I packed my bag after dinner.','Vacsora után bepakoltam a táskám.'),L('Je rate toujours mes routines.','I always fail at my routines.','Soha nem sikerülnek a rutinjaim.')],
      nutrition:[L('J’ai mangé à midi, puis j’ai noté mon ressenti.','I ate at noon, then wrote down how I felt.','Délben ettem, aztán felírtam, hogy éreztem magam.'),L('Je mange toujours mal.','I always eat badly.','Mindig rosszul eszem.')],
      corps:[L('J’ai marché dix minutes aujourd’hui.','I walked for ten minutes today.','Ma tíz percet sétáltam.'),L('Je ne suis pas fait pour bouger.','I am not built for movement.','Nem nekem való a mozgás.')]
    };
    const [fact,judgment]=observations[world.id];
    return '<form class="lesson-quiz" data-form="lesson-quiz"><fieldset><legend>'+L(
      'Quelle phrase décrit une observation précise ?',
      'Which sentence describes a specific observation?',
      'Melyik mondat ír le pontos megfigyelést?'
    )+'</legend>'+choices('answer',[
      ['judgment',judgment],
      ['observation',fact],
      ['guess',L('Demain sera forcément pareil.','Tomorrow will definitely be the same.','Holnap biztosan ugyanígy lesz.')]
    ],'')+'</fieldset><button class="primary">'+L('Vérifier ma réponse','Check my answer','Válasz ellenőrzése')+' · +'+game.GAME.xp.lesson+' XP</button></form>';
  }

  function renderTool(world,index,tab) {
    if (index>=mastery(world)||!toolPrompts[world.id][index]) return renderWorld(world,1);
    const labels=[L('Découvrir','Discover','Felfedezés'),L('Bénéfices','Benefits','Előnyök'),L('Mode d’emploi','How to use','Használat'),L('Commencer','Start','Kezdés')];
    const contents=[
      card('<h2>'+toolName(world,index)+'</h2><p>'+toolPrompt(world,index)+'</p>'+link(world.url,L('Explorer le parcours','Explore the world','A világ felfedezése'),'pill')),
      card('<p>'+L('Une note courte t’aide à retrouver ton observation et à choisir ta prochaine petite action.','A short note helps you recall your observations and choose your next small step.','Egy rövid jegyzet segít felidézni a megfigyelést és kiválasztani a következő lépést.')+'</p>'),
      card('<ol><li>'+L('Choisis un moment ou une situation.','Choose a moment or situation.','Válassz egy pillanatot vagy helyzetet.')+'</li><li>'+L('Note ce que tu observes.','Write down what you observe.','Írd le, amit észreveszel.')+'</li><li>'+L('Reviens à cette note quand tu en as besoin.','Return to your note when you need it.','Térj vissza a jegyzethez, amikor szükséged van rá.')+'</li></ol>'+lessonQuiz(world)+'<p>'+link(ruleURL(world),'🧩 '+L('Transformer mon idée en règle','Turn my idea into a rule','Az ötletemből szabályt alkotok'),'pill')+'</p>'),
      '<form class="card" data-form="tool"><label>'+toolPrompt(world,index)+'<textarea name="note" required maxlength="600">'+esc(state.usage[world.id+':'+index]?.note||'')+'</textarea></label><button class="primary">'+L('Enregistrer mon observation','Save my observation','Megfigyelés mentése')+'</button></form>'
    ];
    return pill(worldURL(world,1),'‹ '+L('Outils','Tools','Eszközök'))+heading(toolName(world,index),worldName(world))+'<nav class="world-tabs">'+labels.map((label,part)=>'<a href="#outil/'+world.id+'/'+index+'/'+part+'" '+(part===tab?'aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>'+contents[tab]+'<p class="dashed">'+L('Tes observations restent sur cet appareil. Elles ne changent pas le score de la roue.','Your observations stay on this device. They do not change your wheel score.','Megfigyeléseid az eszközön maradnak. Nem módosítják az életkerék pontszámát.')+'</p>';
  }

  function renderShell(view) {
    const root=document.documentElement;
    root.lang=language();
    const dark=state.profile.theme==='dark'||(state.profile.theme==='auto'&&systemTheme.matches);
    root.toggleAttribute('data-dark',dark);
    root.toggleAttribute('data-no-motion',!state.profile.animations);
    topbar.innerHTML=button('level','⭐ <span>'+L('Niv.','Lv.','Szint')+' '+track().level+'</span>','top-pill level-pill')+
      button('language',language().toUpperCase(),'top-pill')+
      '<button type="button" class="top-pill" data-action="theme" aria-label="'+L('Changer le thème','Change theme','Téma váltása')+'">'+(dark?'☀':'☾')+'</button>';
    const entries=[
      ['index.html','🏠',L('Accueil','Home','Kezdőlap')],['toolbox.html','🧰',L('Outils','Tools','Eszközök')],['shop2.html','🛍️','Shop'],
      ['#tableau','📊',L('Tableau','Dashboard','Napló')],['#roue','🌈',L('Roue','Wheel','Kerék')],['#profil','👤',L('Profil','Profile','Profil')]
    ];
    const current=['tableau','profil'].includes(view)?view:['recompenses','lumi-shop','preferences'].includes(view)?'profil':'roue';
    dock.innerHTML=entries.map(([url,icon,label])=>'<a href="'+url+'" '+(url==='#'+current?'aria-current="page"':'')+'><span aria-hidden="true">'+icon+'</span>'+label+'</a>').join('');
  }
  function render(focus=false) {
    const [view,id,param,sub]=route();
    const world=worlds.find(item=>item.id===id);
    const tab=/^[0-3]$/.test(param)?Number(param):0;
    renderShell(view);
    const story=showsAdventure(view,id);
    document.documentElement.toggleAttribute('data-adventure',story);
    if (story) adventure.render();
    else if (quiz) app.innerHTML=questionView(quiz.world,quiz.index);
    else if (view==='monde'&&world) app.innerHTML=renderWorld(world,tab);
    else if (view==='outil'&&world) app.innerHTML=renderTool(world,Number(param)||0,/^[0-3]$/.test(sub)?Number(sub):0);
    else if (view==='regle'&&world) app.innerHTML=ruleEditor(world);
    else if (view==='regles') app.innerHTML=ruleLibrary();
    else if (view==='profil'&&['personnage','nouveau'].includes(id)) app.innerHTML=profile();
    else if (view==='profil') app.innerHTML=profileOverview();
    else if (view==='preferences') app.innerHTML=profilePreferences();
    else if (view==='recompenses') {
      if (id==='regles') app.innerHTML=rewardsIntro.guide();
      else if (id==='couronne'||!state.rewardIntroSeen) rewardsIntro.render();
      else {
        app.innerHTML=rewards();
        RewardsCommunity.mount(app.querySelector('#reward-community'),L);
      }
    }
    else if (view==='lumi-shop') app.innerHTML=shop();
    else if (view==='tableau') app.innerHTML=dashboard();
    else app.innerHTML=wheelHome();
    if (focus) (app.querySelector('h1')||app).focus({preventScroll:true});
  }

  let sheetOpener;
  function openSheet(kind) {
    const titles={
      erase:L('Tout effacer sur cet appareil ?','Erase all data on this device?','Minden adat törlése erről az eszközről?'),
      language:L('Langue','Language','Nyelv'),
      level:L('Mon niveau','My level','A szintem'),
      'level-up':L('Niveau débloqué !','Level unlocked!','Új szint!')
    };
    const content={
      erase:'<p>'+L('Ton profil, tes mesures, tes XP et tes achats Lumi seront effacés.','Your profile, scores, XP and Lumi purchases will be erased.','A profilod, méréseid, XP-id és Lumi-tárgyaid törlődnek.')+'</p><div class="row">'+button('close-sheet',L('Garder','Keep','Megtartás'))+button('confirm-erase',L('Effacer','Erase','Törlés'),'danger')+'</div>',
      language:'<div class="row">'+[['fr','Français'],['en','English'],['hu','Magyar']].map(([id,label])=>button('choose-language',label,'',id)).join('')+'</div>',
      level:levelCard()+link('#recompenses','🎁 '+L('Mes récompenses','My rewards','Jutalmaim'))+link('#lumi-shop','👑 Lumi Shop'),
      'level-up':levelCard()+link('#recompenses','🎁 '+L('Mes récompenses','My rewards','Jutalmaim'))+button('close-sheet',L('Plus tard','Later','Később'))
    };
    sheetOpener=document.activeElement;
    sheet.innerHTML='<header><h2 id="wheel-sheet-title">'+titles[kind]+'</h2>'+button('close-sheet','<span aria-hidden="true">×</span><span class="sr-only">'+L('Fermer','Close','Bezárás')+'</span>','sheet-close')+'</header>'+content[kind];
    if (!sheet.open) sheet.showModal();
  }
  sheet.addEventListener('close',()=>{ if (sheetOpener?.isConnected) sheetOpener.focus(); });
  sheet.addEventListener('click',event=>{ if (event.target.closest('a')) sheet.close(); });

  function recordQuiz() {
    const {world,answers}=quiz;
    const result=game.scoreQuiz(world.questions,answers);
    const date=today();
    const record={...result,day:date,date:timestamp(),answers,questions:'q-1',method:'s-1'};
    const history=state.history[world.id]||[];
    state.history[world.id]=history.filter(item=>(item.day||game.localDay(new Date(item.date)))!==date).concat(record);
    if (result.count>=3) repeat('quiz:'+world.id+':'+date,game.GAME.xp.quiz);
    if (result.count===4) game.award(state,'first-quiz:'+world.id,0);
    quiz=null;
    announce(result.score==null?insufficient():L('Score enregistré','Score saved','Pontszám mentve')+' · '+result.score+'/100');
  }

  app.addEventListener('submit',event=>{
    event.preventDefault();
    const form=event.target;
    const values=Object.fromEntries(new FormData(form));
    const previous=track().level;
    const previousXP=game.xp(state);
    const [,id,param]=route();
    const world=worlds.find(item=>item.id===id);
    if (form.dataset.form==='rule') {
      if (!world) return;
      const moment=rulePart(values.moment), action=rulePart(values.action);
      if (!moment||!action) {
        announce(L('Ajoute un moment et une action.','Add a moment and an action.','Adj meg egy pillanatot és egy lépést.'));
        form.elements[moment?'action':'moment'].focus();
        return;
      }
      const previousRule=state.rules[world.id];
      state.rules[world.id]={moment,action,fallback:rulePart(values.fallback)};
      save(previous);
      if (!storageAvailable) {
        if (previousRule) state.rules[world.id]=previousRule;
        else delete state.rules[world.id];
        return;
      }
      announce(L('Règle enregistrée','Rule saved','Szabály mentve'));
      location.hash=worldURL(world,3);
      return;
    }
    if (form.dataset.form==='profile') {
      const age=values.ageYears===''?'':Number(values.ageYears);
      if (age!==''&&(!Number.isInteger(age)||age<1||age>120)) return;
      if (!['','female','male','other','private'].includes(values.sex)) return;
      const oldProfile={...state.profile}, hadAward=Object.hasOwn(state.ledger,'profile'), hadBadge=Object.hasOwn(state.badges,'profile');
      if (age!=='') state.profile.age=ageBand(age);
      else if (state.profile.ageYears!=='') state.profile.age='';
      state.profile.ageYears=age;
      state.profile.sex=values.sex;
      if (age!==''&&hasProfileDetails()) game.award(state,'profile',game.GAME.xp.profile);
      save(previous);
      if (!storageAvailable) {
        state.profile=oldProfile;
        if (!hadAward) delete state.ledger.profile;
        if (!hadBadge) delete state.badges.profile;
        return;
      }
      announce(L('Profil enregistré','Profile saved','Profil mentve'));
      location.hash='roue';
      return;
    }
    if (form.dataset.form==='lesson-quiz') {
      const index=Number(param), key=id+':'+index;
      if (!world||index>=mastery(world)||!toolPrompts[world.id][index]||Object.hasOwn(state.ledger,'lesson-quiz:'+id)) return;
      if (values.answer!=='observation') {
        announce(L('Cherche un fait que tu pourrais noter. Tu peux réessayer.','Look for a fact you could write down. Try again.','Keress egy feljegyezhető tényt. Próbáld újra.'));
        return;
      }
      state.lessons[key]=timestamp();
      game.award(state,'lesson-quiz:'+id,game.GAME.xp.lesson);
    }
    if (form.dataset.form==='experience') {
      const key=game.weekStart(), note=values.note.trim();
      if (state.experiences[key]||!note) return;
      const date=today();
      const task=form.closest('.lumi-experience').querySelector('p').textContent;
      state.experiences[key]={note,task,day:date};
      game.award(state,'experience:'+key,game.GAME.xp.experience);
    }
    if (form.dataset.form==='journal'&&values.note.trim()) {
      const date=today();
      state.journal[date]=values.note.trim();
      repeat('checkin:'+date,game.GAME.xp.checkin);
      const count=game.streak(state);
      if (count===3||(count>=7&&count%7===0)) repeat('streak:'+date,count===3?3:5);
    }
    if (form.dataset.form==='review'&&values.note.trim()) {
      const date=today();
      const awardDay=state.review?.awardDay;
      const eligible=!awardDay||game.dayNumber(date)-game.dayNumber(awardDay)>=7;
      if (eligible) game.award(state,'review:'+date,game.GAME.xp.review);
      state.review={note:values.note.trim(),date,awardDay:eligible?date:awardDay};
    }
    if (form.dataset.form==='tool'&&world&&values.note.trim()) {
      const index=Number(param);
      if (index>=mastery(world)||!toolPrompts[world.id][index]) return;
      state.usage[world.id+':'+index]={note:values.note.trim(),date:timestamp()};
      state.mastery[world.id]=Math.min(10,Math.max(mastery(world),index+2));
      const legacyTool=index===0&&Object.hasOwn(state.ledger,'tool:'+world.id);
      if (!legacyTool) game.award(state,'tool:'+world.id+':'+index,game.GAME.xp.tool);
    }
    save(previous);
    if (storageAvailable) {
      const gain=game.xp(state)-previousXP;
      announce(gain>0?'⚡ +'+gain+' XP':L('Enregistré','Saved','Mentve'));
    }
    render(true);
  });

  app.addEventListener('input',event=>{
    const form=event.target.closest('[data-form="rule"]');
    if (form) updateRulePreview(form);
  });

  app.addEventListener('click',event=>{
    const control=event.target.closest('button[data-rule-example]');
    if (!control) return;
    const form=control.form;
    for (const name of ['moment','action','fallback']) {
      const field=form.elements[name];
      if (!field.value.trim()) field.value=field.placeholder;
    }
    updateRulePreview(form);
    form.elements.moment.focus({preventScroll:true});
  });

  app.addEventListener('change',event=>{
    const input=event.target;
    const form=input.form?.dataset.form;
    if (!['settings','comfort'].includes(form)) return;
    state.profile[input.name]=input.type==='checkbox'?input.checked:input.value;
    if (['language','theme'].includes(input.name)) document.dispatchEvent(new CustomEvent('protocol:set-preference',{
      detail:{name:input.name,value:input.value}
    }));
    save();
    render();
    app.querySelector('input[name="'+input.name+'"]'+(input.type==='radio'?':checked':''))?.focus({preventScroll:true});
  });

  const actions={
    quiz:(_value,world)=>{ if(world) quiz={world,index:0,answers:[]}; },
    'back-question':()=>{ if(quiz&&quiz.index>0) quiz.index--; },
    answer:value=>{
      const answer=value===undefined?null:Number(value);
      if (!quiz) return;
      quiz.answers[quiz.index++]=answer;
      if (quiz.index===quiz.world.questions.length) recordQuiz();
    },
    'try-rule':(_value,world)=>{
      if (!world||!state.rules[world.id]) return;
      state.rulePractice={world:world.id,day:today()};
      location.hash='tableau';
    },
    quest:value=>{
      const index=Number(value);
      if (![0,1,2].includes(index)) return;
      const date=today();
      const day=state.quests[date]??=[false,false,false];
      const key='quest:'+date+':'+index;
      day[index]=!day[index];
      if (day[index]) repeat(key,game.GAME.xp.quests[index]);
      else delete state.ledger[key];
    },
    timer:()=>{
      if (routineEnd) return stopTimer();
      if (state.profile.sounds&&window.AudioContext) {
        audio??=new AudioContext();
        audio.resume().catch(()=>{});
      }
      routineEnd=Date.now()+Number(state.profile.time||5)*60000;
      routineTimer=setInterval(()=>{
        const clock=document.getElementById('routine-clock');
        if (clock) clock.textContent=routineTime();
        if (Date.now()<routineEnd) return;
        stopTimer();
        timerSound();
        announce(L('Pause terminée','Break complete','A szünet véget ért'));
        if (route()[0]==='tableau') render();
      },250);
    },
    preview:value=>{ preview=value; scrollTo(0,0); },
    buy:value=>{
      const item=cosmetics.find(entry=>entry.id===value);
      if (!item||track().level<item.level) return;
      if (!state.inventory[item.id]) {
        if (game.coins(state)<item.cost) return;
        state.transactions[item.id]={cost:item.cost,date:timestamp()};
        state.inventory[item.id]=true;
      }
      state.equipped[item.group]=item.id;
      announce(L('Équipé sur Lumi','Equipped on Lumi','Lumi felszerelése kész'));
    },
    export:()=>{
      const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
      const anchor=document.createElement('a');
      anchor.href=url; anchor.download='the-protocol-roue.json'; anchor.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    },
    'confirm-erase':()=>{
      try { if (!demo) game.clear(); } catch { announce(L('Impossible d’effacer les données','Could not erase data','Az adatok nem törölhetők')); return; }
      stopTimer();
      state=game.create(); quiz=null; preview=''; adventure.initialize();
      history.replaceState(null,'','#profil');
      sheet.close();
      render(true);
    },
    theme:()=>{
      const modes=['auto','light','dark'];
      state.profile.theme=modes[(modes.indexOf(state.profile.theme)+1)%modes.length];
      announce(L('Thème','Theme','Téma')+' · '+({auto:'Auto',light:L('Clair','Light','Világos'),dark:L('Sombre','Dark','Sötét')})[state.profile.theme]);
    },
    'choose-language':value=>{ if(['fr','en','hu'].includes(value)) state.profile.language=value; sheet.close(); }
  };
  document.addEventListener('click',event=>{
    const control=event.target.closest('button[data-action]');
    if (!control||!control.closest('#wheel-app,#wheel-controls,#wheel-sheet')) return;
    const {action,value}=control.dataset;
    if (action==='close-sheet') return sheet.close();
    if (['level','language','erase'].includes(action)) return openSheet(action);
    if (action==='badge') {
      const badge=badges.find(item=>item[0]===value);
      if (badge) announce((state.badges[value]?'🏅 ':'🔒 ')+L(...badge.slice(1,4)));
      return;
    }
    if (!actions[action]) return;
    const previous=track().level;
    const [,id,param]=route();
    actions[action](value,worlds.find(item=>item.id===id),param);
    if (action==='confirm-erase') return;
    if (!['export','preview','quiz','back-question','timer'].includes(action)) save(previous);
    const isNavigation=['quiz','back-question','answer'].includes(action);
    render(isNavigation);
    if (action==='quest'&&!sheet.open) app.querySelector('button[data-action="quest"][data-value="'+Number(value)+'"]')?.focus({preventScroll:true});
    if (isNavigation) scrollTo(0,0);
    if (['theme','choose-language'].includes(action)&&!sheet.open) topbar.querySelector('[data-action="'+(action==='theme'?'theme':'language')+'"]').focus();
  });
  const adventure=window.createWheelAdventure({
    app,getState:()=>state,save,refresh:()=>{render(true);scrollTo(0,0);},
    finish:()=>{ location.hash='roue'; },L,esc,wheel
  });

  const rewardsIntro=window.createRewardsIntro({
    app,L,esc,game,refresh:()=>render(),hasMotion:()=>state.profile.animations,
    finish:target=>{
      if (!state.rewardIntroSeen) {
        state.rewardIntroSeen=true;
        save();
      }
      if (location.hash==='#'+target) {
        render(true);
        scrollTo(0,0);
      } else location.hash=target;
    }
  });

  function routeChanged() {
    quiz=null;
    if (route()[0]==='depart') history.replaceState(null,'',adventure.seen()?'#profil/personnage':'#profil');
    const [view,id]=route();
    if (showsAdventure(view,id)) adventure.initialize(Boolean(id));
    if (view==='recompenses') rewardsIntro.reset();
    if (view==='monde'&&worlds.some(world=>world.id===id)&&!state.visits[id]) {
      state.visits[id]=timestamp(); save();
    }
    render(true); scrollTo(0,0);
  }
  app.addEventListener('keydown', event => {
    if (event.key!==' ') return;
    const sector=event.target.closest('.wheel-graphic a');
    if (!sector) return;
    event.preventDefault();
    location.hash=sector.getAttribute('href');
  });
  addEventListener('hashchange',routeChanged);
  addEventListener('storage',event=>{
    if (demo||event.storageArea!==localStorage||event.key!==game.storageKey) return;
    if (quiz||app.contains(document.activeElement)) {
      game.syncCalendar(state);
      return;
    }
    state=game.load(); render();
  });
  document.addEventListener('protocol:preferences', event => {
    const next = event.detail;
    if (state.profile[next.name] === next[next.name]) return;
    state.profile[next.name] = next[next.name];
    render();
  });
  systemTheme.addEventListener('change',()=>render());
  if (!location.hash && (!adventure.seen()||new URLSearchParams(location.search).has('profil'))) history.replaceState(null, '', '#profil');
  routeChanged();
})();
