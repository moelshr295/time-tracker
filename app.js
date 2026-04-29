const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const COLS = { work:'#ff6b6b', study:'#6bcbff', life:'#6bff9e' };
const todayDow = new Date().getDay();

const DEF_CATS = [
  {id:'deepwork', name:'Deep work',   type:'work',  icon:'💼', color:'#ff6b6b'},
  {id:'meetings', name:'Meetings',    type:'work',  icon:'📋', color:'#ff9966'},
  {id:'reading',  name:'Reading',     type:'study', icon:'📖', color:'#6bcbff'},
  {id:'courses',  name:'Courses',     type:'study', icon:'🎓', color:'#aa88ff'},
  {id:'exercise', name:'Exercise',    type:'life',  icon:'🏃', color:'#6bff9e'},
  {id:'mindful',  name:'Mindfulness', type:'life',  icon:'🧘', color:'#6bffcc'},
];

function loadState() {
  const saved = localStorage.getItem('liferingsState');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      const savedDate = parsed.date;
      const todayStr = new Date().toDateString();
      if (savedDate !== todayStr) {
        parsed.today = { work:0, study:0, life:0 };
        parsed.sessions = [];
        parsed.date = todayStr;
        parsed.week[todayDow] = { work:0, study:0, life:0 };
      }
      return parsed;
    } catch(e) {}
  }
  return {
    date: new Date().toDateString(),
    goals: { work:480, study:240, life:120 },
    today: { work:0, study:0, life:0 },
    sessions: [],
    cats: [...DEF_CATS],
    week: [
      {work:320,study:180,life:90},
      {work:410,study:210,life:60},
      {work:290,study:150,life:120},
      {work:380,study:240,life:80},
      {work:450,study:200,life:100},
      {work:0,  study:0,  life:0},
      {work:0,  study:0,  life:0},
    ],
    chartMode: 'all',
  };
}

function saveState() {
  S.week[todayDow] = { ...S.today };
  localStorage.setItem('liferingsState', JSON.stringify(S));
}

const S = loadState();
let weekChartInst = null;
let modalMode = 'log';
let modalType = 'work';
let modalSelCat = null;

function fmt(m) {
  if (m < 60) return m + 'm';
  const h = Math.floor(m / 60), r = m % 60;
  return r ? h + 'h ' + r + 'm' : h + 'h';
}
function pct(d, g) { return Math.min(100, Math.round(d / g * 100)); }
function circ(r) { return +(2 * Math.PI * r).toFixed(2); }

function updateRings() {
  const wp = pct(S.today.work,  S.goals.work)  / 100;
  const sp = pct(S.today.study, S.goals.study) / 100;
  const lp = pct(S.today.life,  S.goals.life)  / 100;
  const setRing = (id, r, p) => {
    const c = circ(r);
    const el = document.getElementById(id);
    el.style.strokeDasharray = c;
    el.style.strokeDashoffset = +(c * (1 - p)).toFixed(2);
  };
  setRing('rWork', 88, wp);
  setRing('rStudy', 68, sp);
  setRing('rLife',  48, lp);
  const avg = Math.round((wp + sp + lp) / 3 * 100);
  const pctEl = document.getElementById('cPct');
  pctEl.textContent = avg + '%';
  pctEl.style.color = avg >= 100 ? '#6bff9e' : avg >= 60 ? '#ffd96b' : '#f0f0fa';
  const mi = document.getElementById('motI'), mt = document.getElementById('motT');
  if (avg >= 100)      { mi.textContent = '🏆'; mt.innerHTML = '<b>All rings closed!</b> You crushed it today. Rest up, legend.'; }
  else if (avg >= 70)  { mi.textContent = '🔥'; mt.innerHTML = '<b>On fire!</b> Nearly there — one more push to close every ring.'; }
  else if (avg >= 40)  { mi.textContent = '⚡'; mt.innerHTML = '<b>Great momentum!</b> ' + (100 - avg) + '% left to full completion.'; }
  else if (avg > 0)    { mi.textContent = '🌙'; mt.innerHTML = '<b>Steady start.</b> Consistency beats intensity — keep logging.'; }
  else                 { mi.textContent = '🎯'; mt.innerHTML = '<b>Start your rings!</b> Log your first session to close the loop.'; }
}

