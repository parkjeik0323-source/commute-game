/* 화면 흐름: 첫 화면 → 장 → 판 → 용어 카드 → 결과 */
{
const $ = s => document.querySelector(s);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('tg-' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('tg-' + k, JSON.stringify(v)); } catch (e) { } } };
let done = store.get('done', {}), best = store.get('best', {}), quit = false, busy = false, waker = null;
const pane = id => document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === id));
const hud = (t, k, play) => { $('#hudT').textContent = t; $('#hudK').textContent = k || ''; $('#quit').hidden = !play; };
const tint = c => document.documentElement.style.setProperty('--bg', c);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const spr = (n, w) => { const a = ATLAS[n], k = w / Math.max(a[2], a[3]); return `<span class="spr" style="width:${a[2] * k}px;height:${a[3] * k}px;background-size:${2000 * k}px auto;background-position:${-a[0] * k}px ${-a[1] * k}px"></span>`; };
const clock = miss => { const m = 18 * 60 + miss * 10; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };

/* 조절: 기기에 저장된다 */
const SET0 = { time: 1, judge: 1, bgm: 2, fx: 2, calm: 1, big: 0, hint: 1, buzz: 1 }; let set = { ...SET0, ...store.get('set', {}) }, setW = null;
const TIME = [.7, 1, 1.6, 1e6];
const applySet = () => { Snd.vol([0, .5, 1, 1.5][set.bgm], [0, .5, 1, 1.4][set.fx]); FXK = [1, .4, 0][set.calm]; JUDGE = [.7, 1, 1.6][set.judge]; BUZZ = !!set.buzz; $('#stage').classList.toggle('big', !!set.big); store.set('set', set); };
const setOpen = () => $('#set').classList.contains('on');
const ROWS = [['time', '게임 시간', '손을 움직일 때 주는 시간', ['짧게', '보통', '넉넉히', '끝없이']], ['judge', '박자', '얼마나 정확해야 맞는지', ['엄격', '보통', '너그럽게']], ['bgm', '배경음악', '', ['끔', '작게', '보통', '크게']], ['fx', '효과음', '', ['끔', '작게', '보통', '크게']], ['calm', '화면 효과', '흔들림과 번쩍임', ['신나게', '보통', '조용히']], ['big', '글자', '카드와 목록 글자', ['보통', '크게']], ['hint', '손가락 시범', '', ['끔', '켬']], ['buzz', '진동', '되는 휴대폰에서만', ['끔', '켬']]];
function settings() {
  const el = $('#set'), rhythmOrGame = Stage.sc && Stage.sc.state !== 'end'; if (rhythmOrGame) Stage.abort(); Snd.init();
  const draw = () => { el.innerHTML = `<div class="top"><h2>내게 맞추기</h2><button class="back" id="sX">닫기</button></div><div class="sheet">${ROWS.map(([k, n, d, o]) => `<div class="sr"><div><b>${n}</b>${d ? `<small>${d}</small>` : ''}</div><div class="seg" role="group" aria-label="${n}">${o.map((x, i) => `<button data-k="${k}" data-v="${i}" aria-pressed="${set[k] === i}">${x}</button>`).join('')}</div></div>`).join('')}</div>${rhythmOrGame ? '<p class="fine w">닫으면 하던 판을 처음부터 다시 해요.</p>' : ''}<button class="btn" id="sR">처음 값으로</button>`; el.querySelector('#sX').onclick = () => { el.classList.remove('on'); $('#cfg').focus(); if (setW) { const w = setW; setW = null; w(); } }; el.querySelector('#sR').onclick = () => { set = { ...SET0 }; applySet(); draw(); }; el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k, v = b.dataset.v, y = el.scrollTop; set[k] = +v; applySet(); draw(); el.scrollTop = y; el.querySelector(`[data-k="${k}"][data-v="${v}"]`).focus(); Snd.tap(); }); };
  draw(); el.classList.add('on'); el.scrollTop = 0; el.querySelector('#sX').focus();
}

/* 첫 화면 그림: 노을 지는 도시를 달리는 퇴근 지하철 */
let it = 0;
function homeArt(c, dt) {
  it += dt; const b = Snd.beat(), off = it * 46;
  [['#f7a58c', 0, 130], ['#f0909a', 130, 90], ['#b98bc9', 220, 90], ['#8b9be0', 310, 300]].forEach(q => { c.fillStyle = q[0]; c.fillRect(0, q[1], W, q[2]); });
  c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(306, 196, 44, 0, 7); c.fill();
  for (let L = 0; L < 2; L++) { const sp = L ? 1 : .45, col = L ? '#3a447d' : '#7a78b8'; for (let i = 0; i < 12; i++) { const w = 56, x = ((i * 58 - off * sp) % 696 + 696) % 696 - 100, h = 60 + ((i * 53 + L * 31) % 90) + L * 6; c.fillStyle = col; c.fillRect(x, 372 - h, w, h); c.fillStyle = L ? '#ffd76a' : '#a9a3d8'; for (let y = 0; y < h - 22; y += 20) for (let k = 0; k < 3; k++) if ((i * 7 + y + k * 5) % 3) c.fillRect(x + 9 + k * 15, 372 - h + 11 + y, 7, 9); } }
  c.fillStyle = C.ink; c.fillRect(0, 366, W, 9); c.fillStyle = '#5a69b8'; c.fillRect(0, 375, W, 230); c.fillStyle = '#4b59a6'; for (let i = 0; i < 6; i++) c.fillRect(i * 80 - 2, 375, 4, 225);
  c.fillStyle = C.ink; c.fillRect(0, 214, W, 12); c.fillStyle = '#c9cde0'; c.fillRect(0, 217, W, 5);
  const sw = REDUCED ? 0 : Math.sin(b * Math.PI) * .09;
  [[70, 'strap'], [330, 'strap']].forEach(q => { c.save(); c.translate(q[0], 222); c.rotate(sw); drawSpr(c, 'strap', 0, 0); const a = ATLAS.strap; c.drawImage(IMG.props, a[0] + 46, a[1] + 62, 98, a[3] - 62, -32, -4, 64, 92); c.restore(); });
  const dance = (f, x, y) => { c.save(); c.translate(x, y); f(); c.restore(); }; const bop = REDUCED ? 0 : Math.abs(Math.sin(b * Math.PI)) * 7;
  dance(() => drawSpr(c, 'pig0', 74, 102), 52, 292 - bop * .4); dance(() => drawSpr(c, 'squ0', 86, 92), 352, 298 - bop * .6);
  dance(() => drawAnim(c, 'ride', b * .5, 236), 206, 252);
  c.save(); c.translate(W / 2, 74); c.rotate(-.035); const p = 1 + Math.max(0, 1 - (b % 1) * 3) * (REDUCED ? 0 : .025); c.scale(p, p); text(c, '퇴근까지', -66, -26, 46, '#fff', { st: C.ink, sw: 14 }); text(c, '한 판!', 74, 30, 62, C.yel, { st: C.ink, sw: 16 }); c.restore();
}
/* 사이 화면 */
function inter(draw, ms, sound) { return new Promise(r => { Stage.sc = null; let t = 0; sound && sound(); Stage.idle = (c, dt) => { t += dt; draw(c, t); }; setTimeout(r, ms); }); }
const splash = (bg, icon, big, small, col = C.yel) => (c, t) => {
  c.fillStyle = bg; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, 290); c.rotate(t * .5); c.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 620, i * Math.PI / 6, i * Math.PI / 6 + .26); c.fill(); } c.restore();
  const k = EASE.back(clamp(t / .3, 0, 1)); c.save(); c.translate(W / 2, 270); c.scale(k, k); if (ANIM[icon]) drawAnim(c, icon, Snd.beat() * 2, 250); else { const a = ATLAS[icon], s = 180 / Math.max(a[2], a[3]); drawSpr(c, icon, a[2] * s, a[3] * s); } c.restore();
  c.save(); c.translate(W / 2 + (1 - k) * 300, 420); c.rotate(-.03); fitText(c, big, 0, 0, 52, 370, col, { st: C.ink, sw: 14 }); c.restore(); if (small) fitText(c, small, W / 2, 474, 21, 370, '#fff', { st: C.ink });
};

