(function (root) {
  const domains = [
    { id: 'sleep', name: 'Sommeil & Récupération', power: 'Régénération', icon: '🌙', color: '#4D8FEB', route: 'sommeil.html', domain: 'sommeil', question: 'Au réveil, tu te sens reposé·e ?', mission: 'Préparer un moment calme avant le coucher', minutes: 5 },
    { id: 'food', name: 'Nutrition & Énergie', power: 'Vitalité', icon: '🍎', color: '#2ECC8A', route: 'nutrition.html', domain: 'nutrition', question: 'Tes repas te conviennent au quotidien ?', mission: 'Préparer une idée de repas pour demain', minutes: 5 },
    { id: 'body', name: 'Corps & Performance', power: 'Force', icon: '💪', color: '#FF5C6C', route: 'performance.html', domain: 'performance', question: 'Tu trouves des occasions de bouger à ton rythme ?', mission: 'Faire une marche ou une pause mobilité adaptée', minutes: 10 },
    { id: 'mind', name: 'Mental & Équilibre', power: 'Sagesse', icon: '🧠', color: '#7C59D1', route: 'mental.html', domain: 'mental', question: 'Tu arrives à faire une pause dans ta journée ?', mission: 'Prendre trois minutes de respiration calme', minutes: 3 },
    { id: 'focus', name: 'Focus & Habitudes', power: 'Volonté', icon: '🎯', color: '#FFDA43', route: 'routine.html', domain: 'routine', question: 'Les petits rituels te motivent dans un jeu ?', mission: 'Écrire tes trois priorités pour demain', minutes: 3 }
  ];
  const rules = { lesson: { points: 2, xp: 10 }, tool: { points: 2, xp: 20 }, mission: { points: 3, xp: 30 }, review: { points: 3, xp: 25 }, final: { points: 8, xp: 50 }, failed: { points: -2, xp: 0 } };
  const config = { domains, rules, xpPerLevel: 100, weeklyGain: 12, weeklyLoss: 6, chapters: ['Explorer', 'Comprendre', 'Expérimenter', 'Construire', 'Maîtriser'] };
  const core = {
    day(date = new Date()) { return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-'); },
    week(date = new Date()) { const monday = new Date(date); monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7); return core.day(monday); },
    level(xp) { return Math.floor(Math.max(0, xp) / config.xpPerLevel) + 1; },
    initial(value) { return 20 + Math.round(.3 * value); },
    points(state, domain) { const initial = state.starts[domain]; if (initial === undefined) return null; return Math.max(0, Math.min(100, initial + state.events.filter(event => event.domain === domain).reduce((sum, event) => sum + event.points, 0))); },
    award(state, type, domain, id, date = new Date()) {
      if (!rules[type] || !domains.some(item => item.id === domain) || state.events.some(event => event.id === id)) return null;
      if (type === 'failed' && !state.penalties) return null;
      const rule = rules[type], week = core.week(date);
      const weekly = state.events.filter(event => event.domain === domain && event.week === week);
      const gains = weekly.reduce((sum, event) => sum + Math.max(0, event.points), 0);
      const losses = weekly.reduce((sum, event) => sum + Math.min(0, event.points), 0);
      const current = core.points(state, domain) ?? 0;
      const points = rule.points >= 0 ? Math.min(rule.points, Math.max(0, config.weeklyGain - gains), 100 - current) : -Math.min(-rule.points, Math.max(0, config.weeklyLoss + losses), current);
      if (state.starts[domain] === undefined) state.starts[domain] = 0;
      const event = { id, type, domain, points, xp: rule.xp, date: date.toISOString(), day: core.day(date), week };
      state.events.push(event); state.xp += rule.xp;
      return event;
    },
    unlocked(state, domain) { const events = state.events.filter(event => event.domain === domain); return [true, !!state.quiz[domain]?.every(value => value !== null), events.some(e => ['tool', 'mission'].includes(e.type)), events.filter(e => e.type === 'mission').length >= 3, events.some(e => e.type === 'review') && events.filter(e => e.type === 'mission').length >= 7]; }
  };
  root.PlayerConfig = config; root.PlayerCore = core;
  if (typeof module !== 'undefined') module.exports = { config, core };
})(typeof window === 'undefined' ? globalThis : window);