function renderStreak() {
  const row = document.getElementById('streakRow');
  row.innerHTML = '';
  DAYS.forEach((d, i) => {
    const dv = S.week[i];
    const el = document.createElement('div');
    const hasW = dv.work > 0, hasS = dv.study > 0;
    el.className = 's-day' + (hasW && hasS ? ' sb' : hasW ? ' sw' : hasS ? ' ss' : '');
    el.innerHTML = '<span>' + d[0] + '</span>' + (i === todayDow ? '<div class="s-dot" style="background:' + (hasW || hasS ? '#b06bff' : '#6b6b8a') + '"></div>' : '');
    row.appendChild(el);
  });
}

function renderTodayCards() {
  const col = document.getElementById('todayCards');
  col.innerHTML = '';
  ['work','study','life'].forEach(t => {
    const done = S.today[t], goal = S.goals[t], p = pct(done, goal);
    const c = COLS[t];
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-hdr">
        <span class="card-name">${{work:'Work',study:'Study',life:'Life'}[t]}</span>
        <span class="badge" style="background:${c}22;color:${c}">${p}%</span>
      </div>
      <div class="bar-bg"><div class="bar-fg" style="width:${p}%;background:${c}"></div></div>
      <div class="stats-row">
        <div class="stat"><span class="stat-v" style="color:${c}">${fmt(done)}</span><span class="stat-l">DONE</span></div>
        <div class="stat"><span class="stat-v">${fmt(goal)}</span><span class="stat-l">GOAL</span></div>
        <div class="stat"><span class="stat-v">${fmt(Math.max(0, goal - done))}</span><span class="stat-l">LEFT</span></div>
      </div>`;
    col.appendChild(card);
  });
  if (S.sessions.length > 0) {
    const sh = document.createElement('div');
    sh.className = 'sec'; sh.style.marginTop = '12px'; sh.textContent = "Today's sessions";
    col.appendChild(sh);
    const sc = document.createElement('div');
    sc.className = 'card';
    [...S.sessions].reverse().slice(0, 8).forEach(s => {
      const cat = S.cats.find(c => c.id === s.catId);
      const div = document.createElement('div');
      div.className = 'sess-row';
      div.innerHTML = `
        <div class="sess-left">
          <span class="sess-name">${s.task || 'Session'}</span>
          <span class="sess-cat" style="color:${cat ? cat.color : '#6b6b8a'}">${cat ? cat.icon + ' ' + cat.name : s.type}</span>
        </div>
        <span class="sess-time" style="color:${COLS[s.type]}">${fmt(s.mins)}</span>`;
      sc.appendChild(div);
    });
    col.appendChild(sc);
  }
}

function renderCats() {
  const grid = document.getElementById('catGrid');
  grid.innerHTML = '';
  S.cats.forEach(cat => {
    const total = S.sessions.filter(s => s.catId === cat.id).reduce((a, s) => a + s.mins, 0);
    const typeGoal = S.goals[cat.type];
    const p = Math.min(100, Math.round(total / typeGoal * 100));
    const card = document.createElement('div');
    card.className = 'cat-card';
    card.style.borderColor = p > 0 ? cat.color + '55' : '';
    card.innerHTML = `
      <div style="font-size:18px;line-height:1">${cat.icon}</div>
      <div class="cat-nm">${cat.name}</div>
      <div class="cat-sub">${fmt(total)} logged today</div>
      <div class="cat-bar-bg"><div class="bar-fg" style="width:${p}%;background:${cat.color};height:3px;border-radius:3px"></div></div>`;
    card.onclick = () => openLog(cat.type, cat.id);
    grid.appendChild(card);
  });
}

function renderWeek() {
  const tw = S.week.reduce((a, d) => a + d.work, 0);
  const ts = S.week.reduce((a, d) => a + d.study, 0);
  const tl = S.week.reduce((a, d) => a + d.life, 0);
  const ta = tw + ts + tl;
  const avg = Math.round(ta / 7);
  document.getElementById('weekSummary').innerHTML = `
    <div class="sum-card"><div class="sum-val" style="color:#ff6b6b">${Math.round(tw/60)}h</div><div class="sum-lbl">TOTAL WORK</div></div>
    <div class="sum-card"><div class="sum-val" style="color:#6bcbff">${Math.round(ts/60)}h</div><div class="sum-lbl">TOTAL STUDY</div></div>
    <div class="sum-card"><div class="sum-val" style="color:#6bff9e">${Math.round(tl/60)}h</div><div class="sum-lbl">TOTAL LIFE</div></div>
    <div class="sum-card"><div class="sum-val" style="color:#f0f0fa">${Math.round(avg/60)}h</div><div class="sum-lbl">AVG / DAY</div></div>`;
  const best = S.week.reduce((b, d, i) => {
    const tot = d.work + d.study + d.life;
    return tot > b.total ? { i, total: tot, d } : b;
  }, { i:-1, total:0, d:null });
  const bc = document.getElementById('bestDayCard');
  if (best.d && best.total > 0) {
    bc.innerHTML = `
      <div class="card-hdr">
        <span class="card-name">${DAYS[best.i]}</span>
        <span class="badge" style="background:#ffd96b22;color:#ffd96b">${Math.round(best.total/60)}h total</span>
      </div>
      <div class="stats-row">
        <div class="stat"><span class="stat-v" style="color:#ff6b6b">${fmt(best.d.work)}</span><span class="stat-l">WORK</span></div>
        <div class="stat"><span class="stat-v" style="color:#6bcbff">${fmt(best.d.study)}</span><span class="stat-l">STUDY</span></div>
        <div class="stat"><span class="stat-v" style="color:#6bff9e">${fmt(best.d.life)}</span><span class="stat-l">LIFE</span></div>
      </div>`;
  } else {
    bc.innerHTML = '<div style="color:var(--mut);font-size:12px">No data yet — log sessions to see your best day.</div>';
  }
  buildChart();
}

function buildChart() {
  const labels = DAYS.map((d, i) => i === todayDow ? d + '*' : d);
  const mode = S.chartMode;
  const datasets = [];
  if (mode === 'all' || mode === 'work')
    datasets.push({ label:'Work', data:S.week.map(d => +(d.work/60).toFixed(1)), backgroundColor:'#ff6b6b99', borderColor:'#ff6b6b', borderWidth:1.5, borderRadius:4, borderSkipped:false });
  if (mode === 'all' || mode === 'study')
    datasets.push({ label:'Study', data:S.week.map(d => +(d.study/60).toFixed(1)), backgroundColor:'#6bcbff99', borderColor:'#6bcbff', borderWidth:1.5, borderRadius:4, borderSkipped:false });
  if (mode === 'all' || mode === 'life')
    datasets.push({ label:'Life', data:S.week.map(d => +(d.life/60).toFixed(1)), backgroundColor:'#6bff9e99', borderColor:'#6bff9e', borderWidth:1.5, borderRadius:4, borderSkipped:false });
  document.getElementById('chartLegend').innerHTML = datasets.map(ds =>
    `<span style="display:flex;align-items:center;gap:4px"><span style="width:9px;height:9px;border-radius:2px;background:${ds.borderColor}"></span>${ds.label}</span>`
  ).join('');
  if (weekChartInst) { weekChartInst.destroy(); weekChartInst = null; }
  weekChartInst = new Chart(document.getElementById('weekChart'), {
    type: 'bar',
    data: { labels, datasets },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display:false }, tooltip: { callbacks: { label: ctx => ctx.dataset.label + ': ' + ctx.parsed.y + 'h' } } },
      scales: {
        x: { ticks: { color:'#6b6b8a', font:{size:10}, autoSkip:false }, grid: { color:'#2a2a3d' }, border: { color:'#2a2a3d' } },
        y: { ticks: { color:'#6b6b8a', font:{size:10}, callback: v => v + 'h' }, grid: { color:'#2a2a3d33' }, border: { color:'#2a2a3d' }, beginAtZero:true }
      }
    }
  });
}

function switchChart(m) {
  S.chartMode = m;
  ['All','Work','Study','Life'].forEach(k => {
    const el = document.getElementById('ct' + k);
    if (el) el.className = 'ct' + (m === k.toLowerCase() || (m === 'all' && k === 'All') ? ' on' : '');
  });
  buildChart();
}

let currentPage = 'today';
function showPage(p) {
  currentPage = p;
  ['today','cats','week'].forEach(k => {
    document.getElementById('page' + k.charAt(0).toUpperCase() + k.slice(1)).className = 'page' + (k === p ? ' visible' : '');
    document.getElementById('nav' + k.charAt(0).toUpperCase() + k.slice(1)).className = 'nav-btn' + (k === p ? ' active' : '');
  });
  if (p === 'cats') renderCats();
  if (p === 'week') renderWeek();
}

function openLog(type, catId) {
  modalMode = 'log'; modalType = type; modalSelCat = catId || null;
  document.getElementById('modalTitle').textContent = 'Log ' + type + ' session';
  document.getElementById('modalBtn').style.background = COLS[type];
  document.getElementById('modalBtn').textContent = 'Log it';
  document.getElementById('mTask').value = '';
  document.getElementById('mTask').placeholder = 'e.g. Deep focus, Chapter 4...';
  document.getElementById('mTaskLabel').textContent = 'Task name';
  document.getElementById('mDur').value = 60;
  document.getElementById('mDurV').textContent = '1h';
  document.getElementById('mfCat').style.display = '';
  const sel = document.getElementById('catSel');
  sel.innerHTML = '';
  S.cats.filter(c => c.type === type).forEach(c => {
    const b = document.createElement('div');
    b.className = 'cat-opt' + (catId === c.id ? ' sel' : '');
    b.style.color = c.color;
    b.textContent = c.icon + ' ' + c.name;
    b.onclick = () => { modalSelCat = c.id; sel.querySelectorAll('.cat-opt').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); };
    sel.appendChild(b);
  });
  document.getElementById('modalOverlay').classList.add('open');
}

function openAddCat() {
  modalMode = 'addcat';
  document.getElementById('modalTitle').textContent = 'New category';
  document.getElementById('modalBtn').style.background = '#6bcbff';
  document.getElementById('modalBtn').textContent = 'Add category';
  document.getElementById('mTaskLabel').textContent = 'Category name';
  document.getElementById('mTask').value = '';
  document.getElementById('mTask').placeholder = 'e.g. Research, Piano...';
  document.getElementById('mDur').value = 60;
  document.getElementById('mDurV').textContent = '1h';
  document.getElementById('mfCat').style.display = 'none';
  document.getElementById('modalOverlay').classList.add('open');
}

function updDur() {
  const v = parseInt(document.getElementById('mDur').value);
  document.getElementById('mDurV').textContent = fmt(v);
}

function saveModal() {
  const mins = parseInt(document.getElementById('mDur').value);
  const task = document.getElementById('mTask').value.trim();
  if (modalMode === 'log') {
    S.today[modalType] += mins;
    S.sessions.push({ task, type: modalType, catId: modalSelCat, mins });
    closeModal();
    saveState();
    updateRings(); renderStreak(); renderTodayCards();
    if (currentPage === 'cats') renderCats();
  } else if (modalMode === 'addcat') {
    const icons = ['📌','🎯','💡','🔬','🛠','📊','✏️','🧪','🎵','🏋️'];
    const colors = ['#ff9966','#cc88ff','#66ccff','#99ff88','#ffcc66','#ff66aa','#66ffdd','#ff8866'];
    const id = 'cat' + Date.now();
    S.cats.push({ id, name: task || 'New category', type: 'work', icon: icons[S.cats.length % icons.length], color: colors[S.cats.length % colors.length] });
    closeModal();
    saveState();
    renderCats();
  }
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
}
function closeModalOutside(e) {
  if (e.target === document.getElementById('modalOverlay')) closeModal();
}

function dismissInstall() {
  document.getElementById('installBanner').classList.remove('show');
  localStorage.setItem('installDismissed', '1');
}

function checkInstallHint() {
  if (localStorage.getItem('installDismissed')) return;
  const isStandalone = window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;
  if (isStandalone) return;
  const banner = document.getElementById('installBanner');
  const ua = navigator.userAgent;
  const msg = document.getElementById('installMsg');
  if (/iPhone|iPad|iPod/i.test(ua)) {
    msg.innerHTML = '<b>Add to Home Screen (iOS):</b> Tap the Share button ↑ then choose "Add to Home Screen".';
    banner.classList.add('show');
  } else if (/Android/i.test(ua)) {
    msg.innerHTML = '<b>Install on Android:</b> Tap the browser menu (⋮) then "Add to Home Screen" or "Install app".';
    banner.classList.add('show');
  }
}

function init() {
  const d = new Date();
  document.getElementById('dateChip').textContent = d.toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric' });
  updateRings(); renderStreak(); renderTodayCards();
  checkInstallHint();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

document.addEventListener('DOMContentLoaded', init);