/* 한 판. 화면을 떠났다 돌아오면 같은 판을 다시 시작한다 */
async function one(g, bpm, combo, o = {}) {
  for (;;) {
    if (quit) return null; if (setOpen()) await new Promise(r => setW = r); if (quit) return null;
    if (document.hidden) { await new Promise(r => waker = r); Snd.init(); }
    const b = CH[g.ch]; tint(b.bg); Snd.key(b.key, g.ch + 1); Snd.song(g.ch === 8 ? 9 : g.ch); Snd.heat(combo); pane(null);
    const r = await Stage.play(g, { bpm, bg: b.bg, combo, term: o.term, read: o.read || Infinity, pace: (o.pace || 1) * TIME[set.time], hint: !!set.hint && (!o.term || !done[g.id]) });
    if (quit) return null; if (!r) continue; Learn.add('act', 'g' + g.id, GSKILL[g.id], r.ok, 0);
    if (r.ok) { done[g.id] = (done[g.id] || 0) + 1; store.set('done', done); }
    return r;
  }
}
function card(g, r, o = {}) {
  return new Promise(res => {
    Snd.level(1); const el = $('#card'), ms = o.ms ?? 0, sm = o.small; const btn = `<div class="two ${o.again ? 'b' : ''}">${o.again ? '<button class="btn" id="cAgain">한 번 더</button>' : ''}<button class="btn y" id="cNext" style="min-height:52px;font-size:20px">${o.next || '다음'}</button></div>`;
    el.innerHTML = `<div class="bar"><i></i></div><div class="in">${sm ? `<p class="eq">${g.cmd.replace('!', '')} =</p><h2>${g.term}</h2><p class="l">${g.line}</p>` : `<span class="tag">방금 한 일</span><p class="did">${r.ok ? '' : '<b>아깝다!</b> '}${g.did}</p><div class="rv"><span class="tag f">금융에서는 이걸</span><h2>${g.term}</h2><p class="l">${g.line}</p><p class="nw"><b>뉴스에서는</b> ${g.news}</p></div>`}${btn}</div>`; pane('card'); if (!sm) setTimeout(() => el.classList.contains('on') && Snd.ding(4), 750);
    let tm = 0; const bar = el.querySelector('.bar i'); const end = v => { clearTimeout(tm); removeEventListener('keydown', key); cardEnd = null; pane(null); res(v); };
    if (ms) { bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: ms, fill: 'forwards' }); tm = setTimeout(() => end('next'), ms); } else bar.style.display = 'none';
    const pin = () => { clearTimeout(tm); bar.getAnimations().forEach(a => a.pause()); };
    el.querySelector('.in').onclick = e => { if (!e.target.closest('button')) pin(); }; el.querySelector('#cNext').onclick = () => end('next'); if (o.again) el.querySelector('#cAgain').onclick = () => end('again');
    const t0 = now(), key = e => { if ((e.key === ' ' || e.key === 'Enter') && now() - t0 > .4 && !e.target.closest?.('button')) { e.preventDefault(); end('next'); } }; addEventListener('keydown', key); cardEnd = () => end(null);
  });
}
let cardEnd = null;
let queued = false;
async function guard(f) { if (busy) { if (!quit || queued) return; queued = true; while (busy) await sleep(30); queued = false; } busy = true; quit = false; Snd.init(); try { await f(); } finally { busy = false; Snd.level(1); if (quit) home(); } }

