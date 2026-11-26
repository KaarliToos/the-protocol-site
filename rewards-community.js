window.RewardsCommunity = (() => {
  const profiles = {
    tiktok: 'charlesd5739',
    instagram: 'the_protocol_x'
  };
  const tiktokUrl = 'https://www.tiktok.com/@' + profiles.tiktok;
  const instagramUrl = 'https://www.instagram.com/' + profiles.instagram + '/';

  function link(url, title, handle, style) {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.className = 'tile community-link ' + style;
    const platform = document.createElement('strong');
    platform.textContent = title;
    const account = document.createElement('small');
    account.textContent = '@' + handle + ' ↗';
    anchor.append(platform, account);
    return anchor;
  }

  function mount(section, L) {
    const links = section.querySelector('.community-links');
    links.append(
      link(tiktokUrl,'TikTok',profiles.tiktok,'community-tiktok'),
      link(instagramUrl,'Instagram',profiles.instagram,'community-instagram')
    );
    const button = section.querySelector('button');
    const player = section.querySelector('.community-player');
    button.addEventListener('click', () => {
      const visible = player.hidden;
      player.hidden = !visible;
      button.setAttribute('aria-expanded',String(visible));
      button.textContent = visible
        ? L('Masquer les vidéos TikTok','Hide TikTok videos','TikTok-videók elrejtése')
        : L('Afficher les vidéos TikTok','Show TikTok videos','TikTok-videók megjelenítése');

      if (!visible) {
        player.replaceChildren();
        return;
      }
      const frame = document.createElement('iframe');
      frame.title = L('Vidéos TikTok de @','TikTok videos from @','@') + profiles.tiktok;
      frame.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox');
      frame.referrerPolicy = 'no-referrer';
      frame.allow = 'autoplay; fullscreen';
      frame.srcdoc = '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
        '<style>body{margin:0;background:white;font:16px system-ui}blockquote{margin:0 auto}</style>'+
        '<blockquote class="tiktok-embed" cite="'+tiktokUrl+'" data-unique-id="'+profiles.tiktok+'" data-embed-type="creator" style="max-width:720px;min-width:min(288px,100%)">'+
        '<section><a target="_blank" rel="noopener noreferrer" href="'+tiktokUrl+'">@'+profiles.tiktok+'</a></section></blockquote>'+
        '<script async src="https://www.tiktok.com/embed.js"><'+'/script></html>';
      player.append(frame);
    });
  }

  return {mount};
})();
