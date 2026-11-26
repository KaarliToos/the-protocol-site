(() => {
  const lumi = document.querySelector('.sleeping-lumi');
  const invitation = document.querySelector('.wake-invitation');
  if (!lumi || !invitation) return;
  const status = document.getElementById('wake-status');
  const title = document.getElementById('wake-title');
  const choices = document.getElementById('choice-title');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let taps = 0;
  let awake = false;
  function openInvitation() {
    if (invitation.open) return;
    invitation.returnValue = '';
    invitation.showModal();
    invitation.querySelector('.wake-quiz-link').focus();
  }
  lumi.addEventListener('click', () => {
    if (awake) return openInvitation();
    if (taps >= 4) return;
    taps++;
    if (taps < 4) status.textContent = ['Clique plus fort !', 'Encore plus fort !', 'Un dernier clic, plus fort !'][taps - 1];
    if (!reducedMotion.matches) {
      lumi.classList.remove('waking');
      requestAnimationFrame(() => requestAnimationFrame(() => lumi.classList.add('waking')));
    }
    if (taps < 4) return;
    setTimeout(() => {
      awake = true;
      lumi.classList.add('awake');
      lumi.dataset.noTranslate = '';
      lumi.setAttribute('aria-label', 'Ouvrir l’invitation de Lumi');
      title.textContent = 'Lumi est réveillée !';
      status.textContent = 'Clique sur Lumi pour rouvrir son invitation.';
      openInvitation();
    }, reducedMotion.matches ? 0 : 250);
  });
  invitation.addEventListener('close', () => {
    if (invitation.returnValue !== 'browse') return;
    choices.focus({preventScroll:true});
    choices.scrollIntoView({behavior: reducedMotion.matches ? 'instant' : 'smooth', block:'center'});
  });
})();