/* 장 하나: 3판 → 빨라짐 → 2판 */
const chapter = ci => guard(async () => {
  const ch = CH[ci], gs = GAMES.filter(g => g.ch === ci), log = []; let combo = 0, miss = 0; const T = i => hud(`${i}/10 ${ch.n}`, `퇴근 ${clock(miss)}`, true);
  T(1); tint(ch.bg); pane(null); Snd.tempo(ch.bpm); Snd.key(ch.key, ci + 1); Snd.song(ci === 8 ? 9 : ci); Snd.heat(0); Snd.level(2); await inter(splash(ch.bg, ch.icon, ch.n, `♪ ${Snd.name}`), 1900, Snd.cmd);
  // 앞 5판: 일상 동작 → 아, 이게 이거구나 / 뒤 5판: 진짜 이름을 달고 빠르게 한 번 더
  const run = [...gs.map(g => ({ g })), ...shuf(gs).map(g => ({ g, term: true }))];
  for (let i = 0; i < run.length; i++) {
    if (quit) return; const { g, term } = run[i]; T(i + 1); if (i === 5) await inter(splash(C.coral, 'g_surge', '한 번 더!', '이번엔 진짜 이름으로'), 1900, Snd.speed);
    const r = await one(g, ch.bpm + (term ? 4 : 0), combo, term ? { term, pace: .85 } : {}); if (!r) return; if (term) log.push({ g, ok: r.ok }); if (r.ok) combo++; else { combo = 0; miss++; } T(i + 1); await card(g, r, term ? { small: true } : {});
  }
  if (quit) return; const ok = log.filter(x => x.ok).length; best[ci] = Math.max(best[ci] || 0, ok); store.set('best', best); result({ ci, log, miss, n: 10 });
});
/* 이어지는 세 판 */
const trio = () => guard(async () => {
  const gs = [4, 13, 17].map(i => BY[i]), log = []; let miss = 0; await inter(splash('#ff9d6e', 'c06', '카페 한 달', '세 판이 한 이야기'), 1700, Snd.cmd);
  for (let i = 0; i < 3; i++) { hud(`카페 한 달 ${i + 1}/3`, '', true); const r = await one(gs[i], 108, i); if (!r) return; log.push({ g: gs[i], ok: r.ok }); if (!r.ok) miss++; await card(gs[i], r); }
  if (!quit) result({ trio: true, log, miss });
});
/* 무한 야근 */
const endless = () => guard(async () => {
  let bag = [], n = 0, life = 4, combo = 0, bpm = 92; const log = []; await inter(splash('#4d5aa8', 'type', '무한 야근', '네 번 틀리면 막차 끊김'), 1700, Snd.cmd);
  while (life > 0) { if (quit) return; if (!bag.length) bag = shuf(GAMES); const g = bag.pop(); hud(`무한 야근 ${n + 1}판`, `기회 ${life}`, true); const r = await one(g, bpm, combo, { term: !!done[g.id], read: done[g.id] ? 6000 : Infinity, pace: Math.max(.6, 1.05 - n * .015) }); if (!r) return; n++; log.push({ g, ok: r.ok }); if (r.ok) combo++; else { life--; combo = 0; } hud(`무한 야근 ${n}판`, `기회 ${life}`, true); await card(g, r, { small: true, ms: r.ok ? 7000 : 12000 }); if (quit) return; if (n % 5 === 0 && life > 0) { bpm = Math.min(120, bpm + 4); await inter(splash(C.coral, 'rush', '조금 빨라진다', `${n}판 버텼다!`), 1100, Snd.speed); } }
  const ok = log.filter(x => x.ok).length, b0 = store.get('endless', 0); store.set('endless', Math.max(b0, ok)); result({ endless: true, log, ok, b0 });
});
/* 뉴스 리듬: 4박 동안 제목을 읽고, 다음 4박에 좋은 소식은 정박 / 나쁜 소식은 엇박 */
const song = () => guard(async () => {
  hud('뉴스 리듬', '', true); pane(null); Snd.tempo(94); Snd.key(-2, 5); Snd.song(6); Snd.heat(4); await inter(splash('#7a6bd0', 'g_conf', '뉴스 리듬', '좋은 소식은 쿵, 나쁜 소식은 짝'), 2300, Snd.cmd); if (quit) return;
  if (document.hidden) await new Promise(r => waker = r); tint('#7a6bd0'); const F = shuf(shuf(SONG.filter(q => q[2])).slice(0, 2).concat(shuf(SONG.filter(q => !q[2])).slice(0, 2))), Q = [...F, ...shuf(F)], out = Q.map(q => ({ q, s: [] }));
  const g = { id: 'song', cmd: '뉴스 리듬', gest: 'on', gname: '좋으면 쿵 · 나쁘면 짝', make(s) {
    s.goal('먼저 듣고 똑같이 톡!'); s.T = 1e9; const nc = s.card(200, 235, 350, 138, '', { fs: 34, ty: -18, z: 4, subfs: 21 }), why = s.txt('', 200, 354, 19, { col: '#fff', st: C.ink }); s.main('g_conf', 200, 484, 180); let b0, ph = -1; const beat = () => 60 / Snd.bpm, X = b => 62 + 276 * (b / 3.5), Y = 132;
    s.go = () => { b0 = Math.ceil(Snd.beat() + .5) + 4; Snd.level(3); for (let b = -4; b < 0; b++) Snd.call(Snd.timeOf(b0 + b), b === -1, b + 4); s.prims.push(P); P.on = true; };
    const P = { k: 'song' };
    const tap = () => { if (!P.on || ph < 0) return; const b = Snd.beat() - Snd.latency() / beat() - b0 - ph * 8 - 4; if (b < -.25 || b > 3.8) return; const h = Math.round(b * 2) / 2, d = Math.abs(b - h) * beat(); const on = Number.isInteger(h), good = on === !!Q[ph][2]; const slot = Math.floor(h); if (slot < 0 || slot > 3) return; const o = out[ph]; if (o.s[slot] != null) return; const pf = d < .075 * JUDGE; if (d > Math.min(.24, .15 * JUDGE)) { Snd.hit(false); s.pop('삐끗', X(b), Y + 44, '#fff', 18); return; } o.s[slot] = good ? pf ? 2 : 1 : 0; o.v = o.v || []; o.v.push(on); Snd.hit(good && pf, (ph % 2) * 4 + slot); s.ring(X(h), Y, good ? C.yel : C.coral, 60); s.shake(good ? 6 : 3); s.hero.punch(good ? .35 : -.25); if (good) s.burst(X(h), Y, 'star', 5, .6); buzz(14); s.pop(good ? pf ? '딱!' : '좋아' : '반대!', X(h), Y + 44, good ? C.yel : '#fff', 24); };
    P.down = tap; P.key = k => (k === ' ' || k === 'Enter') && tap();
    s.fn(c => { if (b0 == null) return; pbox(c, 24, Y - 30, 352, 60, C.ink, { line: '#3a447d', sh: 4 }); const b = Snd.beat() - Snd.latency() / beat() - b0 - Math.max(0, ph) * 8; for (let i = 0; i < 8; i++) { const h = i / 2, big = i % 2 === 0, x = X(h); c.fillStyle = big ? C.yel : C.sky; const r = big ? 11 : 7; c.globalAlpha = b >= 4 && ph >= 0 ? 1 : .4; c.beginPath(); c.arc(x, Y - 4, r, 0, 7); c.fill(); text(c, big ? '쿵' : '짝', x, Y + 17, 13, big ? C.yel : C.sky); } c.globalAlpha = 1; if (ph >= 0 && b < 4 && b >= 0) text(c, ph < 4 ? ['듣고', '듣고', '듣고', '따라!'][Math.floor(b)] : ['읽고', '읽고', '준비', '시작!'][Math.floor(b)], 200, Y - 4, 24, '#fff', { st: C.ink }); else if (ph >= 0) { const x = X(clamp(b - 4, -.2, 3.7)); c.fillStyle = C.coral; c.fillRect(x - 3, Y - 28, 6, 56); } else text(c, String(Math.max(1, Math.ceil(-b))), 200, Y - 4, 30, '#fff', { st: C.ink }); }, 3);
    P.tick = () => { const b = Snd.beat() - b0, p = Math.floor(b / 8); if (p !== ph && p >= 0) { if (ph >= 0) { const o = out[ph], ok = o.s.filter(v => v > 0).length; o.ok = ok >= 3; why.txt = `방금 건 ${Q[ph][2] ? '좋은' : '나쁜'} 소식\n${Q[ph][4]}`; if (ph === 7) s.goalT = ''; why.punch(.2); if (ph > 3) s.hero.anim = o.ok ? 'happy' : 'shock'; o.ok ? Snd.ding(3) : Snd.boing(); } ph = p; if (p >= 8) { P.on = false; nc.txt = '끝!'; nc.sub = ''; s.in(1500, () => { s.state = 'end'; s.res = { ok: true, msg: '' }; }); ph = 8; P.tick = null; return; } nc.txt = Q[p][0]; nc.sub = `${Q[p][1]}에게는?`; nc.punch(.4); Snd.whoosh(); const g1 = Q[p][2], ez = p < 4; if (p === 4) { s.goalT = '이번엔 표정 없이 혼자!'; s.flash('#fff', .4); Snd.speed(); } for (let i = 0; i < 4; i++) ez ? Snd.chirp(Snd.timeOf(b0 + p * 8 + i + (g1 ? 0 : .5)), i) : Snd.call(Snd.timeOf(b0 + p * 8 + i), i === 3, i); if (ez) s.hero.anim = g1 ? 'happy' : 'cry'; else s.in(1300, () => s.hero.anim = 'g_conf'); hud('뉴스 리듬', `${p + 1}/8`, true); } };
  } };
  let r; for (;;) { if (setOpen()) await new Promise(w => setW = w); if (quit) return; out.forEach(o => { o.s = []; o.ok = false; o.v = []; }); r = await Stage.play(g, { bpm: 94, bg: '#7a6bd0', read: Infinity, hint: false }); if (quit) return; if (r) break; if (document.hidden) await new Promise(w => waker = w); }
  const tot = Math.round(out.reduce((a, o) => a + [0, 1, 2, 3].reduce((x, i) => x + (o.s[i] === 2 ? 1 : o.s[i] === 1 ? .8 : 0), 0), 0) / 32 * 100); const b0 = store.get('song', 0); store.set('song', Math.max(b0, tot)); result({ song: out, tot, b0 });
});

