(() => {
  const items = [
    ['👤', 'Mon profil', 'roue-x.html#profil', 'profile'],
    ['🧰', 'Boîte à outils', 'toolbox.html', 'tools'],
    ['🛍️', 'Boutique', 'shop2.html', 'shop'],
    ['📱', 'Mon application', 'applications.html', 'app'],
    ['📚', 'Livre', 'bibliotheque.html', 'book'],
    ['🧭', 'Guide THE PROTOCOL', 'guide.html', 'guide']
  ];
  const trigger = document.querySelector('.protocol-menu-trigger');
  if (!trigger) return;
  const siteRoot = trigger.closest('.protocol-header').dataset.siteRoot;
  const siteUrl = path => new URL(path, siteRoot).href;
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', 'protocol-site-menu');
  trigger.setAttribute('aria-haspopup', 'dialog');
  const drawer = document.createElement('dialog');
  drawer.id = 'protocol-site-menu';
  drawer.className = 'protocol-menu';
  drawer.setAttribute('aria-label', 'Menu');
  drawer.innerHTML = `<div class="protocol-menu-panel"><header><div class="protocol-menu-brand"><a href="${siteUrl('index.html')}"><span>THE</span> PROTOCOL</a><a href="${siteUrl('roue-x.html#profil')}" aria-label="× — Mon profil"><b>×</b></a></div><button class="protocol-menu-close" type="button" aria-label="Fermer le menu" autofocus>×</button></header><nav aria-label="Pages du site">${items.map(([icon,label,url,tone]) => `<a class="menu-${tone}" href="${siteUrl(url)}"><i aria-hidden="true">${icon}</i><span>${label}</span></a>`).join('')}</nav></div>`;
  document.body.append(drawer);
  drawer.addEventListener('close', () => {
    trigger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    trigger.focus();
  });
  trigger.addEventListener('click', event => {
    event.preventDefault();
    drawer.showModal();
    trigger.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
  });
  drawer.querySelector('.protocol-menu-close').addEventListener('click', () => drawer.close());
  drawer.addEventListener('click', event => {
    if (event.target === drawer || event.target.closest('a')) drawer.close();
  });
})();
