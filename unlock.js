(() => {
  const store = UnlockStore;
  const {zones,cards,workshop,chapters} = UnlockContent;
  const board = document.getElementById('unlock-view');
  const status = document.getElementById('unlock-status');
  const shortDate = new Intl.DateTimeFormat('fr',{weekday:'short',day:'numeric',month:'short'});
  const monthDate = new Intl.DateTimeFormat('fr',{month:'long',year:'numeric'});
  const today = () => WheelGame.localDay();
  const route = () => (location.hash.slice(1)||'accueil').split('/');
  const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const go = (where) => { if (location.hash==='#'+where) render(true); else location.hash=where; };
  const link = (href,label,cls='unlock-secondary') => '<a class="'+cls+'" href="'+esc(href)+'">'+esc(label)+'</a>';
  const button = (action,label,cls='unlock-secondary',data='') => '<button type="button" class="'+cls+'" data-action="'+action+'" data-value="'+esc(data)+'">'+esc(label)+'</button>';
  const panel = html => '<section class="unlock-panel">'+html+'</section>';
  const heading = (title,copy='') => '<header class="unlock-heading"><h1 tabindex="-1">'+esc(title)+'</h1>'+(copy?'<p>'+esc(copy)+'</p>':'')+'</header>';
  const message = (text,mood='happy') => '<aside class="unlock-lumi"><span aria-hidden="true">'+window.lumi(mood)+'</span><p>'+esc(text)+'</p></aside>';
  const text = (name,label,value='',limit=400) => '<label>'+esc(label)+'<textarea name="'+name+'" maxlength="'+limit+'">'+esc(value)+'</textarea></label>';
  const input = (name,label,value='',type='text',attrs='') => '<label>'+esc(label)+'<input type="'+type+'" name="'+name+'" value="'+esc(value)+'" '+attrs+'></label>';
  const select = (name,label,list,current) => '<label>'+esc(label)+'<select name="'+name+'">'+list.map(value=>'<option'+(value===current?' selected':'')+'>'+esc(value)+'</option>').join('')+'</select></label>';
  const zoneInput = value => select('zone','Zone',['À classer',...zones],value);
  const form = (type,body,submit='Enregistrer',extra='') => '<form class="unlock-form" data-form="'+type+'" '+extra+'>'+body+'<button class="unlock-primary" type="submit">'+esc(submit)+'</button></form>';
  const list = collection => Object.values(collection);
  let mode = 'month';
  let preview = null;
  let tryStep = 0;
  let pending = null;
  let eventDraft = null;
  let lastMove = null;

  function update(change,note='') {
    try {
      const result = store.edit(change);
      status.textContent = note;
      return result;
    } catch {
      status.textContent = 'La sauvegarde sur cet appareil a échoué. Tu peux réessayer sans perdre les champs ouverts.';
      return null;
    }
  }

  function home(draft) {
    const started = list(draft.missions).length || list(draft.ideas).length || list(draft.experiments).length || list(draft.reviews).length || draft.workshop.step>0;
    const {level,total,start,next}=WheelGame.progress(WheelGame.load());
    return '<div class="unlock-hero"><div>'+heading('UNLOCK You','Choisis une idée et trouve cinq minutes pour l’essayer.')+
      '<div class="unlock-row">'+(started?link('#aujourdhui','Reprendre ma partie','unlock-primary'):button('new-trial','Jouer une mission','unlock-primary'))+
      link('roue-x.html#recompenses/regles','Les règles du jeu')+'</div></div>'+
      '<div class="unlock-hero-lumi" aria-hidden="true"><span>✦</span>'+window.lumi('celebrating')+'<span>✧</span></div></div>'+
      '<section class="unlock-game-level" aria-labelledby="unlock-level-title">'+
        '<div><h2 id="unlock-level-title">⭐ Niveau '+level+'</h2><p>'+total+' XP · '+(next-total)+' XP avant le prochain niveau</p>'+
        '<progress value="'+(total-start)+'" max="'+(next-start)+'" aria-label="Progression vers le niveau '+(level+1)+'"></progress></div>'+
        link('roue-x.html#recompenses','Mes récompenses')+'</section>'+
      '<nav class="unlock-game-paths" aria-label="Choisir la suite">'+
        '<a href="#carte"><span aria-hidden="true">🗺️</span><strong>Ma carte</strong><small>Place tes missions dans le calendrier.</small><b aria-hidden="true">→</b></a>'+
        '<a href="#atelier"><span aria-hidden="true">🧰</span><strong>Mon atelier</strong><small>Transforme une idée en plan.</small><b aria-hidden="true">→</b></a>'+
        '<a href="#exemple"><span aria-hidden="true">🎮</span><strong>Une partie d’exemple</strong><small>Vois comment une mission prend forme.</small><b aria-hidden="true">→</b></a>'+
      '</nav>'+
      '<div class="unlock-row unlock-game-links">'+link('roue-x.html#tableau','Mes quêtes du jour','unlock-text')+
      link('calendar.html','Calendrier des missions','unlock-text')+link('roue-x.html#roue','Roue de Vie','unlock-text')+'</div>';
  }

  function trial(draft) {
    const descriptor = preview?.personal ? 'Ma nouvelle mission' : 'Premier essai avec Lumi';
    if (tryStep===0) return heading(descriptor,'Choisis une carte ou écris ta propre idée.')+
      '<div class="unlock-card-picks">'+cards.map(([icon,idea],i)=>button('pick-card',icon+' '+idea,'unlock-pick',i)).join('')+'</div>'+
      panel(form('idea',input('idea','Ton idée',preview?.idea,'text','required maxlength="100"')+zoneInput(preview?.zone),'Choisir une action'));
    if (tryStep===1) return heading('Une version que tu peux jouer',preview.idea)+
      message('Cinq minutes, ça tient dans une vraie journée.')+
      panel(form('action',input('action','Quelle action concrète ?',preview.action,'text','required maxlength="140"')+
      input('duration','Durée en minutes',preview.duration,'number','required min="1" max="1440"')+
      select('variant','Version',['Starter','Standard','Master'],preview.variant),'Choisir un créneau'))+button('trial-back','‹ Retour');
    if (tryStep===2) {
      const options = store.suggestions(draft,preview.duration).map(({day,time})=>
        button('slot',shortDate.format(store.date(day))+' · '+time,'unlock-secondary',day+'T'+time)).join('');
      return heading('Quand veux-tu jouer ?',preview.action+' · '+preview.duration+' min')+
        (options?panel('<h2>Deux créneaux à essayer</h2><div class="unlock-row">'+options+'</div>'):'')+
        panel('<h2>Choisir un autre moment</h2>'+form('slot',slotFields(preview),'Poser mon Post-it'))+button('trial-back','‹ Retour');
    }
    const previewTitle=monthDate.format(store.date(preview.day));
    return heading(previewTitle,'Ton idée a maintenant une adresse. 👑')+
      panel('<div class="unlock-postit"><strong>'+esc(preview.action)+'</strong><small>'+esc(shortDate.format(store.date(preview.day))+' · '+preview.time+' · '+preview.duration+' min')+'</small></div>'+
      '<div class="unlock-row">'+button('keep','Garder cette mission','unlock-primary')+
      button('new-trial','Essayer une autre carte')+link('#atelier','Construire mon calendrier')+'</div>');
  }

  function slotFields(entry={}) {
    return '<div class="unlock-fields">'+input('day','Date',entry.day||today(),'date','required')+
      input('time','Heure',entry.time||'18:00','time','required')+'</div>';
  }

  function chooseSlot(day,time,draft,force=false) {
    if (!store.validSlot(day,time,preview.duration)) { status.textContent='Choisis une date et une heure valides.'; return; }
    preview = {...preview,day,time};
    const clashes = store.overlaps(draft,preview);
    if (clashes.length && !force) {
      return showConflict(clashes,()=>chooseSlot(day,time,store.read(),true));
    }
    status.textContent = '';
    if (preview.personal) return saveMission();
    tryStep = 3;
    render(true);
  }

  function showConflict(clashes,confirm) {
    pending=confirm;
    board.querySelector('.unlock-conflict')?.remove();
    const warning=document.createElement('aside');
    warning.className='unlock-conflict';
    warning.innerHTML=message('Deux toi à la même heure ? J’ai une couronne, pas ce pouvoir.','thinking')+
      '<p>Chevauchement avec '+clashes.map(item=>esc(item.action)).join(', ')+'.</p>'+
      button('confirm-slot','Garder quand même','unlock-primary');
    board.append(warning);
    warning.querySelector('button').focus();
  }

  function saveMission() {
    const saved={id:preview.id,idea:preview.idea,action:preview.action,zone:preview.zone,variant:preview.variant,day:preview.day,time:preview.time,duration:preview.duration,
      ...(preview.source?{source:preview.source}:{}),...(preview.quest?{quest:preview.quest}:{})};
    const current=store.read();
    if (saved.source==='Atelier · Mission' && !current.missions[saved.id] && list(current.missions).filter(item=>item.source===saved.source).length>=3) {
      status.textContent='Cette quête a déjà trois missions.';
      return;
    }
    const draft=update(d=>{
      if (!d.missions[saved.id]) d.missions[saved.id]=saved;
    },'Un onglet de moins dans ta tête. Mission gardée !');
    if (draft) { preview=null; tryStep=0; go('mission/'+saved.id); }
  }

  function missionCard(entry) {
    const isEvent=Boolean(entry.kind);
    return '<article class="unlock-postit" data-zone="'+esc(zones.indexOf(entry.zone))+'">'+
      '<strong>'+esc(entry.action)+'</strong><small>'+esc(entry.time+' · '+entry.duration+' min · '+(entry.doneAt?'✓ Réalisée':entry.kind||entry.variant||entry.zone))+'</small>'+
      link('#'+(isEvent?'creneau':'mission')+'/'+entry.id,isEvent?'Modifier le créneau':'Ouvrir la mission','unlock-text')+'</article>';
  }

  function entries(draft) {
    return [...list(draft.missions),...list(draft.engagements)].sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time));
  }

  function todayView(draft) {
    const day=today();
    const all=entries(draft);
    const now=all.filter(item=>item.day===day);
    const next=all.find(item=>item.day>day&&!item.doneAt&&!item.kind);
    const quest=draft.workshop.answers[14]?.answer0;
    return heading('Aujourd’hui',shortDate.format(store.date(day)))+message(now.length?'Qu’est-ce qu’on joue en premier ?':'Je vois un créneau libre. Tu peux aussi le garder libre.')+
      (quest?panel('<h2>Quête de la semaine</h2><p>'+esc(quest)+'</p>'):'')+
      '<div class="unlock-missions">'+now.map(missionCard).join('')+'</div>'+
      (next?panel('<h2>Prochaine mission</h2>'+missionCard(next)):'')+
      '<div class="unlock-row">'+button('new-mission','Planifier une mission','unlock-primary')+link('#carnet','Faire le point')+link('calendar.html','Calendrier des missions')+link('roue-x.html#recompenses','Récompenses')+'</div>';
  }

  function calendarView(draft,selected) {
    const day=store.validSlot(selected||'','12:00',5)?selected:today();
    const date=store.date(day);
    const all=entries(draft);
    const monthStart=day.slice(0,7)+'-01';
    const weekStart=store.addDays(day,-((date.getDay()+6)%7));
    const scopes={year:'Année',month:'Mois',week:'Semaine',day:'Jour'};
    const label=mode==='year'?date.getFullYear():mode==='month'?monthDate.format(date):mode==='week'?'Semaine du '+shortDate.format(store.date(weekStart)):shortDate.format(date);
    const onDay=all.filter(item=>item.day===day);
    const daysInMonth=new Date(date.getFullYear(),date.getMonth()+1,0).getDate();
    const shift=mode==='year'?12:1;
    const shifted=offset=>WheelGame.localDay(new Date(date.getFullYear(),date.getMonth()+offset,1,12));
    const interval=mode==='week'?7:1;
    const prev=(mode==='year'||mode==='month')?shifted(-shift):store.addDays(day,-interval);
    const next=(mode==='year'||mode==='month')?shifted(shift):store.addDays(day,interval);

    function dayTile(value) {
      const items=all.filter(item=>item.day===value);
      const a=items.length ? ' · '+items.length+' créneau'+(items.length>1?'x':''):'';
      const selectedDay=value===day;
      return '<a class="unlock-day'+(selectedDay?' selected':'')+'" href="#carte/'+value+'" aria-label="'+esc(shortDate.format(store.date(value))+a)+'"'+(selectedDay?' aria-current="date"':'')+'>'+
         '<span>'+Number(value.slice(-2))+'</span>'+(items.length?'<i aria-hidden="true">'+(items.some(item=>item.doneAt)?'★':'•')+'</i>':'')+'</a>';
    }
    const yearCards=mode==='year'?Array.from({length:12},(_,i)=>{
      const value=WheelGame.localDay(new Date(date.getFullYear(),i,1,12));
      const count=all.filter(item=>item.day.startsWith(value.slice(0,7))).length;
      return button('month',monthDate.format(store.date(value))+' · '+count,'unlock-secondary',value);
    }).join(''):'';
    const offset=(store.date(monthStart).getDay()+6)%7;
    const weekdays='<div class="unlock-day-grid unlock-weekdays" aria-hidden="true">'+['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map(label=>'<span>'+label+'</span>').join('')+'</div>';
    const calendar=mode==='year'?'<div class="unlock-year">'+yearCards+'</div>':
      mode==='week'?weekdays+'<div class="unlock-day-grid">'+Array.from({length:7},(_,i)=>dayTile(store.addDays(weekStart,i))).join('')+'</div>'+
        '<div class="unlock-missions unlock-week-items">'+all.filter(item=>item.day>=weekStart&&item.day<=store.addDays(weekStart,6)).map(item=>'<div><small>'+esc(shortDate.format(store.date(item.day)))+'</small>'+missionCard(item)+'</div>').join('')+'</div>':
      mode==='month'?weekdays+'<div class="unlock-day-grid">'+'<span aria-hidden="true"></span>'.repeat(offset)+Array.from({length:daysInMonth},(_,i)=>dayTile(store.addDays(monthStart,i))).join('')+'</div>':'';
    return heading('Ma carte')+(lastMove?button('undo-move','Annuler le dernier déplacement'):'')+panel('<div class="unlock-row">'+Object.entries(scopes).map(([id,label])=>button('calendar-mode',label,'unlock-secondary'+(mode===id?' selected':''),id)).join('')+'</div>'+
      '<div class="unlock-cal-head">'+link('#carte/'+prev,'‹ Précédent')+'<h2>'+esc(label)+'</h2>'+link('#carte/'+next,'Suivant ›')+'</div>'+
      form('jump-date',input('day','Aller à une date',day,'date','required'),'Voir')+calendar)+
      panel('<h2>'+esc(shortDate.format(date))+'</h2>'+(onDay.length?'<div class="unlock-missions">'+onDay.map(missionCard).join('')+'</div>':'<p>Il reste de la place sur cette journée.</p>')+
      '<div class="unlock-row">'+button('new-mission','Poser une mission','unlock-primary',day)+button('new-event','Bloquer un créneau','unlock-secondary',day)+link('calendar.html','Calendrier des missions')+'</div>');
  }

  function missionView(entry) {
    if (!entry) return heading('Mission introuvable')+link('#carte','Ma carte');
    return heading(entry.action,entry.idea===entry.action?entry.zone:entry.idea+' · '+entry.zone)+
      panel('<p>'+esc(shortDate.format(store.date(entry.day))+' · '+entry.time+' · '+entry.duration+' min · '+entry.variant)+'</p>'+
      (entry.quest?'<p>Quête · '+esc(entry.quest)+'</p>':'')+(entry.source?'<p>'+esc(entry.source)+'</p>':'')+
      (entry.doneAt?'<p class="unlock-success">★ Mission réalisée le '+esc(shortDate.format(store.date(entry.doneAt)))+'</p>':
        button('done','J’ai joué ma mission','unlock-primary',entry.id))+
      '<div class="unlock-row">'+link('#carte/'+entry.day,'Voir dans la carte')+link('calendar.html?mission='+entry.id,'Calendrier des missions')+'</div>')+
      (!entry.doneAt?panel('<h2>Déplacer ou ajuster</h2>'+form('move',input('action','Action',entry.action,'text','required maxlength="140"')+
        select('variant','Version',['Starter','Standard','Master'],entry.variant)+input('duration','Durée en minutes',entry.duration,'number','required min="1" max="1440"')+
        slotFields(entry),'Enregistrer le créneau')):'')+
      panel('<h2>Mon observation</h2>'+form('observation',text('observation','Qu’est-ce qui s’est passé ?',entry.observation),'Garder ma note')+
        button('new-experiment','En faire un Protocol','',''+entry.id));
  }

  function eventView(entry={}) {
    return heading(entry.id&&entry.action?'Modifier le créneau':'Bloquer un créneau')+
      panel(form('event',input('action','Intitulé',entry.action,'text','required maxlength="140"')+
      select('kind','Type',['Fixe','Protégé','Échéance'],entry.kind||'Fixe')+
      input('duration','Durée en minutes',entry.duration||30,'number','required min="1" max="1440"')+slotFields(entry),'Enregistrer le créneau'));
  }

  function atelier(draft) {
    const index=Math.min(workshop.length-1,Math.max(0,Number(draft.workshop.step)||0));
    const [title,copy,kind]=workshop[index];
    const answers=draft.workshop.answers[index]||{};
    const chapter=['Explorer','Choisir','Construire','Jouer'][index<5?0:index<8?1:index<13?2:3];
    const ideas=list(draft.ideas);
    const fields=(labels,values=answers)=>labels.map((label,i)=>text('answer'+i,label,values['answer'+i])).join('');
    let tasks;
    if (kind==='ideas') {
      tasks=form('idea-add',input('idea','Nouvelle idée',undefined,'text','required maxlength="100"'),'Ajouter un Post-it')+
        '<div class="unlock-missions">'+ideas.map(idea=>'<div class="unlock-postit">'+
          form('idea-edit',input('idea','Post-it',idea.text,'text','required maxlength="100"'),'Enregistrer','data-id="'+esc(idea.id)+'"')+'</div>').join('')+'</div>';
    } else if (kind==='zones') {
      tasks=ideas.length?'<div class="unlock-zone-grid">'+['À classer',...zones].map((zone,i)=>'<section class="unlock-postit" data-zone="'+(i-1)+'"><h3>'+esc(zone)+'</h3>'+
        ideas.filter(idea=>idea.zone===zone).map(idea=>form('idea-zone',zoneInput(idea.zone).replace('>Zone<','>'+esc(idea.text)+'<'),'Classer','data-id="'+esc(idea.id)+'"')).join('')+'</section>').join('')+'</div>':'<p>Ajoute une idée à l’étape précédente quand tu en as envie.</p>';
    } else if (kind==='priorities') {
      tasks=form('priorities',ideas.map(idea=>'<label class="unlock-check"><input type="checkbox" name="idea" value="'+esc(idea.id)+'"'+((answers.ids||[]).includes(idea.id)?' checked':'')+'>'+esc(idea.text)+'</label>').join('')||
        '<p>Tu pourras choisir une priorité dès que tu auras posé une idée.</p>','Garder mes priorités');
    } else if (kind==='cycle') {
      tasks=form('workshop-save',input('answer0','Début du cycle',answers.answer0||today(),'date','required')+
        select('answer1','Durée',['Un mois','Douze semaines','Trois mois','Six mois','Un an'],answers.answer1),'Garder mon horizon','data-workshop');
    } else if (kind==='futures') {
      tasks=form('workshop-save',['Ma vie actuelle en mieux','Une nouvelle direction','Une vie plus audacieuse'].map((name,i)=>'<fieldset><legend>'+name+'</legend>'+
        ['Ce qui m’attire','Ce qui me fait hésiter','Ce que je peux tester'].map((label,j)=>text('answer'+(i*3+j),label,answers['answer'+(i*3+j)])).join('')+'</fieldset>').join(''),
        'Enregistrer mes futurs','data-workshop');
    } else if (kind==='vision') {
      tasks=zones.map(zone=>'<details class="unlock-details"><summary>'+zone+'</summary>'+
        form('vision',fields(['Plus','Moins','Protéger','Commencer','Arrêter'],answers[zone]||{}),'Garder pour cette zone','data-zone="'+zone+'"')+'</details>').join('');
    } else if (kind==='map') {
      tasks=link('#carte','Voir ma carte','unlock-primary')+
        ((draft.workshop.answers[6]?.ids||[]).length?'<ul>'+draft.workshop.answers[6].ids.map(id=>'<li>'+esc(draft.ideas[id]?.text)+'</li>').join('')+'</ul>':'');
    } else if (kind==='fixed'||kind==='protected') {
      const type=kind==='fixed'?'Fixe':'Protégé';
      tasks=button('new-event','Ajouter un créneau '+type.toLowerCase(),'unlock-primary',today()+'|'+type)+
        '<div class="unlock-missions">'+list(draft.engagements).filter(event=>event.kind===type).map(missionCard).join('')+'</div>';
    } else if (kind==='missions') {
      const quest=draft.workshop.answers[14]?.answer0;
      const missions=list(draft.missions).filter(entry=>entry.source==='Atelier · Mission');
      tasks=(quest?'<h3>'+esc(quest)+'</h3>':'')+'<div class="unlock-missions">'+missions.map(missionCard).join('')+'</div>'+
        (missions.length<3?button('quest-mission','Ajouter une mission','unlock-primary'):'<p>Trois missions sont prêtes à jouer.</p>');
    } else {
      tasks=form('workshop-save',fields(kind),'Enregistrer','data-workshop');
    }
    return heading(title,copy)+'<div class="unlock-step">'+esc(chapter)+' · '+(index+1)+' sur '+workshop.length+
      '<progress max="'+workshop.length+'" value="'+(index+1)+'" aria-label="Progression dans l’atelier"></progress></div>'+
      panel(tasks)+'<div class="unlock-row">'+(index>0?button('workshop-step','‹ Retour','unlock-secondary',-1):'')+
      (index<workshop.length-1?button('workshop-step','Continuer →','unlock-primary',1):link('#carte','Ouvrir ma carte','unlock-primary'))+
      link('#aujourdhui','Reprendre plus tard')+'</div>';
  }

  const phases=['PLAN','ACT','TRACK','REVIEW','PROGRESS'];
  function protocols(draft,entry) {
    if (!entry) return heading('Mes Protocols','Essaie une chose à la fois, puis regarde ce qui a changé.')+
      '<div class="unlock-missions">'+list(draft.experiments).map(item=>panel('<h2>'+esc(item.subject)+'</h2><p>'+esc(phases[item.phase]||item.decision||'Terminé')+'</p>'+
      (item.rule?'<p>Ma règle · '+esc(item.rule)+'</p>':'')+link('#protocols/'+item.id,'Ouvrir le Protocol'))).join('')+'</div>'+
      button('new-experiment','Nouvelle expérience','unlock-primary')+' '+link('roue-x.html#regles','Règles de ma roue');
    let content='';
    if (entry.phase===0) {
      content=input('subject','Ce que je veux comprendre',entry.subject,'text','required maxlength="100"')+
        text('situation','La situation actuelle',entry.situation)+text('hypothesis','Mon hypothèse et ce que je veux tester',entry.hypothesis);
    }
    if (entry.phase===1) {
      const missions=list(draft.missions);
      content=(missions.length?'<label>Mission liée<select name="mission"><option value="">Choisir plus tard</option>'+missions.map(m=>'<option value="'+esc(m.id)+'"'+(entry.mission===m.id?' selected':'')+'>'+esc(m.action)+'</option>').join('')+'</select></label>':'')+
        input('test','Mon petit essai',entry.test,'text','required maxlength="140"')+
        input('days','Période d’essai en jours',entry.days||'7','number','required min="1" max="365"')+
        link('#carte','Voir les créneaux de ma carte');
    }
    if (entry.phase===2) content=select('made','Mission',['Réalisée','Non réalisée'],'Réalisée')+
      text('note','Ce que j’ai observé')+button('observation-more','Ajouter une observation et rester ici');
    if (entry.phase===3) content=text('review','Qu’est-ce qui a aidé, freiné ou surpris ?',entry.review);
    if (entry.phase===4) content=select('decision','La suite',['Conserver','Ajuster','Retester','Retirer'],entry.decision)+
      text('rule','La règle que je retiens',entry.rule)+input('next','Ma prochaine action',entry.next,'text','maxlength="140"');
    const observations=(entry.observations||[]).map(row=>'<li><strong>'+esc(row.day+' · '+row.made)+'</strong> '+esc(row.note)+'</li>').join('');
    return heading(entry.subject||'Nouvelle expérience')+
      '<div class="unlock-steps">'+phases.map((phase,i)=>'<span'+(i===entry.phase?' aria-current="step"':'')+'>'+phase+'</span>').join('')+'</div>'+
      (observations?panel('<h2>Observations</h2><ul>'+observations+'</ul>'):'')+
      (entry.previous?link('#protocols/'+entry.previous,'Voir mon essai précédent'):'')+
      (content?panel(form('experiment',content,entry.phase===4?'Garder ma décision':'Continuer →')):
        panel('<p>'+esc(entry.decision||'Terminé')+'</p><p>'+esc(entry.rule||'')+'</p>'+(entry.next?button('plan-experiment','Planifier la suite','unlock-primary',entry.id):'')));
  }

  function notebook(draft) {
    return heading('Mon carnet','Observe ce qui a changé, puis décide de ton prochain petit pas.')+
      panel(form('review',select('period','Revue',['Hebdomadaire','Mensuelle','Trimestrielle','Annuelle'],'Hebdomadaire')+
        text('advance','Ce qui a avancé')+text('learn','Ce qui m’a aidé, freiné ou appris quelque chose')+
        input('next','Ma prochaine action',undefined,'text','maxlength="140"'),'Garder la revue'))+
      '<div class="unlock-missions">'+list(draft.reviews).reverse().map(item=>panel('<h2>'+esc(item.period+' · '+item.day)+'</h2><p>'+esc(item.advance)+'</p><p>'+esc(item.learn)+'</p>'+
        (item.next?'<p><strong>'+esc(item.next)+'</strong></p>'+button('plan-review','Planifier la suite','unlock-secondary',item.id):''))).join('')+'</div>';
  }

  function library(draft,param) {
    const chapter=chapters[Number(param)-1];
    if (chapter) {
      const [title,theme,exercise]=chapter;
      return heading(title,'Chapitre '+param+' · '+theme)+panel('<h2>À toi de jouer</h2><p>'+esc(exercise)+'</p>'+
        form('reading',text('answer','Ta note ou ton idée',draft.readings[param]),'Garder ma note')+
        button('reading-idea','Créer un Post-it avec ma note','unlock-secondary',param))+' '+link('#bibliotheque','Retour à la bibliothèque');
    }
    return heading('Bibliothèque UNLOCK You','Les actions du livre, chapitre par chapitre.')+
      '<label class="unlock-search">Rechercher<input type="search" placeholder="Ex. attention, argent, chapitre 7" data-search></label>'+
      '<div class="unlock-missions">'+chapters.map(([title,theme],i)=>'<article class="unlock-panel unlock-reading" data-reading="'+esc('chapitre '+(i+1)+' '+title+' '+theme)+'">'+
        '<small>'+esc('Chapitre '+(i+1)+' · '+theme)+'</small><h2>'+esc(title)+'</h2>'+link('#bibliotheque/'+(i+1),'Voir l’exercice')+'</article>').join('')+'</div>';
  }

  function example() {
    const sampleDay=store.addDays(today(),(9-store.date(today()).getDay())%7||7);
    const sample=[
      ['Écrire le texte de la page d’accueil',sampleDay,'17:00','45 min · Starter 5 min'],
      ['Monter la structure',store.addDays(sampleDay,2),'17:00','Mission'],
      ['Faire tester à une personne',store.addDays(sampleDay,4),'11:00','Mission'],
      ['Rendez-vous fixe',sampleDay,'15:00','Engagement'],
      ['Ma soirée libre',store.addDays(sampleDay,1),'19:00','Protégé']
    ];
    return heading('Créer mon site','Exemple fictif · Travail')+panel('<p>Objectif · Tester une première version en trois mois.</p><p>Ce mois-ci · Préparer la page d’accueil.</p><p>Cette semaine · Faire tester la page à une personne.</p>')+
      '<div class="unlock-missions">'+sample.map(([title,day,time,label])=>'<article class="unlock-postit"><strong>'+esc(title)+'</strong><small>'+esc(shortDate.format(store.date(day))+' · '+time+' · '+label)+'</small></article>').join('')+'</div>'+
      '<div class="unlock-row">'+button('example-starter','Essayer en Starter','unlock-primary')+button('new-trial','Essayer avec mon idée')+'</div>';
  }

  function render(focus=false) {
    const [view,param]=route(), draft=store.read();
    if (view==='essai'&&!preview) preview={id:store.id(),zone:'À classer',duration:5,variant:'Starter'};
    const entry = collection => Object.hasOwn(collection,param) ? collection[param] : undefined;
    const routes={
      accueil:()=>home(draft), essai:()=>trial(draft), exemple:example,
      aujourdhui:()=>todayView(draft), carte:()=>calendarView(draft,param),
      mission:()=>missionView(entry(draft.missions)), creneau:()=>eventView(entry(draft.engagements)||eventDraft||{}),
      atelier:()=>atelier(draft), protocols:()=>protocols(draft,entry(draft.experiments)),
      carnet:()=>notebook(draft), bibliotheque:()=>library(draft,param)
    };
    board.innerHTML=(Object.hasOwn(routes,view)?routes[view]:routes.accueil)()+
      (view==='carnet'?'<details class="unlock-privacy"><summary>Mes données sur cet appareil</summary><div class="unlock-row">'+
        button('export','Exporter mon brouillon')+button('erase','Effacer ce brouillon')+'</div></details>':'');
    document.querySelectorAll('.unlock-nav a').forEach(a=>{
      if (a.hash==='#'+view) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
    });
    if (focus) { board.querySelector('h1')?.focus({preventScroll:true}); scrollTo(0,0); }
  }

  function startTrial({idea='',action='',zone='À classer',duration=5,personal=false,day,quest,source}={}) {
    preview={id:store.id(),idea,action,zone,duration,variant:'Starter',personal,day,quest,source};
    tryStep=idea?1:0;
    go('essai');
  }

  function saveEntry(collection,entry,draft,force=false) {
    if (!entry.action||!store.validSlot(entry.day,entry.time,entry.duration)) {
      status.textContent='Ajoute une action, une durée et un créneau valides.';
      return;
    }
    const clashes=store.overlaps(draft,entry);
    if (clashes.length&&!force) return showConflict(clashes,()=>saveEntry(collection,entry,store.read(),true));
    const previous=draft[collection][entry.id];
    if (update(d=>{d[collection][entry.id]={...d[collection][entry.id],...entry};},'Nouvelle heure, même mission.')) {
      lastMove=previous?{collection,previous,day:entry.day,time:entry.time,duration:entry.duration}:null;
      go('carte/'+entry.day);
    }
  }

  board.addEventListener('click', event=>{
    const control=event.target.closest('button[data-action]');
    if (!control) return;
    const {action,value}=control.dataset, draft=store.read(), [view,param]=route();
    if (action==='new-trial') return startTrial();
    if (action==='example-starter') return startTrial({idea:'Créer mon site',action:'Écrire les premières lignes de la page d’accueil',zone:'Travail',duration:5});
    if (action==='undo-move'&&lastMove) {
      const {collection,previous,day,time,duration}=lastMove;
      const now=draft[collection][previous.id];
      if (!now||now.doneAt||now.day!==day||now.time!==time||now.duration!==duration) {
        lastMove=null;
        status.textContent='Ce créneau a déjà changé depuis le déplacement.';
        return render(false);
      }
      if (update(d=>{d[collection][previous.id]={...d[collection][previous.id],day:previous.day,time:previous.time,duration:previous.duration};},'Le créneau précédent est de retour.')) {
        lastMove=null; go('carte/'+previous.day);
      }
      return;
    }
    if (action==='new-mission') return startTrial({personal:true,day:value||today()});
    if (action==='pick-card') {
      const [,idea,action,zone,duration]=cards[Number(value)];
      preview={...preview,idea,action,zone,duration}; tryStep=1; return render(true);
    }
    if (action==='trial-back') { tryStep=Math.max(0,tryStep-1); return render(true); }
    if (action==='slot') return chooseSlot(...value.split('T'),draft);
    if (action==='keep') return saveMission();
    if (action==='confirm-slot') { const confirm=pending; pending=null; return confirm?.(); }
    if (action==='month') { mode='month'; return go('carte/'+value); }
    if (action==='calendar-mode') { mode=value; return render(true); }
    if (action==='new-event') { const [day,kind]=value.split('|'); eventDraft={id:store.id(),day,kind}; return go('creneau/nouveau'); }
    if (action==='done') {
      if (update(d=>{d.missions[value].doneAt ||= today();},'★ Bien joué. Une petite victoire, et une vraie.')) render(true);
    }
    if (action==='workshop-step') {
      if (update(d=>{d.workshop.step=Math.max(0,Math.min(workshop.length-1,d.workshop.step+Number(value)));})) render(true);
    }
    if (action==='quest-mission') {
      if (list(draft.missions).filter(entry=>entry.source==='Atelier · Mission').length>=3) return;
      const quest=draft.workshop.answers[14]?.answer0;
      return startTrial({idea:quest,quest,source:'Atelier · Mission',personal:true});
    }
    if (action==='new-experiment') {
      const id=store.id();
      const mission=draft.missions[value];
      if (update(d=>{d.experiments[id]={id,phase:0,subject:mission?.idea||'',mission:mission?.id||'',observations:[]};})) go('protocols/'+id);
    }
    if (action==='observation-more') {
      const fields=Object.fromEntries(new FormData(control.form));
      if (update(d=>{d.experiments[param].observations.push({day:today(),...fields});},'Observation enregistrée.')) render(false);
    }
    if (action==='plan-experiment') return startTrial({idea:draft.experiments[value].next,action:draft.experiments[value].next,source:'Protocol',personal:true});
    if (action==='plan-review') return startTrial({idea:draft.reviews[value].next,action:draft.reviews[value].next,source:'Revue',personal:true});
    if (action==='reading-idea') {
      const note=control.parentElement.querySelector('textarea')?.value.trim()||draft.readings[value];
      if (!note) { status.textContent='Écris une idée avant de créer le Post-it.'; return; }
      const id=store.id();
      if (update(d=>{d.ideas[id]={id,text:note.slice(0,100),zone:'À classer'};d.workshop.step=0;},'Un onglet de moins dans ta tête.')) go('atelier');
    }
    if (action==='export') {
      const url=URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)],{type:'application/json'}));
      const a=document.createElement('a'); a.href=url; a.download='unlock-you-brouillon.json'; a.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
    if (action==='erase'&&window.confirm('Effacer le brouillon UNLOCK You de cet appareil ?')) {
      try { store.clear(); status.textContent='Brouillon effacé.'; go('accueil'); }
      catch { status.textContent='Le brouillon n’a pas pu être effacé.'; }
    }
  });

  board.addEventListener('submit',event=>{
    event.preventDefault();
    const target=event.target;
    const data=new FormData(target);
    const values=Object.fromEntries(Array.from(data,([name,value])=>[name,value.trim()]));
    const type=target.dataset.form, id=target.dataset.id;
    const [,param]=route(), draft=store.read();
    const nextRender = change => { if (update(change,'Enregistré sur cet appareil.')) render(false); };
    if (type==='idea') {
      if (!values.idea) return;
      preview={...preview,idea:values.idea,zone:values.zone,action:preview.action||values.idea};
      tryStep=1; return render(true);
    }
    if (type==='action') {
      if (!values.action) return;
      preview={...preview,...values,duration:Number(values.duration)};
      tryStep=2; return render(true);
    }
    if (type==='slot') return chooseSlot(values.day,values.time,draft);
    if (type==='jump-date') return go('carte/'+values.day);
    if (type==='move') {
      const entry=draft.missions[param];
      if (!entry||entry.doneAt) return;
      return saveEntry('missions',{...entry,...values,duration:Number(values.duration)},draft);
    }
    if (type==='event') {
      const original=draft.engagements[param]||eventDraft;
      const entry={...values,id:original?.id||store.id(),duration:Number(values.duration)};
      return saveEntry('engagements',entry,draft);
    }
    if (type==='observation') return nextRender(d=>{d.missions[param].observation=values.observation;});
    if (type==='idea-add') {
      if (!values.idea) return;
      const fresh=store.id();
      return nextRender(d=>{d.ideas[fresh]={id:fresh,text:values.idea,zone:'À classer'};});
    }
    if (type==='idea-edit') {
      if (!values.idea) return;
      return nextRender(d=>{d.ideas[id].text=values.idea;});
    }
    if (type==='idea-zone') return nextRender(d=>{d.ideas[id].zone=values.zone;});
    if (type==='priorities') {
      const picked=data.getAll('idea');
      if (picked.length>3) { status.textContent='Choisis trois priorités au maximum.'; return; }
      return nextRender(d=>{d.workshop.answers[6]={ids:picked};});
    }
    if (type==='workshop-save') return nextRender(d=>{d.workshop.answers[draft.workshop.step]=values;});
    if (type==='vision') return nextRender(d=>{(d.workshop.answers[5]??={})[target.dataset.zone]=values;});
    if (type==='reading') return nextRender(d=>{d.readings[param]=values.answer;});
    if (type==='review') {
      if (!values.advance&&!values.learn&&!values.next) { status.textContent='Écris au moins une observation ou ta prochaine action.'; return; }
      const reviewId=store.id();
      return nextRender(d=>{d.reviews[reviewId]={...values,id:reviewId,day:today()};});
    }
    if (type==='experiment') {
      const phase=draft.experiments[param].phase;
      if ((phase===0&&!values.subject)||(phase===1&&!values.test)) return;
      let nextId;
      const saved=update(d=>{
        const entry=d.experiments[param];
        if (entry.phase!==phase) return;
        if (phase===2) entry.observations.push({day:today(),...values});
        else Object.assign(entry,values);
        entry.phase++;
        if (phase===4&&['Ajuster','Retester'].includes(values.decision)) {
          nextId=store.id();
          d.experiments[nextId]={id:nextId,phase:0,previous:entry.id,subject:entry.subject,mission:entry.mission,
            situation:entry.review,hypothesis:entry.hypothesis,test:entry.next||entry.test,observations:[]};
        }
      },'Protocol enregistré.');
      if (saved) { if (nextId) go('protocols/'+nextId); else render(true); }
    }
  });

  board.addEventListener('input',event=>{
    const field=event.target;
    if (field.matches('[data-search]')) {
      const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
      const query=normalize(field.value).trim();
      const chapter=query.match(/^chapitre\s*(\d+)\b/);
      const tokens=(chapter?query.slice(chapter[0].length).trim():query).split(/\s+/);
      board.querySelectorAll('[data-reading]').forEach(card=>{
        const label=normalize(card.dataset.reading);
        card.hidden=Boolean(chapter&&!label.startsWith('chapitre '+Number(chapter[1])+' '))||!tokens.every(token=>label.includes(token));
      });
      return;
    }
    if (field.form?.hasAttribute('data-workshop')) {
      const values=Object.fromEntries(new FormData(field.form));
      update(d=>{d.workshop.answers[d.workshop.step]=values;});
    }
  });
  addEventListener('hashchange',()=>{pending=null; render(true);});
  addEventListener('storage',event=>{if((event.key===store.key||route()[0]==='accueil'&&event.key===WheelGame.storageKey)&&!board.querySelector('form:focus-within')) render();});
  render();
})();