/* 결과 */
function result(o) {
  Stage.sc = null; Stage.idle = homeArt; Snd.level(1); hud('오늘의 결과', ''); const el = $('#res'); let head, list, good;
  const li = (t, ok, p) => `<div class="li"><span class="m ${ok ? '' : 'x'}">${ok ? '성공' : '다시'}</span><b>${t}</b><p>${p}</p></div>`;
  if (o.song) { good = o.tot >= 70; head = `<div class="clock"><span>박자 점수</span><b>${o.tot}점</b><span>최고 ${Math.max(o.b0, o.tot)}점</span></div>`; list = o.song.slice(4).map(x => li(`${x.q[0]} → ${x.q[1]}`, x.ok, `${x.q[2] ? '좋은 소식' : '나쁜 소식'}. ${x.q[4]}.`)).join(''); }
  else if (o.endless) { good = o.ok >= 10; head = `<div class="clock"><span>막차 끊기기 전까지</span><b>${o.ok}판</b><span>최고 ${Math.max(o.b0, o.ok)}판</span></div>`; const bad = o.log.filter(x => !x.ok); list = bad.map(x => li(x.g.term, false, x.g.line)).join(''); }
  else { good = o.miss < 2; head = `<div class="clock"><span>${o.miss === 0 ? '칼퇴 성공!' : `야근 ${o.miss * 10}분`}</span><b>${clock(o.miss)}</b><span>${o.n || o.log.length}판 중 ${(o.n || o.log.length) - o.miss}판 성공</span></div>`; list = o.log.map(x => li(x.g.term, x.ok, x.g.line)).join(''); }
  const q = o.ci != null && QUIZ[o.ci], nx = o.ci != null && ORDER.indexOf(o.ci) < 8;
  el.innerHTML = `<canvas id="rb" width="300" height="240" aria-hidden="true"></canvas>${head}
    ${q ? `<div class="sheet"><h3>뉴스 한 줄, 읽히나요?</h3><p class="news"></p><p class="fine">연습용 가상 제목이에요</p><p style="margin:8px 0 0;font-weight:700">${q[2]}</p><div class="q"></div><p class="ex" hidden style="margin:12px 0 0"></p></div>` : ''}
    ${o.trio ? '<div class="sheet"><h3>세 판을 이으면</h3><p style="margin:0">원두값이 오르면 카페는 메뉴값을 올리거나 이익으로 떠안아요. 월세 같은 판관비까지 내고 남은 게 영업이익이고요. 그래서 “판가 조정으로 수익성을 지켰다”는 뉴스는 <b>값을 올렸는데도 손님이 많이 줄지 않았다</b>는 뜻이에요.</p></div>' : ''}
    ${list ? `<div class="sheet"><h3>${o.endless ? '헷갈린 용어' : '이번에 만난 용어'}</h3>${list}</div>` : ''}
    ${o.ci != null && AOF[o.ci].length ? `<div class="sheet"><h3>진짜 기사에서 만나 보기</h3>${AOF[o.ci].map(i => `<button class="ab" data-a="${i}">${ART[i].t}<small>${ART[i].src} ${ART[i].d}</small></button>`).join('')}</div>` : ''}
    ${o.ci != null && LINKS[o.ci] ? `<div class="sheet"><details><summary>참고 자료 더 보기</summary>${(LINKS[o.ci] || []).map(u => `<a href="${u}" target="_blank" rel="noopener">${new URL(u).hostname.replace('www.', '')} 자료</a>`).join('')}<p class="fine">기획 문서에 적힌 참고 링크예요.</p></details></div>` : ''}
    ${nx ? '<button class="btn y" id="rN">다음 장으로</button>' : ''}<div class="row"><button class="btn" id="rA">다시 하기</button><button class="btn" id="rH">처음으로</button></div>`;
  if (q) { const p = el.querySelector('.news'), i = q[0].indexOf(q[1]); p.append(q[0].slice(0, i), Object.assign(document.createElement('mark'), { textContent: q[1] }), q[0].slice(i + q[1].length)); const box = el.querySelector('.q'); shuf(q[3]).forEach(t => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { const ok = t === q[3][0]; Learn.add('quiz', 'q' + o.ci, GSKILL[q[4]], ok, 0); box.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.textContent === q[3][0]) x.classList.add('r'); else if (x === b) x.classList.add('w'); }); ok ? Snd.win(2) : Snd.lose(); const e = el.querySelector('.ex'); e.hidden = false; e.textContent = `${ok ? '맞았어요!' : '아쉬워요.'} ${BY[q[4]].term}: ${BY[q[4]].line}`; }; box.append(b); }); }
  const again = () => o.song ? song() : o.endless ? endless() : o.trio ? trio() : chapter(o.ci); const later = f => () => { const w = () => busy ? setTimeout(w, 20) : f(); w(); };
  el.querySelector('#rA').onclick = later(again); el.querySelector('#rH').onclick = home; if (nx) el.querySelector('#rN').onclick = later(() => chapter(ORDER[ORDER.indexOf(o.ci) + 1]));
  el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => article(+b.dataset.a));
  pane('res'); el.scrollTop = 0; (good ? Snd.cheer : Snd.boing)(); const c = $('#rb').getContext('2d'); const lp = () => { if (!$('#res').classList.contains('on') || !c.canvas.isConnected) return; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 300, 240); c.translate(150, 108); drawAnim(c, good ? 'happy' : 'cry', Snd.beat() * 2, 270); requestAnimationFrame(lp); }; lp();
}
/* 장마다 이어지는 기사 */
const AOF = [[0], [1, 3, 4], [5], [5, 6], [7, 2], [8, 9], [10], [11, 2], [1]], ORDER = [8, 0, 1, 2, 3, 4, 5, 6, 7];

