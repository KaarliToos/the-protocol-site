(() => {
 const button = document.querySelector('.univers-heading button');
 const board = document.getElementById('choisir-domaines');
 if (!button || !board) return;
 const cue = document.createElement('div');
 cue.className = 'univers-lumi-cue';
 cue.setAttribute('aria-hidden', 'true');
 cue.innerHTML = '<span class="univers-point">↑</span><span class="univers-lumi-art">' + window.lumi('encouraging') + '</span><span class="univers-click-hint">Clique ici, juste au-dessus ✨</span>';
 button.closest('.univers-intro').append(cue);
 function reveal() { board.hidden = false; button.setAttribute('aria-expanded', 'true'); }
 button.addEventListener('click', () => { const open = button.getAttribute('aria-expanded') === 'true'; board.hidden = open; button.setAttribute('aria-expanded', String(!open)); });
 cue.addEventListener('click', () => button.click());
 if (location.hash === '#choisir-domaines') reveal();
 window.addEventListener('hashchange', () => { if (location.hash === '#choisir-domaines') reveal(); });
})();
