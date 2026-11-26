(() => {
  if (new URLSearchParams(location.search).has('embed')) return;
  const siteRoot = new URL('./', document.currentScript.src);
  const header = document.createElement('header');
  header.className = 'protocol-header';
  header.dataset.noTranslate = '';
  header.dataset.siteRoot = siteRoot.href;
  header.innerHTML = `
    <div class="protocol-header-left">
      <div class="protocol-identity">
        <a class="protocol-wordmark" href="${new URL("index.html", siteRoot)}"><span>THE</span> PROTOCOL</a>
        <a class="protocol-spark" href="${new URL("roue-x.html#profil", siteRoot)}" aria-label="× — Mon profil et ma Roue de Vie">×</a>
      </div>
    </div>
    <div class="protocol-actions">
      <div class="protocol-toolbar">
        <button class="protocol-menu-trigger" type="button" aria-label="Ouvrir le menu"><span aria-hidden="true">•••</span><span class="protocol-menu-label">Menu</span></button>
      </div>
    </div>`;
  const home = document.querySelector('.earth-hero');
  if (home) header.classList.add('protocol-header-hero');
  const wheel = document.querySelector('.wheel-topbar');
  if (wheel) {
    const level = wheel.querySelector('#wheel-controls');
    if (level) header.querySelector('.protocol-header-left').append(level);
    wheel.hidden = true;
    wheel.classList.add('protocol-replaced');
  }
  const legacySelectors = [
    '.hero-brand', '.hero-menu-link', '.menu-return', '.shop2-brand', '.score-brand',
    '.shop-wordmark', '.guide-brand', '.calendar-logo', '.creatine-brand', '.exp-brand',
    '.sleep-logo', '.protocol-home-mark', '.logo[data-a="tab"]'
  ];
  document.querySelectorAll(legacySelectors.join(',')).forEach(item => {
    item.hidden = true;
    item.classList.add('protocol-replaced');
  });
  const spacer = document.createElement('div');
  spacer.className = 'protocol-header-spacer';
  spacer.setAttribute('aria-hidden', 'true');
  document.documentElement.classList.add('has-protocol-navigation');
  document.body.classList.add('has-protocol-header');
  if (location.pathname.startsWith(new URL('sleep-saver/', siteRoot).pathname)) {
    document.body.classList.add('protocol-sleep-saver');
  }
  document.body.prepend(header, spacer);
  new ResizeObserver(([entry]) => {
    const height = Math.ceil(entry.borderBoxSize?.[0]?.blockSize ?? header.offsetHeight);
    document.documentElement.style.setProperty('--protocol-header-offset', height + 'px');
  }).observe(header);
})();