/* 관계 놀이: 원인을 읽고, 결과 카드를 위나 아래로 민다. 시간 제한 없음 */
const wrap = (t, n) => { const L = ['']; t.split(' ').forEach(w => { const a = L[L.length - 1]; if (a && (a + ' ' + w).length > n) L.push(w); else L[L.length - 1] = a ? a + ' ' + w : w; }); return L.join('\n'); };
async function relPlay(items, name, k = 0, tot = items.length) {
  const out = items.map(() => false), g = { id: 'rel', cmd: name, gest: 'swipe', gname: '위로 휙 · 아래로 휙', make(s) {
    s.T = 1e9; s.goal('이러면 저건 오를까, 내릴까?'); let i = -1, st = 0, t0 = 0, dy = null; const cz = s.card(200, 158, 364, 84, '', { fs: 22, z: 3, fill: '#ffe9a8' }), ar = s.txt('그러면…', 200, 222, 19, { col: '#fff', st: C.ink }), up = s.txt('▲ 오른다', 200, 268, 24, { col: C.yel, st: C.ink }), dn = s.txt('▼ 내린다', 200, 458, 24, { col: '#bfe3ff', st: C.ink }), ef = s.card(200, 362, 300, 100, '', { fs: 23, z: 5 }), hero = s.main('g_conf', 200, 528, 128), why = s.card(200, 524, 380, 132, '', { fs: 18, z: 8, hide: true });
    const load = () => { i++; if (i >= items.length) { st = 9; s.state = 'end'; s.res = { ok: true, msg: '' }; return; } const q = items[i]; hud(`${k + i + 1}/${tot} ${name}`, '', true); st = 1; t0 = s.t; why.hide = true; up.hide = dn.hide = false; hero.anim = 'g_conf'; hero.hide = false; ef.fill = C.paper; ef.x = 200; ef.y = 362; ef.r = 0; s.goalT = q.l[0]; cz.txt = wrap(q.l[1], 17); ef.txt = wrap(q.l[2] + '은(는)?', 13).replace('은(는)?', '?'); cz.punch(.2); ef.punch(.3); Snd.whoosh(); };
    const ans = d => { if (st !== 1) return; st = 2; const q = items[i], ok = (d === 1) === !!q.l[3], ms = s.t - t0; out[i] = ok; Learn.add('rel', q.id, q.s, ok, ms); const to = q.l[3] ? 300 : 408; s.tw(ef, { y: d ? 290 : 424, ox: 0, oy: 0 }, 130, 'out', () => { if (ok) { Snd.hit(true, i * 2); Snd.coin(i); s.burst(200, ef.y, 'star', 12); ef.fill = '#c9f2dd'; } else { Snd.miss(); s.shake(5); ef.fill = '#ffd9de'; } ef.punch(ok ? .35 : -.3); ef.txt = wrap(q.l[2], 13) + `\n${q.l[3] ? '▲ 오른다' : '▼ 내린다'}`; s.tw(ef, { y: to }, ok ? 200 : 520, 'io'); }); up.hide = dn.hide = true; s.touch(); s.pop(ok ? '맞아!' : '반대야!', 200, 350, ok ? C.yel : '#fff', 34);
      s.in(620, () => { hero.hide = true; why.hide = false; why.txt = wrap(q.l[4], 22) + `\n[${q.l[5] ? '늘 그래요' : '대체로 그래요'}] 톡 하면 다음`; why.punch(.15); st = 3; t0 = s.t; }); };
    const P = { k: 'rel', ans, get st() { return st; } }; s.prims.push(P); P.down = (x, y) => { if (st === 3 && s.t - t0 > 350) return load(); if (st === 1) { dy = y; ef.punch(.1); Snd.pick(); } }; P.move = (x, y) => { if (st !== 1 || dy == null) return; ef.oy = clamp((y - dy) * .7, -70, 70); if (Math.abs(y - dy) > 58) { const d = y < dy ? 1 : 0; dy = null; ans(d); } }; P.up = () => { dy = null; ef.oy = 0; }; P.key = key => { if (st === 3 && (key === ' ' || key === 'Enter' || key === 'ArrowDown' || key === 'ArrowUp')) return s.t - t0 > 350 && load(); if (key === 'ArrowUp') ans(1); if (key === 'ArrowDown') ans(0); }; P.hint = t => { if (st !== 1) return; const u = Math.floor(t / 1.2) % 2, p = EASE.io(clamp((t % 1.2) / .8, 0, 1)); return [250, 362 + (u ? 70 : -70) * p, true]; };
    load(); s.go = () => { t0 = s.t; };
  } };
  for (;;) { if (setOpen()) await new Promise(r => setW = r); if (document.hidden) await new Promise(r => waker = r); if (quit) return null; tint('#4f9d8f'); pane(null); Snd.key(1, 3); Snd.song(1); Snd.heat(2); const left = items.length; const r = await Stage.play(g, { bpm: 92, bg: '#4f9d8f', read: 2500, hint: !!set.hint }); if (quit) return null; if (r) return out; }
}
const relItems = ci => REL[ci].l.map((l, i) => ({ c: REL[ci], ci, i, l, s: l[6] || REL[ci].s, id: `r${ci}-${i}` }));
const relRun = (items, name, ci) => guard(async () => { Snd.tempo(92); const o = await relPlay(items, name); if (!o || quit) return; relDone(items, o, ci); });
function relDone(items, o, ci) {
  Stage.sc = null; Stage.idle = homeArt; hud('관계 놀이', ''); const n = o.filter(Boolean).length, el = $('#res'), a = ci != null ? REL[ci].a : null;
  el.innerHTML = `<div class="clock"><span>${n === o.length ? '전부 이어졌다!' : '이어진 관계'}</span><b>${n}/${o.length}</b></div><div class="sheet"><h3>방금 이은 관계</h3>${items.map((q, i) => `<div class="li"><span class="m ${o[i] ? '' : 'x'}">${o[i] ? '성공' : '다시'}</span><b>${q.l[1]}</b><p>→ ${q.l[2]} <strong>${q.l[3] ? '▲ 오른다' : '▼ 내린다'}</strong></p></div>`).join('')}</div>${a != null ? `<button class="btn y" id="rR">진짜 기사에서 확인</button>` : ''}<div class="row"><button class="btn" id="rA">다시 하기</button><button class="btn" id="rH">관계 목록</button></div>`;
  const later = f => () => { const w = () => busy ? setTimeout(w, 20) : f(); w(); }; if (a != null) el.querySelector('#rR').onclick = () => article(a); el.querySelector('#rA').onclick = later(() => relRun(items, ci != null ? REL[ci].n : '다시 볼 관계', ci)); el.querySelector('#rH').onclick = rels; pane('res'); el.scrollTop = 0; (n > o.length / 2 ? Snd.cheer : Snd.boing)();
}
const top = (t, id) => `<div class="top"><h2>${t}</h2><button class="back" ${id ? `id="${id}"` : ''}>처음으로</button></div>`;
function rels() { tint(C.peri); hud('관계 놀이', ''); Stage.sc = null; Stage.idle = homeArt; const el = $('#list'), w = Learn.wrong(); el.innerHTML = `${top('이러면, 저러면')}<p class="lead">원인을 읽고 결과를 위나 아래로 밀어요. 시간 제한은 없어요.</p>${w.length ? `<button class="btn y" id="rw">틀린 관계 ${Math.min(6, w.length)}개 다시</button><div style="height:12px"></div>` : ''}<div class="chs">${REL.map((c, i) => `<button class="ch" data-i="${i}" style="--c:#fffdf6">${spr(c.icon, 42)}<span class="s"><b>${c.n}</b><small>${c.l.map(q => q[2]).slice(0, 2).join(', ')} …</small></span><span class="d">${c.l.filter((_, k) => Learn.item(`r${i}-${k}`)?.last).length}/4</span></button>`).join('')}</div>`; el.querySelector('.back').onclick = home; if (w.length) el.querySelector('#rw').onclick = () => relRun(shuf(w).slice(0, 6), '다시 볼 관계'); el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => relRun(relItems(+b.dataset.i), REL[b.dataset.i].n, +b.dataset.i)); pane('list'); el.scrollTop = 0; }

