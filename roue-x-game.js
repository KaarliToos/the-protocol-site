window.WheelGame = (() => {
  const key = 'copy20261120-wheel-x-v1';
  const GAME = {
    thresholds: [0,60,150,280,450,680,950,1300,1750,2300,3000,3800,4700,5700,6800,8000,9300,10700,12200,13800],
    extraLevel: 1600, dailyCap: 60, xpPerCoin: 5, graceDays: 1,
    xp: { quests: [5,10,15], quiz: 2, checkin: 2, tool: 20, review: 50, profile: 5, lesson: 10, experience: 25, calendar: 5 }
  };
  const localDay = (date = new Date()) => [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  const dayNumber = value => Date.parse(value+'T00:00:00Z') / 86400000;
  const weekStart = (date = new Date()) => {
    const monday = new Date(date);
    monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
    return localDay(monday);
  };
  const create = () => ({
    profile:{name:'',age:'',ageYears:'',sex:'',goal:'',time:'5',reminders:'later',moment:'morning',tone:'soft',bodyMode:'later',theme:'auto',language:'fr',series:true,sounds:true,animations:true},
    history:{},mastery:{},ledger:{},flash:{},guideStep:0,rewardIntroSeen:false,visits:{},usage:{},
    calendar:{days:{}},rules:{},rulePractice:null,journal:{},experiences:{},quests:{},lessons:{},inventory:{gold:true},transactions:{},equipped:{crown:'gold'},badges:{}
  });
  function load() {
    const defaults = create();
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (!saved || typeof saved !== 'object') return defaults;
      const rules = saved.rules && typeof saved.rules === 'object' && !Array.isArray(saved.rules) ? saved.rules : defaults.rules;
      const calendar = saved.calendar?.days && typeof saved.calendar.days === 'object' && !Array.isArray(saved.calendar.days) ? saved.calendar : defaults.calendar;
      return {...defaults,...saved,rules,calendar,profile:{...defaults.profile,...saved.profile}};
    } catch { return defaults; }
  }
  const persist = state => localStorage.setItem(key,JSON.stringify(state));
  const clear = () => localStorage.removeItem(key);
  function syncCalendar(state) {
    const stored = load();
    state.calendar = stored.calendar;
    for (const id of Object.keys(state.ledger)) {
      if (id.startsWith('calendar:')) delete state.ledger[id];
    }
    for (const [id,entry] of Object.entries(stored.ledger)) {
      if (id.startsWith('calendar:')) state.ledger[id] = entry;
    }
  }
  const amount = entry => typeof entry==='number' ? entry : entry.amount;
  const xp = state => Object.values(state.ledger).reduce((sum,entry)=>sum+amount(entry),0);
  const coins = state => Math.max(0,Math.floor(xp(state)/GAME.xpPerCoin)-Object.values(state.transactions).reduce((sum,entry)=>sum+entry.cost,0));
  const threshold = level => GAME.thresholds[level-1] ?? GAME.thresholds.at(-1)+(level-GAME.thresholds.length)*GAME.extraLevel;
  function progress(state) {
    const total=xp(state);
    const last=GAME.thresholds.at(-1);
    const level=total<last?GAME.thresholds.filter(value=>value<=total).length:GAME.thresholds.length+Math.floor((total-last)/GAME.extraLevel);
    return {level,total,start:threshold(level),next:threshold(level+1)};
  }
  function award(state,id,points,repeatable=false,date=localDay()) {
    if (Object.hasOwn(state.ledger,id)) return null;
    const used=Object.values(state.ledger).filter(entry=>entry.repeatable&&entry.date===date).reduce((sum,entry)=>sum+entry.amount,0);
    const earned=repeatable?Math.max(0,Math.min(points,GAME.dailyCap-used)):points;
    state.ledger[id]={amount:earned,date,repeatable};
    return earned;
  }
  function scoreQuiz(questions,answers) {
    const values=answers.flatMap((value,index)=>value==null?[]:[questions[index][2]?.[value]??value]);
    return {count:values.length,score:values.length<3?null:Math.round(values.reduce((sum,value)=>sum+value,0)*25/values.length)};
  }
  function streak(state,today=localDay()) {
    if (!state.profile.series) return 0;
    const activity = new Set(Object.keys(state.journal).map(dayNumber));
    const day = dayNumber(today);
    const grace = new Map();
    let count=0;
    for (let cursor=activity.has(day)?day:day-1; activity.has(cursor)||activity.has(cursor-1); cursor--) {
      if (activity.has(cursor)) { count++; continue; }
      const week=Math.floor((cursor+3)/7);
      if ((grace.get(week)??0)>=GAME.graceDays) break;
      grace.set(week,(grace.get(week)??0)+1);
    }
    return count;
  }
  return {GAME,storageKey:key,localDay,dayNumber,weekStart,create,load,persist,clear,syncCalendar,xp,coins,threshold,progress,award,scoreQuiz,streak};
})();
