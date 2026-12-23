/* 실력 추정기: 분야마다 "알고 있을 확률"을 잡고, 맞고 틀릴 때마다 고친다(BKT: 지식 추적 모형).
   손동작 게임은 몰라도 깰 수 있으므로 아주 약한 증거로만 쓴다. 시간이 지나면 조금씩 잊는다고 본다.
   모수는 model-data.js가 있으면 그 값을 쓴다(pipeline/4_model.py가 만든다). 기록은 이 기기에만 남는다. */
const Learn = (() => {
  const DAY = 864e5, get = (k, d) => { try { return JSON.parse(localStorage.getItem('tg-' + k)) ?? d; } catch (e) { return d; } }, set = (k, v) => { try { localStorage.setItem('tg-' + k, JSON.stringify(v)); } catch (e) { } };
  const M = Object.assign({ p0: .25, act: { guess: .85, slip: .15, learn: .03 }, rel: { guess: .5, slip: .1, learn: .15 }, art: { guess: .5, slip: .12, learn: .12 }, quiz: { guess: .5, slip: .12, learn: .1 }, half: 6 }, typeof MODEL === 'undefined' ? {} : MODEL);
  let sk = get('skill', {}), it = get('item', {}), log = get('log', []); const GAP = [0, 1, 3, 7, 16, 35];
  // 잊는 정도까지 넣은 지금의 확률
  const p = (s, t = Date.now()) => { const q = sk[s]; if (!q) return M.p0; const H = Math.min(90, M.half * (1 + q.days)); return M.p0 + (q.p - M.p0) * (q.p > M.p0 ? 2 ** (-(t - q.t) / DAY / H) : 1); };
  const step = (pr, ok, k) => { const post = ok ? pr * (1 - k.slip) / (pr * (1 - k.slip) + (1 - pr) * k.guess) : pr * k.slip / (pr * k.slip + (1 - pr) * (1 - k.guess)); return Math.min(.99, post + (1 - post) * k.learn); };
  function add(kind, id, s, ok, ms) {
    const t = Date.now(), q = sk[s] || { n: 0, ok: 0, days: 0, d: 0 }, day = Math.floor(t / DAY); q.p = step(p(s, t), ok, M[kind] || M.quiz); q.t = t;
    if (kind !== 'act') { q.n++; if (ok) q.ok++; if (ok && q.d !== day) { q.days++; q.d = day; } } sk[s] = q;
    const e = it[id] || { n: 0, ok: 0, b: 0 }; e.n++; if (ok) e.ok++; if (ok && t < (e.due || 0) && e.b) { /* 때가 되기 전에 맞힌 건 간격을 늘리지 않는다 */ } else e.b = ok ? Math.min(5, e.b + 1) : 0; e.last = ok ? 1 : 0; e.t = t; e.due = t + GAP[e.b] * DAY; it[id] = e;
    log.push([t, kind, id, s, ok ? 1 : 0, Math.round(ms || 0)]); if (log.length > 3000) log = log.slice(-3000); set('skill', sk); set('item', it); set('log', log);
  }
  const n = s => sk[s]?.n || 0, sure = s => n(s) >= 4;
  const level = s => !n(s) ? '아직 안 해 봄' : !sure(s) ? '알아보는 중' : p(s) > .85 ? '튼튼해요' : p(s) > .55 ? '거의 다 왔어요' : '더 연습해요';
  // 먼저 할 분야: 약한 곳 > 아직 안 해 본 곳 > 튼튼한 곳. 틀린 채로 남은 문제가 있으면 앞으로
  const rank = () => Object.keys(SKILL).filter(s => REL.some(c => c.s === s || c.l.some(q => q[6] === s))).map(s => ({ s, v: (n(s) ? 1 - p(s) : .55) + Math.min(.3, relOf(s).filter(q => it[q.id]?.n && !it[q.id].last).length * .12) })).sort((a, b) => b.v - a.v).map(q => q.s);
  const relOf = s => REL.flatMap((c, ci) => c.l.map((l, i) => ({ c, ci, i, l, s: l[6] || c.s, id: `r${ci}-${i}` }))).filter(q => !s || q.s === s);
  const due = (t = Date.now()) => relOf().filter(q => it[q.id] && it[q.id].due <= t);
  const wrong = () => relOf().filter(q => it[q.id] && !it[q.id].last);
  const pickRel = (s, k) => relOf(s).map(q => { const e = it[q.id]; return { q, v: !e ? 2 : !e.last ? 3 : e.due <= Date.now() ? 2.5 : e.b * -.2 }; }).sort((a, b) => b.v - a.v).slice(0, k).map(x => x.q);
  // 오늘의 공부: 약한 두 분야에서 몸풀기 한 판 + 관계 셋씩, 끝에 기사 한 편
  function plan() { const [a, b] = rank(), out = []; [a, b].forEach(s => { const g = GAMES.filter(x => GSKILL[x.id] === s).sort((x, y) => (it['g' + x.id]?.n || 0) - (it['g' + y.id]?.n || 0))[0]; if (g) out.push({ k: 'game', g }); out.push({ k: 'rel', s, l: pickRel(s, 3) }); }); const ar = ART.map((x, i) => ({ i, s: REL.find(c => c.a === i)?.s })).sort((x, y) => ([a, b].includes(y.s) - [a, b].includes(x.s)) || (it['a' + x.i]?.n || 0) - (it['a' + y.i]?.n || 0))[0]; out.push({ k: 'art', i: ar.i }); return { skills: [a, b], steps: out }; }
  return { add, p, n, level, sure, rank, plan, due, wrong, relOf, item: id => it[id], get log() { return log; }, export: () => JSON.stringify({ v: 1, made: new Date().toISOString().slice(0, 10), log }), reset() { sk = {}; it = {}; log = []; ['skill', 'item', 'log'].forEach(k => set(k, k === 'log' ? [] : {})); } };
})();