/* 사전 */
const DIC = [...GAMES.map(g => ({ t: g.term, m: g.line, s: GSKILL[g.id], g })), ...EXTRA.map(e => ({ t: e[0], m: e[1], s: e[2] }))].sort((a, b) => a.t.localeCompare(b.t, 'ko'));
const find = w => DIC.find(d => d.t === w) || DIC.find(d => d.t.includes(w));
let dq = '', ds = '';
function dict() {
  tint(C.peri); hud('용어 사전', `${DIC.length}개`); Stage.sc = null; Stage.idle = homeArt; const el = $('#list'); el.innerHTML = `${top('용어 사전')}<label class="find"><span>찾기</span><input id="dq" type="search" autocomplete="off" placeholder="예: 환율, 배당"></label><div class="chips"><button data-s="" aria-pressed="${!ds}">전부</button>${Object.entries(SKILL).map(([k, v]) => `<button data-s="${k}" aria-pressed="${ds === k}">${v}</button>`).join('')}</div><div id="dl"></div><button class="btn" id="goPr">게임 45판 골라 하기</button>`;
  const inp = el.querySelector('#dq'), dl = el.querySelector('#dl'); inp.value = dq; const show = () => { const L = DIC.filter(d => (!ds || d.s === ds) && (!dq || (d.t + d.m).toLowerCase().includes(dq.toLowerCase()))); dl.innerHTML = L.length ? `<div class="sheet">${L.map(d => `<div class="li">${d.g ? `<button class="pl" data-g="${d.g.id}">해 보기</button>` : ''}<b>${d.t}</b><p>${d.m}</p></div>`).join('')}</div>` : '<p class="lead">찾는 말이 없어요. 더 짧게 써 보세요.</p>'; dl.querySelectorAll('[data-g]').forEach(b => b.onclick = () => practice(BY[b.dataset.g], dict)); };
  inp.oninput = () => { dq = inp.value.trim(); show(); }; el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { ds = b.dataset.s; el.querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', x === b)); show(); }); el.querySelector('.back').onclick = home; el.querySelector('#goPr').onclick = () => list(); show(); pane('list'); el.scrollTop = 0;
}

/* 기사 읽기 */
const NEWSD = typeof NEWS === 'undefined' ? { made: '', items: [] } : NEWS;
function news() {
  tint(C.peri); hud('진짜 기사', ''); Stage.sc = null; Stage.idle = homeArt; const el = $('#list'), rk = Learn.rank(), sc = n => Math.min(...n.k.map(k => { const i = rk.indexOf(k); return i < 0 ? 99 : i; }), 99);
  const fresh = NEWSD.items.slice(0, 24).map((n, i) => ({ n, v: i * .5 + sc(n) })).sort((a, b) => a.v - b.v).slice(0, 8).map(x => x.n);
  el.innerHTML = `${top('진짜 기사')}<p class="lead">게임에서 만난 말이 실제 기사에서 어떻게 쓰이는지 봐요.</p><div class="sheet">${ART.map((a, i) => `<button class="ab" data-a="${i}">${a.t}<small>${a.src} ${a.d}${Learn.item('a' + i)?.last ? ' · 읽음' : ''}</small></button>`).join('')}</div>${fresh.length ? `<div class="sheet"><h3>새로 나온 발표</h3><p class="fine">한국은행이 낸 자료예요. ${NEWSD.made}에 모았고, 약한 분야를 앞에 뒀어요.</p>${fresh.map(n => `<div class="li"><a href="${n.u}" target="_blank" rel="noopener">${n.t}</a><small>${n.d}</small><div class="ws">${n.w.map(w => `<button class="wd" data-w="${w}">${w}</button>`).join('')}</div></div>`).join('')}<p class="def" hidden></p></div>` : ''}`;
  el.querySelector('.back').onclick = home; el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => article(+b.dataset.a, news)); words(el); pane('list'); el.scrollTop = 0;
}
// 낱말을 누르면 바로 아래에 뜻이 나온다
function words(el) { el.querySelectorAll('.wd').forEach(b => b.onclick = () => { const d = find(b.dataset.w), box = b.closest('.ws'); let p = box.nextElementSibling; if (!p || !p.classList.contains('def')) { p = document.createElement('p'); p.className = 'def'; box.after(p); } p.hidden = false; p.textContent = ''; p.append(Object.assign(document.createElement('b'), { textContent: d.t }), ' ' + d.m); Snd.tap(); }); }
function article(i, back = news, end) {
  const a = ART[i], el = $('#res'), s = REL.find(c => c.a === i)?.s || 'earn', t0 = now(); Stage.sc = null; Stage.idle = homeArt; tint(C.peri); hud('진짜 기사', ''); Snd.level(1);
  el.innerHTML = `<div class="top"><h2>${a.t}</h2></div><div class="sheet"><h3>무슨 일이야?</h3>${a.f.map(f => `<p>${f}</p>`).join('')}<p class="fine">${a.src} ${a.d} 기사의 사실만 쉽게 풀어 썼어요.</p></div><div class="sheet"><h3>낱말을 눌러 봐</h3><div class="ws">${a.w.map(w => `<button class="wd" data-w="${w}">${w}</button>`).join('')}</div></div><div class="sheet"><h3>${a.q}</h3><div class="q"></div><p class="ex" hidden style="margin:12px 0 0"></p></div><a class="btn" href="${a.u}" target="_blank" rel="noopener">원문 기사 열기</a><div style="height:12px"></div><button class="btn y" id="aB">${end ? '다음' : '기사 목록'}</button>`;
  words(el); const box = el.querySelector('.q'); shuf(a.o).forEach(t => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { const ok = t === a.o[0]; Learn.add('art', 'a' + i, s, ok, (now() - t0) * 1000); box.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.textContent === a.o[0]) x.classList.add('r'); else if (x === b) x.classList.add('w'); }); ok ? Snd.win(2) : Snd.miss(); const e = el.querySelector('.ex'); e.hidden = false; e.textContent = `${ok ? '맞았어요!' : '아쉬워요.'} ${a.y}`; }; box.append(b); });
  el.querySelector('#aB').onclick = () => end ? end() : back(); pane('res'); el.scrollTop = 0;
}

