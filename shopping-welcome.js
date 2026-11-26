(() => {
  'use strict';
  const root = document.getElementById('experience-root');
  if (!root || root.querySelector('.shopping-welcome')) return;
  const domain = new URLSearchParams(location.search).get('domain');
  const valid = ['sommeil', 'nutrition', 'mental', 'routine', 'performance'].includes(domain);
  const query = valid ? '?domain=' + domain : '';
  const selection = root.querySelector('#shop-picks, .domain-choices, .exp-content') || root;
  if (!selection.id || selection === root) selection.id = selection === root ? 'experience-root' : 'shopping-selection';
  selection.tabIndex = -1;
  const section = document.createElement('section');
  section.className = 'shopping-welcome';
  section.setAttribute('aria-label', 'Apprends. Équipe-toi. Évolue.');
  section.innerHTML = `<img src="assets/shopping-welcome.png" width="1448" height="1086" alt="Apprends. Équipe-toi. Évolue. Trouve la bonne ressource selon ton besoin."><a class="shopping-welcome-brand" href="index.html#domaines" aria-label="THE PROTOCOL : retour à l’accueil"></a><a class="shopping-welcome-link welcome-learn" href="apprendre.html${query}" aria-label="Apprendre : guides et mini-leçons"></a><a class="shopping-welcome-link welcome-equip" href="#${selection.id}" aria-label="S’équiper : explorer la sélection"></a><a class="shopping-welcome-link welcome-boost" href="programme.html${query}" aria-label="Booster : découvrir le parcours 31 jours"></a>`;
  section.querySelector('.welcome-equip').addEventListener('click', () => selection.focus({ preventScroll: true }));
  root.prepend(section);
})();
