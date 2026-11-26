(() => {
  const search = document.getElementById('guide-search');
  const count = document.getElementById('guide-count');
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').trim();
  const resources = Array.from(document.querySelectorAll('.resource-card'), card => ({
    card,
    text: normalize(card.textContent)
  }));
  search.closest('.guide-search').hidden = false;
  search.addEventListener('input', () => {
    const query = normalize(search.value);
    const terms = query.split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const {card,text} of resources) {
      const matches = terms.every(term => text.includes(term));
      card.hidden = !matches;
      if (matches) visible++;
    }
    count.hidden = !query;
    count.textContent = visible === 0
      ? 'Aucun résultat. Essaie un autre mot.'
      : visible + (visible === 1 ? ' ressource trouvée.' : ' ressources trouvées.');
  });
})();