/* 내 실력과 오늘의 공부 */
function me() {
  tint(C.peri); hud('내 실력', ''); Stage.sc = null; Stage.idle = homeArt; const el = $('#list'), P = Learn.plan(), w = Learn.wrong(), any = Learn.log.some(x => x[1] !== 'act'), sk = Object.keys(SKILL).sort((a, b) => (Learn.n(b) > 0) - (Learn.n(a) > 0) || Learn.p(a) - Learn.p(b));
  el.innerHTML = `${top('내 실력')}<div class="sheet"><h3>오늘은 여기부터</h3><p>${any ? `<b>${P.skills.map(s => SKILL[s]).join(', ')}</b> 쪽을 먼저 하면 좋아요. 몸풀기 게임, 관계 여섯 개, 기사 한 편이에요.` : '아직 푼 문제가 없어요. 몇 개만 풀면 약한 곳을 찾아 드릴게요.'}</p></div><button class="btn y" id="mGo">오늘의 공부 시작</button><div style="height:16px"></div><div class="sheet"><h3>분야별</h3>${sk.map(s => `<div class="bar2"><b>${SKILL[s]}</b><span>${Learn.level(s)}</span><i><u style="width:${Learn.n(s) ? Math.round(Learn.p(s) * 100) : 0}%"></u></i></div>`).join('')}<p class="fine">손동작 게임은 몰라도 깰 수 있어서 거의 반영하지 않아요. 관계와 기사 문제로 어림잡은 값이고, 오래 쉬면 조금씩 내려가요.</p></div>${w.length ? `<div class="sheet"><h3>헷갈린 관계</h3>${w.slice(0, 6).map(q => `<div class="li"><b>${q.l[1]}</b><p>→ ${q.l[2]} ${q.l[3] ? '▲ 오른다' : '▼ 내린다'}. ${q.l[4]}</p></div>`).join('')}</div>` : ''}<div class="row"><button class="btn" id="mE">기록 꺼내기</button><button class="btn" id="mR">기록 지우기</button></div><textarea id="mT" hidden readonly aria-label="학습 기록" rows="5"></textarea><p class="fine w" id="mN">기록은 이 기기에만 있어요.</p>`;
  el.querySelector('.back').onclick = home; el.querySelector('#mGo').onclick = coach; el.querySelector('#mE').onclick = async () => { const t = el.querySelector('#mT'); t.hidden = false; t.value = Learn.export(); t.select(); let ok = false; try { await navigator.clipboard.writeText(t.value); ok = true; } catch (e) { } $('#mN').textContent = ok ? '복사했어요.' : '위 글자를 전부 골라 복사하세요.'; }; let sureR = false; el.querySelector('#mR').onclick = e => { if (!sureR) { sureR = true; e.target.textContent = '정말 지우기'; $('#mN').textContent = '되돌릴 수 없어요. 한 번 더 누르면 지워요.'; return; } Learn.reset(); me(); }; pane('list'); el.scrollTop = 0;
}
const coach = () => guard(async () => {
  const P = Learn.plan(), b = P.skills.map(s => Learn.p(s)); Snd.tempo(92); hud('오늘의 공부', '', true); await inter(splash('#4f9d8f', 'o13', '오늘의 공부', P.skills.map(s => SKILL[s]).join(' + ')), 1900, Snd.cmd); let k = 0;
  for (const st of P.steps) { if (quit) return; if (st.k === 'game') { hud('몸풀기', '', true); const r = await one(st.g, CH[st.g.ch].bpm, 0); if (!r) return; await card(st.g, r); } else if (st.k === 'rel') { const o = await relPlay(st.l, SKILL[st.s], k, 6); if (!o) return; k += st.l.length; } else { await new Promise(r => { cardEnd = () => { cardEnd = null; r(); }; article(st.i, news, () => { cardEnd = null; r(); }); hud('마지막 한 편', '', true); }); } if (quit) return; }
  const el = $('#res'); hud('오늘의 공부', ''); el.innerHTML = `<div class="clock"><span>오늘 공부</span><b>끝!</b></div><div class="sheet"><h3>오늘 다진 곳</h3>${P.skills.map((s, i) => `<div class="bar2"><b>${SKILL[s]}</b><span>${Learn.level(s)}</span><i><u style="width:${Math.round(Learn.p(s) * 100)}%"></u></i></div>`).join('')}<p class="fine">틀린 관계는 다음 공부 때 먼저 나와요.</p></div><button class="btn y" id="kM">내 실력 보기</button><div class="row" style="grid-template-columns:1fr"><button class="btn" id="kH">처음으로</button></div>`; el.querySelector('#kM').onclick = me; el.querySelector('#kH').onclick = home; pane('res'); el.scrollTop = 0; Snd.cheer();
});

