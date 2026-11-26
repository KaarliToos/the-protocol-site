window.LumiDialogue = {
  reveal(element, text, animate = true) {
    element.textContent = text;
    if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const parts = text.split(/(\s+)/u);
    const wordCount = parts.filter(part => /\S/u.test(part)).length;
    const delay = Math.min(40, 520 / Math.max(1, wordCount - 1));
    let index = 0;
    element.replaceChildren(...parts.map(part => {
      if (!/\S/u.test(part)) return document.createTextNode(part);
      const word = document.createElement('span');
      word.className = 'lumi-word';
      word.style.setProperty('--word-delay', `${index++ * delay}ms`);
      word.textContent = part;
      return word;
    }));
  },

  dots(count, step, label) {
    const dots = Array.from({length: count}, (_, index) =>
      '<i' + (index === step ? ' class="current"' : '') + '></i>'
    ).join('');
    const progress = document.createElement('span');
    progress.className = 'lumi-dots';
    progress.setAttribute('role', 'img');
    progress.setAttribute('aria-label', label);
    progress.innerHTML = dots;
    return progress;
  }
};
