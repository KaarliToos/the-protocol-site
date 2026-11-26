(() => {
  const game = WheelGame;
  const form = document.getElementById('calendar-mission-form');
  const done = document.getElementById('calendar-done');
  const grid = document.querySelector('.calendar-grid');
  const status = document.querySelector('.calendar-status');
  const weekday = new Intl.DateTimeFormat('fr',{weekday:'short'});
  const monthName = new Intl.DateTimeFormat('fr',{month:'long',year:'numeric'});
  const dateName = new Intl.DateTimeFormat('fr',{dateStyle:'full'});
  const xpKey = day => 'calendar:' + day;
  const query = new URLSearchParams(location.search);
  const linked = Object.values(UnlockStore.read().missions).find(entry=>entry.id===query.get('mission'));
  if (linked?.day===game.localDay()) form.elements.mission.value=linked.action;
  let month = linked ? UnlockStore.date(linked.day.slice(0,7)+'-01') : currentMonth();

  function currentMonth() {
    const now = new Date();
    return new Date(now.getFullYear(),now.getMonth(),1,12);
  }

  function render() {
    const state = game.load();
    const days = state.calendar.days;
    const today = game.localDay();
    const planned = Object.values(UnlockStore.read().missions);
    const year = month.getFullYear(), number = month.getMonth();
    const count = new Date(year,number+1,0).getDate();
    const offset = (month.getDay()+6)%7;
    let complete = 0;
    const cells = Array.from({length:offset + count}, (_, index) => {
      const cell = document.createElement('li');
      const day = index + 1 - offset;
      if (day < 1) {
        cell.className = 'calendar-blank';
        cell.setAttribute('aria-hidden','true');
        return cell;
      }
      const date = new Date(year,number,day,12);
      const key = game.localDay(date);
      const entry = days[key];
      const onDate = planned.filter(mission=>mission.day===key);
      cell.textContent = day;
      cell.setAttribute('aria-label',dateName.format(date) + (entry?', mission validée':''));
      if (key === today) cell.setAttribute('aria-current','date');
      if (entry) {
        complete++;
        cell.classList.add('calendar-complete');
        const check = document.createElement('span');
        check.setAttribute('aria-hidden','true');
        check.textContent = '✓';
        cell.append(check);
      }
      if (onDate.length) {
        cell.classList.add('calendar-planned');
        const link=document.createElement('a');
        link.href='jouer.html#carte/'+key;
        link.setAttribute('aria-label',dateName.format(date)+' · '+onDate.length+' mission'+(onDate.length===1?'':'s')+' UNLOCK You');
        link.textContent=day+(onDate.some(item=>item.doneAt)?' ★':' ·');
        cell.replaceChildren(link);
      }
      return cell;
    });
    grid.replaceChildren(...cells);
    document.getElementById('calendar-month').textContent = monthName.format(month);
    document.querySelector('[data-month-score]').textContent = complete + (complete===1?' mission validée':' missions validées');
    const monthKey=game.localDay(month).slice(0,7);
    const planning=planned.filter(mission=>mission.day.startsWith(monthKey));
    const summary=document.querySelector('.calendar-plan-summary');
    summary.hidden=!planning.length;
    summary.textContent='· '+planning.filter(m=>!m.doneAt).length+' à jouer · ★ '+planning.filter(m=>m.doneAt).length+' jouée(s) dans UNLOCK You';
    const mission = days[today];
    form.hidden = Boolean(mission);
    done.hidden = !mission;
    if (mission) {
      done.querySelector('[data-mission-copy]').textContent = mission;
      const entry = state.ledger[xpKey(today)];
      const earned = entry?.amount || 0;
      done.querySelector('[data-mission-points]').textContent = earned ? '+' + earned + ' XP' : 'Mission cochée · plafond d’XP atteint';
    }
  }

  function commit(state, message) {
    try { game.persist(state); }
    catch {
      status.textContent = 'La sauvegarde est indisponible sur cet appareil.';
      return false;
    }
    month = currentMonth();
    render();
    status.textContent = message;
    return true;
  }

  document.querySelector('.calendar-mascot').innerHTML = window.lumi('celebrating');
  document.querySelector('.calendar-weekdays').replaceChildren(...Array.from({length:7},(_, index) => {
    const day = document.createElement('span');
    day.textContent = weekday.format(new Date(2026,0,5+index,12));
    return day;
  }));
  document.querySelectorAll('[data-month]').forEach(control => control.addEventListener('click', () => {
    const direction = control.dataset.month;
    month = direction === 'today' ? currentMonth() : new Date(month.getFullYear(),month.getMonth()+Number(direction),1,12);
    render();
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const mission = form.elements.mission.value.trim();
    if (!mission) {
      status.textContent = 'Écris ta mission avant de la valider.';
      return;
    }
    const state = game.load();
    const today = game.localDay();
    if (state.calendar.days[today]) return render();
    state.calendar.days[today] = mission;
    game.award(state,xpKey(today),game.GAME.xp.calendar,true,today);
    if (commit(state,'Mission validée. La case du jour est cochée.')) {
      form.reset();
      document.getElementById('calendar-undo').focus({preventScroll:true});
    }
  });
  document.getElementById('calendar-undo').addEventListener('click', () => {
    const state = game.load();
    const today = game.localDay();
    const mission = state.calendar.days[today];
    if (!mission) return render();
    delete state.calendar.days[today];
    delete state.ledger[xpKey(today)];
    if (commit(state,'Validation annulée.')) {
      form.elements.mission.value = mission;
      form.elements.mission.focus({preventScroll:true});
    }
  });
  addEventListener('storage', event => { if (event.storageArea === localStorage) render(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
  render();
})();
