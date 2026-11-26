window.UnlockStore = (() => {
  const key = 'copy20261120-unlock-v1';
  const blank = () => ({missions:{},engagements:{},ideas:{},workshop:{step:0,answers:{}},experiments:{},reviews:{},readings:{}});
  function read() {
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      return stored && typeof stored==='object' && !Array.isArray(stored) ? {...blank(),...stored} : blank();
    } catch { return blank(); }
  }
  function edit(change) {
    const draft = read();
    change(draft);
    localStorage.setItem(key,JSON.stringify(draft));
    return draft;
  }
  const id = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2,12);
  const date = day => new Date(day+'T12:00:00');
  function addDays(day, count) {
    const next = date(day);
    next.setDate(next.getDate()+count);
    return WheelGame.localDay(next);
  }
  const minute = (day,time) => WheelGame.dayNumber(day)*1440+Number(time.slice(0,2))*60+Number(time.slice(3,5));
  function validSlot(day,time,duration) {
    return /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(date(day).getTime()) && WheelGame.localDay(date(day))===day &&
      /^([01]\d|2[0-3]):[0-5]\d$/.test(time) && Number.isInteger(duration) && duration>=1 && duration<=1440;
  }
  function overlaps(draft,candidate) {
    const start=minute(candidate.day,candidate.time), end=start+candidate.duration;
    return [...Object.values(draft.missions),...Object.values(draft.engagements)].filter(other=>{
      if (other.id===candidate.id || other.doneAt || !validSlot(other.day,other.time,other.duration)) return false;
      const otherStart=minute(other.day,other.time);
      return start<otherStart+other.duration && end>otherStart;
    });
  }
  function suggestions(draft,duration,now=new Date()) {
    const slots=[];
    const today=WheelGame.localDay(now);
    for (let offset=0;offset<14&&slots.length<2;offset++) {
      const day=addDays(today,offset);
      for (const time of ['09:00','13:00','18:00']) {
        if (slots.length===2) break;
        if (new Date(day+'T'+time)<=now || overlaps(draft,{day,time,duration}).length) continue;
        slots.push({day,time});
      }
    }
    return slots;
  }
  const clear = () => localStorage.removeItem(key);
  return {key,blank,read,edit,id,date,addDays,validSlot,overlaps,suggestions,clear};
})();