/* 목록 */
function map() { tint(C.peri); hud('장 고르기', ''); $('#map').innerHTML = `<div class="top"><h2>오늘 하루</h2><button class="back">처음으로</button></div><div class="chs">${ORDER.map(i => [CH[i], i]).map(([c, i]) => `<button class="ch" data-i="${i}" style="--c:${i === 7 ? '#aab4ee' : c.bg}">${spr(c.icon, 46)}<span class="s"><b>${c.n}</b><small>${c.sub}</small></span><span class="d">${best[i] == null ? '새로움' : best[i] + '/5'}</span></button>`).join('')}<button class="ch" data-i="t" style="--c:#ffe08a">${spr('c06', 46)}<span class="s"><b>카페 한 달</b><small>세 판이 한 이야기로 이어져요</small></span></button></div>`; $('#map .back').onclick = home; $('#map').querySelectorAll('.ch').forEach(b => b.onclick = () => b.dataset.i === 't' ? trio() : chapter(+b.dataset.i)); pane('map'); }
let filt = '';
function list(keep) { tint(C.peri); hud('연습장', `${GAMES.filter(g => done[g.id]).length}/45`); Stage.sc = null; Stage.idle = homeArt; const y = $('#list').scrollTop; $('#list').innerHTML = `<div class="top"><h2>연습장</h2><button class="back">처음으로</button></div><div class="chips"><button data-f="" aria-pressed="${!filt}">전부</button>${Object.entries(GEST).map(([k, v]) => `<button data-f="${k}" aria-pressed="${filt === k}">${v}</button>`).join('')}</div><div class="gl">${GAMES.filter(g => !filt || g.gest === filt).map(g => `<button data-i="${g.id}" class="${done[g.id] ? 'ok' : ''}">${g.cmd}<small>${g.term}<br>${GEST[g.gest]}${done[g.id] ? ` · ${done[g.id]}번 성공` : ''}</small></button>`).join('')}</div>`; $('#list .back').onclick = home; $('#list').querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filt = b.dataset.f; list(); }); $('#list').querySelectorAll('[data-i]').forEach(b => b.onclick = () => practice(BY[b.dataset.i])); pane('list'); $('#list').scrollTop = keep ? y : 0; }
const practice = (g, back) => guard(async () => { for (;;) { hud(g.term, '', true); const r = await one(g, CH[g.ch].bpm, 0); if (!r) return; const a = await card(g, r, { again: true, next: '목록' }); if (a !== 'again') { if (a) back ? back() : list(true); return; } } });
function home() { Stage.sc = null; Stage.idle = homeArt; tint(C.peri); Snd.key(0, 1); Snd.song(8); Snd.heat(0); Snd.tempo(84); Snd.level(2); hud('퇴근까지 한 판', ''); const n = nextCh(), any = Object.keys(best).length; $('#goNext').textContent = any ? n == null ? '한 번 더 출근하기' : `이어서: ${CH[n].n}` : '출근하기'; pane('home'); }
const nextCh = () => { const i = ORDER.find(k => best[k] == null); return i == null ? null : i; };

$('#goNext').onclick = () => chapter(nextCh() ?? 8); $('#goMap').onclick = () => { Snd.init(); map(); }; $('#goEnd').onclick = endless; $('#goSong').onclick = song; $('#goDic').onclick = () => { Snd.init(); dict(); }; $('#goRel').onclick = () => { Snd.init(); rels(); }; $('#goNews').onclick = () => { Snd.init(); news(); }; $('#goMe').onclick = () => { Snd.init(); me(); }; $('#cfg').onclick = settings; applySet();
$('#quit').onclick = () => { quit = true; if (cardEnd) cardEnd(); Stage.abort(); home(); };
const setMute = m => { Snd.mute(m); $('#mute').textContent = m ? '소리 끔' : '소리 켬'; $('#mute').setAttribute('aria-pressed', m); store.set('mute', m); }; $('#mute').onclick = () => { Snd.init(); setMute(!Snd.muted); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (Stage.sc && Stage.sc.state !== 'end') Stage.abort(); Snd.pause(true); } else { Snd.pause(false); if (waker) { const w = waker; waker = null; w(); } } });
document.addEventListener('click', e => { if (e.target.closest('.btn,.ch,.back,.gl button,.chips button,.ab,.pl')) { Snd.init(); Snd.pick(); } });
if (store.get('mute', false)) setMute(true);
Stage.init($('#cv')); loadAll(p => $('#load').textContent = `불러오는 중 ${Math.round(p * 100)}%`).then(() => { document.fonts?.load?.(`700 30px Galmuri11`, '퇴근').catch(() => { }); $('#load').remove(); home(); });
window.__tg = { Stage, chapter, endless, song, result, home, list, map, trio, rels, relRun, relItems, news, article, dict, me, coach, settings, DIC, find, get set() { return set; } };
}
