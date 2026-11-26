(() => {
  'use strict';
  const key = 'copy20261120-lumi-profile-v1';
  const t = (fr, en, hu = fr) => ({ en, hu }[document.documentElement.lang] || fr);
  const home = document.getElementById('home-lumi');
  let welcomeStep = 0;
  const lastWelcomeStep = 3;
  let opener = null, previousOverflow = '';
  const read = () => { try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch { return {}; } };
  const dialog = document.createElement('dialog');
  dialog.className = 'profile-popup';
  dialog.dataset.noTranslate = '';
  dialog.innerHTML = '<button type="button" class="popup-close">✕</button><iframe title="Profil avec Lumi" src="about:blank"></iframe>';
  const frame = dialog.querySelector('iframe');
  document.body.append(dialog);
  function labels() {
    dialog.setAttribute('aria-label', t('Ton profil avec Lumi', 'Your profile with Lumi', 'Profilod Lumival'));
    frame.title = dialog.getAttribute('aria-label');
    dialog.querySelector('button').setAttribute('aria-label', t('Fermer le profil', 'Close profile', 'Profil bezárása'));
  }
  function updateWelcome(animate = false) {
    if (!home) return;
    const slides = [
      [t("Salut toi ! Moi, c'est Lumi ! 👑✨", 'Hey you! I’m Lumi! 👑✨', 'Szia! Lumi vagyok! 👑✨'),
        t('Je serai ton compagnon dans cette nouvelle aventure.', 'I’ll be your companion on this new adventure.', 'Társad leszek ebben az új kalandban.'),
        t('Prêt à découvrir ton potentiel ?', 'Ready to discover your potential?', 'Készen állsz felfedezni a benned rejlő lehetőségeket?')],
      [t('🌍 Explore tes 5 univers.', '🌍 Explore your 5 worlds.', '🌍 Fedezd fel az öt világodat.'),
        t('Ma mission ? T’aider à mieux te comprendre, à apprendre et à évoluer chaque jour.',
          'My mission? To help you understand yourself, learn and grow every day.',
          'A küldetésem? Segítek megérteni magad, tanulni és fejlődni minden nap.'),
        t('Découvre des outils et des expériences pour avancer.', 'Discover tools and experiences to help you grow.', 'Fedezz fel eszközöket és élményeket a fejlődéshez.')],
      [t('🎮 Crée ton profil', '🎮 Create your profile', '🎮 Készíts profilt'),
        t('Personnalise ton aventure, découvre ton potentiel et suis ton évolution.',
          'Make the adventure yours, discover your potential and track your progress.',
          'Alakítsd a kalandod, fedezd fel a lehetőségeidet és kövesd a fejlődésed.'),
        t('Tu peux aussi explorer le site sans compte.', 'You can also explore the site without an account.', 'Fiók nélkül is felfedezheted az oldalt.')],
      [t('🛍️ Découvre la boutique', '🛍️ Discover the shop', '🛍️ Fedezd fel a boltot'),
        t('Tu y trouveras des ressources pour apprendre, t’équiper et évoluer.',
          'Find resources to learn, get equipped and grow.',
          'Itt tanulhatsz, felszerelést találhatsz és fejlődhetsz.'),
        t('L’aventure commence ici. À toi de choisir comment jouer !',
          'The adventure starts here. You choose how to play!',
          'Itt kezdődik a kaland. Te döntöd el, hogyan játszol!')],
    ];
    const [title, copy, invitation] = slides[welcomeStep];
    const lastStep = welcomeStep === lastWelcomeStep;
    const bubble = home.querySelector('.welcome-dialog');
    bubble.dataset.step = String(welcomeStep + 1);
    home.querySelector('.lumi-eyebrow').textContent = t('Clique sur moi pour commencer', 'Tap me to get started', 'Kattints rám a kezdéshez');
    bubble.querySelector('.lumi-slide-title').textContent = title;
    LumiDialogue.reveal(bubble.querySelector('.lumi-slide-copy'), copy, animate);
    const invitationLine = bubble.querySelector('.lumi-slide-invitation');
    invitationLine.textContent = invitation || '';
    invitationLine.hidden = !invitation;
    const message = bubble.querySelector('.welcome-message');
    message.disabled = lastStep;
    message.setAttribute('aria-label', [title,copy,invitation].filter(Boolean).join(' '));
    if (lastStep) message.removeAttribute('aria-description');
    else message.setAttribute('aria-description', t('Activer pour continuer', 'Activate to continue', 'Aktiváld a folytatáshoz'));
    const progress = LumiDialogue.dots(slides.length, welcomeStep,
      t('Étape ', 'Step ', 'Lépés ') + (welcomeStep + 1) + ' / ' + slides.length);
    bubble.querySelector('.lumi-home-progress').replaceChildren(progress);
    bubble.querySelector('.lumi-dialogue-controls').hidden = lastStep;
    bubble.querySelector('.lumi-skip').textContent = t('Passer', 'Skip', 'Kihagyás');
    bubble.querySelector('.lumi-next').textContent = t('Suivant →', 'Next →', 'Tovább →');
    bubble.querySelector('.welcome-mobile').textContent = t('Explorer librement', 'Explore freely', 'Szabad felfedezés');
    bubble.querySelector('.welcome-start').textContent = t('Créer mon profil', 'Create my profile', 'Profil létrehozása');
    bubble.querySelector('.welcome-actions').hidden = !lastStep;
    bubble.querySelector('.lumi-close').setAttribute('aria-label', t('Fermer la bulle de Lumi', 'Close Lumi’s bubble', 'Lumi buborékának bezárása'));
  }

  function open(source) {
    if (read().done) {
      location.href = 'mon-profil.html';
      return;
    }
    if (dialog.open) return;
    opener = source instanceof HTMLElement ? source : document.activeElement;
    previousOverflow = document.body.style.overflow;
    const lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
    frame.src = 'profil-lumi.html?embed=1&lang=' + lang + '&theme=' + (document.documentElement.dataset.theme || 'light');
    labels(); dialog.showModal(); document.body.style.overflow = 'hidden';
  }
  function close() { if (dialog.open) dialog.close(); }
  dialog.querySelector('button').onclick = close;
  dialog.addEventListener('click', e => {
    const r = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) close();
  });
  dialog.addEventListener('close', () => {
    document.body.style.overflow = previousOverflow;
    updateWelcome();
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  });
  window.addEventListener('message', e => {
    if (e.source !== frame.contentWindow || e.origin !== location.origin) return;
    if (e.data?.type === 'lumi-profile-close') close();
  });
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button > 0) return;
    const trigger = e.target.closest('[data-profile-open],a[href]');
    if (!trigger || trigger.hasAttribute('data-profile-page')) return;
    if (!trigger.hasAttribute('data-profile-open')) {
      const url = new URL(trigger.href, location.href);
      if (url.origin !== location.origin || !url.pathname.endsWith('/profil-lumi.html') || trigger.target === '_blank') return;
    }
    e.preventDefault(); open(trigger);
  });
  if (home) {
    home.dataset.noTranslate = '';
    home.innerHTML = `<section class="welcome-lumi">
      <section id="lumi-welcome" class="welcome-dialog" aria-label="Bienvenue avec Lumi" hidden>
        <button type="button" class="lumi-close">×</button>
        <button type="button" class="welcome-message">
          <strong class="lumi-slide-title"></strong>
          <span class="lumi-slide-copy"></span>
          <strong class="lumi-slide-invitation" hidden></strong>
        </button>
        <div class="lumi-home-progress"></div>
        <div class="lumi-dialogue-controls">
          <button type="button" class="lumi-skip"></button>
          <button type="button" class="lumi-next"></button>
        </div>
        <div class="welcome-actions" hidden>
          <a class="welcome-start" href="roue-x.html#profil"></a>
          <a class="welcome-mobile" href="explorer.html"></a>
        </div>
      </section>
      <button class="lumi-launch" type="button" aria-controls="lumi-welcome" aria-expanded="false">
        <span class="welcome-character" aria-hidden="true">${window.profileLumiAvatar ?? ''}</span>
        <span class="lumi-eyebrow"></span>
      </button>
    </section>`;

    const launch = home.querySelector('.lumi-launch');
    const bubble = home.querySelector('.welcome-dialog');
    const message = home.querySelector('.welcome-message');
    const avatar = home.querySelector('.lumi-avatar');
    const moods = ['encouraging', 'celebrating', 'happy', 'thinking'];
    let moodIndex = 0;
    function changeMood() {
      if (window.lumi && avatar) avatar.innerHTML = window.lumi(moods[moodIndex++ % moods.length]);
    }
    function showStep(index) {
      welcomeStep = index;
      changeMood();
      updateWelcome(true);
    }
    function closeWelcome() {
      bubble.hidden = true;
      launch.setAttribute('aria-expanded', 'false');
      launch.focus({preventScroll:true});
    }
    function advance() {
      if (welcomeStep === lastWelcomeStep) return;
      showStep(welcomeStep + 1);
      (message.disabled ? home.querySelector('.welcome-start') : message).focus({preventScroll:true});
    }
    launch.addEventListener('mouseenter', changeMood);
    launch.addEventListener('click', () => {
      if (!bubble.hidden) return advance();
      showStep(0);
      bubble.hidden = false;
      launch.setAttribute('aria-expanded', 'true');
      message.focus({preventScroll:true});
    });
    message.addEventListener('click', advance);
    bubble.querySelector('.lumi-next').addEventListener('click', advance);
    bubble.querySelector('.lumi-skip').addEventListener('click', () => {
      showStep(lastWelcomeStep);
      home.querySelector('.welcome-start').focus({preventScroll:true});
    });
    bubble.querySelector('.lumi-close').addEventListener('click', closeWelcome);
    home.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !bubble.hidden) {
        event.preventDefault();
        closeWelcome();
      }
    });
    home.classList.add('lumi-arrived');
  }
  if (document.body.dataset.page === 'profil') {
    const entry = document.createElement('a');
    entry.href = 'profil-lumi.html'; entry.className = 'profile-entry'; entry.dataset.noTranslate = '';
    const update = () => { entry.textContent = t('✨ Mes repères personnels avec Lumi →', '✨ My personal insights with Lumi →', '✨ Személyes adataim Lumival →'); };
    document.getElementById('experience-root').prepend(entry); update();
    new MutationObserver(update).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  window.ProtocolProfile = { open, close };
  labels(); updateWelcome();
  new MutationObserver(() => { labels(); updateWelcome(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
