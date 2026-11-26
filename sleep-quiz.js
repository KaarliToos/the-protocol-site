(()=>{'use strict';
const $=id=>document.getElementById(id),dialog=$('quiz'),content=$('quiz-content');
const questions=[
 {label:'🌙 Sommeil',title:'En général, tu dors combien de temps ?',mood:'thinking',answers:[['🕯️','Moins de 6 heures',2],['🌗','Entre 6 et 7 heures',5],['🌙','Entre 7 et 9 heures',9],['🛌','Plus de 9 heures',7]]},
 {label:'⏰ Réveils',title:'Tu te réveilles pendant la nuit ?',mood:'calm',answers:[['😴','Jamais ou presque',9],['🌜','Parfois',7],['👀','Souvent',4],['🔁','Presque toutes les nuits',2]]},
 {label:'🕯️ Habitudes du soir',title:'Ton dernier moment avant de dormir ?',mood:'encouraging',answers:[['📖','Un moment calme',9],['📱','Encore un peu d’écran',4],['🧠','Je cogite beaucoup',3],['🎲','Ça change chaque soir',5]]},
 {label:'🔋 Énergie',title:'Le matin, tu te sens comment ?',mood:'happy',answers:[['☀️','Reposé·e et prêt·e',9],['🌤️','Ça va après un moment',7],['🥱','Encore fatigué·e',4],['🪫','Vraiment à plat',2]]}
];
const products=[
 {id:'masque',name:'😴 Masque de sommeil',text:'Une piste si la lumière te gêne. Cherche un masque confortable, sans pression sur les yeux.'},
 {id:'lumiere',name:'☀️ Lumière du matin',text:'Commence par la lumière naturelle le matin. Une lampe de luminothérapie demande de vérifier les précautions d’utilisation avec un professionnel ; le quiz ne permet pas de la prescrire.'},
 {id:'oreiller',name:'🛏️ Oreiller',text:'Le confort dépend de ta position et de tes préférences. Vérifie les dimensions et les possibilités de retour avant de choisir.'},
 {id:'bouchons',name:'🔇 Bouchons d’oreille',text:'Une option si le bruit te gêne, à utiliser selon la notice. Assure-toi de pouvoir percevoir les alarmes importantes.'},
 {id:'routine',name:'🌿 Routine apaisante',text:'Un livre, une respiration douce ou une lumière tamisée peuvent suffire. Une brume parfumée reste facultative et peut ne pas convenir aux personnes sensibles aux parfums.'},
 {id:'gourde',name:'💧 Gourde',text:'Un accessoire pratique pour la journée. Ce quiz ne permet pas de conclure que tu dois boire davantage avant de dormir.'}
];
let step=-1,answers=[null,null,null,null],opener=null,analysisTimer=null,invited=false;
$('lumi-invite').innerHTML=lumi('happy');
function header(title,message,mood='happy'){return `<div class="quiz-heading"><button type="button" class="avatar quiz-lumi" aria-label="Lumi : changer d’expression">${lumi(mood)}</button>${message ? `<p>${message}</p>` : ''}<h2 id="quiz-title" tabindex="-1">${title}</h2></div>`}
let expressionIndex = 0;
const playfulMoods = ['encouraging', 'celebrating', 'thinking', 'focused', 'calm', 'happy', 'sleeping'];
function changeQuizExpression(button) {
  button.innerHTML = lumi(playfulMoods[expressionIndex++ % playfulMoods.length]);
}
content.addEventListener('pointerover', event => {
  const button = event.target.closest('.quiz-lumi');
  if (button && !button.contains(event.relatedTarget)) changeQuizExpression(button);
});
content.addEventListener('focusin', event => {
  const button = event.target.closest('.quiz-lumi');
  if (button) changeQuizExpression(button);
});
content.addEventListener('click', event => {
  const button = event.target.closest('.quiz-lumi');
  if (button) changeQuizExpression(button);
});
function intro(){step=-1;content.innerHTML=header('Découvre le quiz du Sommeil', '')+'<div class="actions"><button class="secondary" data-action="close">Plus tard</button><button class="primary" data-action="start">Commencer le quiz →</button></div>'}
function open(){if(dialog.open)return;invited=true;opener=document.activeElement;intro();dialog.showModal();document.body.style.overflow='hidden'}
function close(){clearTimeout(analysisTimer);dialog.close();document.body.style.overflow='';if(opener?.isConnected)opener.focus()}
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',open));$('lumi-invite').onclick=open;dialog.querySelector('.close').onclick=close;dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.addEventListener('click',e=>{if(e.target===dialog)close()});
function renderQuestion(){const q=questions[step];content.innerHTML=`<div class="question-screen"><p class="question-label">${q.label} · ${step+1} / 4</p><progress value="${step}" max="4" aria-label="Progression du quiz"></progress>${header(q.title,['Chaque réponse compte ✨\nChoisis ce qui te ressemble.','Aucune réponse parfaite 🌱\nOn observe, simplement.','Le soir, chacun son rythme 🌙\nEt toi ?','Dernière question 🎉\nComment démarre ta journée ?'][step],q.mood)}<div class="answers" role="group" aria-label="Choisis une réponse">${q.answers.map((a,i)=>`<button class="answer" data-answer="${i}" aria-pressed="${answers[step]===i}"><span class="emoji" aria-hidden="true">${a[0]}</span>${a[1]}</button>`).join('')}</div><div class="actions"><button class="secondary" data-action="back">← Retour</button><button class="primary" data-action="next" ${answers[step]===null?'disabled':''}>${step===3?'Voir mon résultat ✨':'Suivant →'}</button></div></div>`;content.querySelector('h2').focus()}
content.onclick=e=>{const answer=e.target.closest('[data-answer]');if(answer){answers[step]=Number(answer.dataset.answer);content.querySelectorAll('[data-answer]').forEach(b=>b.setAttribute('aria-pressed',String(b===answer)));content.querySelector('[data-action=next]').disabled=false;return}const action=e.target.closest('[data-action]')?.dataset.action;if(action==='close')close();if(action==='start'){step=0;renderQuestion()}if(action==='back'){if(step>0){step--;renderQuestion()}else intro()}if(action==='next'&&answers[step]!==null){if(step<3){step++;renderQuestion()}else{content.innerHTML=header('Lumi prépare ton bilan…','Tes réponses donnent des pistes 🧠\nJe rassemble tout ça.','thinking');analysisTimer=setTimeout(()=>{showResult();close();$('result').scrollIntoView({behavior:'smooth'});$('result').focus()},1000)}}};
function getResult(){const scores=questions.map((q,i)=>q.answers[answers[i]][2]);let tips=[];if(answers[0]<2)tips.push(['🌙 Préserver ton temps de repos','Essaie de réserver une plage de sommeil plus longue, en gardant des horaires réguliers.']);if(answers[1]>1)tips.push(['🛏️ Observer tes réveils','Note ce qui t’a réveillé : bruit, lumière, inconfort… Cela aide à choisir une action adaptée.']);if(answers[2]===1)tips.push(['📱 Préparer une pause écran','Essaie un moment calme, sans lumière intense, avant le coucher.']);if(answers[2]===2)tips.push(['📝 Déposer tes pensées','Écris ce qui te préoccupe et la prochaine petite action, puis laisse le carnet pour demain.']);if(answers[2]===3)tips.push(['📅 Un repère régulier','Choisis un petit rituel que tu peux retrouver chaque soir.']);if(!tips.length)tips.push(['🌱 Garder ce qui te fait du bien','Conserve tes repères actuels et observe comment tu te sens au fil des jours.']);tips.push(['🌿 Un environnement agréable','Une chambre calme, sombre et confortablement fraîche peut aider à préparer le repos.']);return {scores,score:Math.round(scores.reduce((a,b)=>a+b,0)/4*10)/10,tips:tips.slice(0,3),focus:answers[2]>0?'routine':answers[1]>1?'masque':'oreiller'}}
function showResult(){const r=getResult(),labels=['Durée déclarée','Réveils déclarés','Habitudes du soir','Énergie ressentie'];$('result').hidden=false;renderUpgrade();$('result').innerHTML=`<p class="eyebrow">TON PETIT BILAN</p><h2>Comprendre tes réponses 🌈</h2><div class="result-grid"><div class="result-card"><div class="score" style="--score:${r.score*10}%"><strong>${r.score.toLocaleString('fr-FR')}</strong><small>/ 10</small></div><p class="note">Repère ludique calculé à partir de ces quatre réponses. Ce score n’est pas un test médical validé.</p>${r.scores.map((v,i)=>`<div class="metric"><b>${labels[i]} <span>${v}/10</span></b><progress value="${v}" max="10" aria-label="${labels[i]}"></progress><small>${questions[i].answers[answers[i]][1]}</small></div>`).join('')}</div><div class="result-card"><h3>Tes prochains petits pas ✨</h3>${r.tips.map(t=>`<div class="tip"><b>${t[0]}</b><p>${t[1]}</p></div>`).join('')}<p class="note">${answers[3]>=2||answers[1]>=2?'Si la fatigue ou les réveils persistent, ou si tu ronfles avec des pauses respiratoires, parles-en à un professionnel de santé. Un accessoire ne remplace pas ce bilan.':'Ce bilan reflète ton ressenti du moment et ne mesure pas la qualité de ton sommeil.'}</p></div></div><div class="actions"><a class="primary" href="#sleep-solutions" id="see-selection">Explorer mes recommandations →</a><button class="secondary" id="retry">Refaire le quiz</button></div>`;decorateResult(r);$('retry').onclick=()=>{answers=[null,null,null,null];open()};$('shop-intro').textContent=r.focus==='routine'?'Ta piste principale : une routine apaisante. Commence par un geste simple ; les accessoires sont facultatifs.':r.focus==='masque'?'Ta piste principale : observer ton environnement. Un masque ou des bouchons sont des options seulement si la lumière ou le bruit te gênent.':'Ta piste principale : conserver tes repères et choisir le confort qui te convient.';$('see-selection').onclick=()=>showProduct(r.focus,false);try{if(!new URLSearchParams(location.search).has('preview'))localStorage.setItem('copy20261120-sleep-quiz-v1',JSON.stringify({answers,date:new Date().toISOString()}))}catch{}}

function decorateResult(result) {
  const section = $('result');
  const detail = section.querySelector('.result-grid');
  detail.id = 'sleep-response-details';
  detail.hidden = true;
  section.querySelector('h2').textContent = 'Ton résultat sommeil 🌙';
  const overview = document.createElement('div');
  overview.className = 'sleep-result-overview';
  overview.innerHTML = `<strong>${result.score.toLocaleString('fr-FR')}<small> / 10</small></strong><p>Ton repère de jeu, à partir de tes quatre réponses.</p><button type="button" class="primary" aria-expanded="false" aria-controls="sleep-response-details">Comprendre mes réponses ↓</button>`;
  detail.before(overview);
  overview.querySelector('button').onclick = event => {
    detail.hidden = !detail.hidden;
    event.currentTarget.setAttribute('aria-expanded', String(!detail.hidden));
    event.currentTarget.textContent = detail.hidden ? 'Comprendre mes réponses ↓' : 'Masquer les explications ↑';
  };
}

function renderUpgrade() {
  let section = document.getElementById('sleep-upgrade');
  if (!section) {
    section = document.createElement('section');
    section.id = 'sleep-upgrade';
    document.querySelector('main > footer').before(section);
  }
  const routineFirst = answers[2] !== null && answers[2] > 0;
  section.innerHTML = `<div class="action-lumi sleep-lumi-react" role="img" aria-label="Lumi t’encourage">${lumi('encouraging')}</div><div class="section-head"><h2>Et maintenant, on passe à l’action ? 🚀</h2><p>${routineFirst ? 'Commence par un rituel du soir qui te ressemble.' : 'Choisis une piste pour accompagner tes prochaines nuits.'}</p></div>
    <div class="upgrade-grid">
      <a class="upgrade-card upgrade-learn" href="bibliotheque.html?domain=sommeil"><span aria-hidden="true">📖</span><h3>Comprendre</h3><p>Des livres et guides pour explorer tes habitudes de sommeil.</p><b>Explorer les guides →</b></a>
      <a class="upgrade-card upgrade-tools" href="toolbox.html?domain=sommeil"><span aria-hidden="true">🌙</span><h3>Essayer un outil</h3><p>Prépare une routine, prends une pause ou note tes observations.</p><b>Ouvrir les outils →</b></a>
      <a class="upgrade-card upgrade-days" href="programme.html?domain=sommeil"><span aria-hidden="true">🌱</span><h3>Installer une habitude</h3><p>Avance à ton rythme avec le parcours de 31 jours.</p><b>Découvrir le parcours →</b></a>
      <a class="upgrade-card upgrade-shop" href="#shop"><span aria-hidden="true">🛍️</span><h3>S’équiper</h3><p>Explore les accessoires de confort selon tes préférences.</p><b>Voir la sélection →</b></a>
    </div>`;
}

function showProduct(id,scroll=true){const p=products.find(p=>p.id===id);if(!p)return;$('product-detail').hidden=false;$('product-detail').innerHTML=`<h3>${p.name}</h3><p>${p.text}</p><a class="primary" href="shop-domaine.html?domain=sommeil">Voir le catalogue sommeil →</a>`;if(scroll){$('product-detail').scrollIntoView({behavior:'smooth'});$('product-detail').focus()}}
$('product-spots').innerHTML=products.map(p=>`<button class="spot product-spot" data-product="${p.id}" aria-label="Découvrir : ${p.name}"></button>`).join('');const mobile=document.createElement('div');mobile.className='product-mobile';mobile.innerHTML=products.map(p=>`<button data-product="${p.id}">${p.name}</button>`).join('');document.querySelector('.shop-art').after(mobile);document.addEventListener('click',e=>{const b=e.target.closest('[data-product]');if(b)showProduct(b.dataset.product)});
try{const saved=JSON.parse(localStorage.getItem('copy20261120-sleep-quiz-v1')||'null');if(saved&&Array.isArray(saved.answers)&&saved.answers.length===4&&saved.answers.every(a=>Number.isInteger(a)&&a>=0&&a<4)){answers=saved.answers;showResult();invited=true}}catch{}
let heroMood = 0;
const moods = ['encouraging', 'celebrating', 'thinking', 'happy', 'calm'];
function animateLumi(button) { button.innerHTML = lumi(moods[heroMood++ % moods.length]); }
const heroLumi = $('lumi-invite');
heroLumi.addEventListener('pointerenter', () => animateLumi(heroLumi));
heroLumi.addEventListener('focus', () => animateLumi(heroLumi));
document.querySelectorAll('.sleep-solutions .sleep-lumi-react').forEach(button => {
  button.innerHTML = lumi('happy');
  button.addEventListener('pointerenter', () => animateLumi(button));
  button.addEventListener('click', () => { animateLumi(button); document.querySelector('.sleep-solutions > p').textContent = 'Un petit outil ou un rituel qui te ressemble 🌱 Tu choisis ton prochain pas.'; });
});
if (!$('sleep-upgrade')) renderUpgrade();
})();
