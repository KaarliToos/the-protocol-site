(() => {
  const catalog = document.querySelector('[data-shop2-catalog]');
  const { domains, forDomain } = Shop2Catalog;
  const requested = catalog.dataset.shop2Catalog === 'sommeil'
    ? 'sommeil' : new URLSearchParams(location.search).get('domain');
  if (!Object.hasOwn(domains,requested)) {
    catalog.insertAdjacentHTML('afterbegin','<p><a class="shop2-back" href="shop2.html">← Choisir un univers</a></p>');
    return;
  }
  catalog.dataset.shopTheme = requested;
  const info = domains[requested];
  const tracks = forDomain(requested);
  if (requested !== 'sommeil') document.title = info.name + ' — Shop 2 · THE PROTOCOL';

  function visual(art) {
    if (Number.isInteger(art)) {
      return '<span class="sleep-product-art" style="--product-x:'+(art%3*50)+'%;--product-y:'+(Math.floor(art/3)*50)+'%" aria-hidden="true"></span>';
    }
    return '<span class="sleep-product-symbol" aria-hidden="true">'+art+'</span>';
  }

  const shopUrl = requested === 'sommeil' ? 'shop2-sommeil.html' : 'shop2-univers.html?domain='+requested;
  const fiche = /^([a-z]+)-([1-3])$/.exec(new URLSearchParams(location.search).get('fiche') || '');
  const track = fiche && tracks.find(entry=>entry.id===fiche[1]);
  if (track && requested!=='sommeil') {
    const [title,description,,detail,art]=track.items[Number(fiche[2])-1];
    document.title=title+' — '+info.name+' · THE PROTOCOL';
    catalog.innerHTML='<a class="shop2-back" href="'+shopUrl+'#'+track.id+'">← '+track.title+'</a>'+
      '<article class="shop2-fiche"><div class="shop2-object-stage">'+visual(art)+'</div>'+
      '<div><p class="shop2-fiche-domain">'+info.name+'</p><h1>'+title+'</h1><p>'+description+'</p>'+
      '<h2>À propos</h2><p>'+detail+'</p><a class="shop2-back" href="'+shopUrl+'#'+track.id+'">Voir les autres fiches</a></div></article>';
    return;
  }

  function product([title,description,url,detail,art], index) {
    return '<article class="sleep-product"><div class="shop2-object-stage">'+
      '<a class="shop2-object-link" href="'+url+'" data-product="'+index+'" aria-label="Agrandir '+title+'">'+visual(art)+'</a></div>'+
      '<div class="sleep-product-text"><h3>'+title+'</h3><p>'+description+'</p></div>'+
      '<a class="sleep-product-information" href="'+url+'" data-product="'+index+'" aria-label="Information sur '+title+'">Information <span aria-hidden="true">↗</span></a>'+
      '</article>';
  }

  catalog.innerHTML = '<header class="shop2-catalog-heading">'+
    '<a class="shop2-category-back" href="shop2.html">‹ Tous les univers</a>'+
    '<h1>'+info.name+'</h1>'+
    '<a class="shop2-rewards-link" href="roue-x.html#recompenses">✦ Mes récompenses</a></header>'+
    '<nav class="shop2-tracks" aria-label="Rayons de la boutique">'+tracks.map(({id,title,icon})=>
      '<a class="shop2-track track-'+id+'" aria-controls="'+id+'" href="#'+id+'"><span class="shop2-icon" aria-hidden="true">'+icon+'</span>'+title+'</a>'
    ).join('')+'</nav>'+
    tracks.map(({id,title,items})=>'<section class="sleep-catalog track-'+id+'" id="'+id+'" aria-labelledby="'+id+'-title" hidden>'+
      '<h2 id="'+id+'-title" tabindex="-1">'+title+'</h2><div class="sleep-product-grid">'+items.map(product).join('')+'</div></section>'
    ).join('')+
    '<footer class="shop2-catalog-footer"><img src="assets/'+info.image+'" alt="'+info.name+' — THE PROTOCOL" width="600" height="338" loading="lazy" decoding="async">'+
      '<a class="shop2-back" href="shop2.html">← Toutes les catégories</a></footer>'+
    '<dialog class="shop2-information" aria-labelledby="shop2-information-title">'+
      '<form method="dialog"><button class="shop2-info-close" aria-label="Fermer les informations" autofocus>×</button></form>'+
      '<div class="shop2-info-inner"><h2 id="shop2-information-title"></h2>'+
      '<div class="shop2-object-stage shop2-object-preview"></div>'+
      '<section class="shop2-preview-section"><h3>À propos</h3><p></p><a class="shop2-info-open">Ouvrir la fiche →</a></section>'+
      '<section class="shop2-preview-section"><h3>Dans ce rayon</h3><nav class="shop2-preview-related" aria-label="Objets du rayon"></nav></section>'+
      '</div></dialog>';

  const dialog = catalog.querySelector('dialog');
  const navigation = catalog.querySelector('.shop2-tracks');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let activeId;
  let opener;

  function show(reveal = false, focus = false) {
    const id = location.hash.slice(1);
    activeId = tracks.some(track => track.id === id) ? id : tracks[0].id;
    for (const track of tracks) {
      const selected = track.id === activeId;
      const tab = navigation.querySelector('a[href="#'+track.id+'"]');
      if (selected) tab.setAttribute('aria-current','true');
      else tab.removeAttribute('aria-current');
      document.getElementById(track.id).hidden = !selected;
    }
    if (!reveal) return;
    const heading = document.getElementById(activeId+'-title');
    if (focus) heading.focus({preventScroll:true});
    const area = heading.getBoundingClientRect();
    if (area.top < 0 || area.bottom > innerHeight) {
      heading.scrollIntoView({block:'start',behavior:focus && !reducedMotion.matches ? 'smooth' : 'instant'});
    }
  }

  catalog.addEventListener('click', event => {
    if (event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a');
    if (!link) return;
    if (navigation.contains(link)) {
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null,'',link.hash);
      show(true,true);
    } else if (link.hasAttribute('data-product') && typeof dialog.showModal === 'function') {
      event.preventDefault();
      const items = tracks.find(track => track.id===activeId).items;
      const index = Number(link.dataset.product);
      const [title,,url,detail,art] = items[index];
      if (!dialog.open) opener = link;
      dialog.querySelector('h2').textContent = title;
      dialog.querySelector('.shop2-object-preview').innerHTML = visual(art);
      dialog.querySelector('p').textContent = detail;
      dialog.querySelector('.shop2-info-open').href = url;
      dialog.querySelector('.shop2-preview-related').innerHTML = items.map(([name,,target], i) =>
        i === index ? '' : '<a href="'+target+'" data-product="'+i+'">'+name+'</a>'
      ).join('');
      if (!dialog.open) dialog.showModal();
      dialog.querySelector('.shop2-info-inner').scrollTop = 0;
      dialog.querySelector('.shop2-info-close').focus({preventScroll:true});
    }
  });
  dialog.addEventListener('click', event => { if (event.target===dialog) dialog.close(); });
  dialog.addEventListener('close', () => opener?.focus({preventScroll:true}));
  addEventListener('hashchange', () => show(Boolean(location.hash)));
  addEventListener('popstate', () => show(Boolean(location.hash)));
  show(Boolean(location.hash));
})();
