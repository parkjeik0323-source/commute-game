/* 미니게임 45개(1~40은 기획서 번호, 41~45는 출퇴근길). 각 판: 명령(cmd) → 손동작(gest) → 결과 → 용어 한 줄(line)
   숫자는 전부 연습용 가상 숫자. 기획 문서 《퇴근까지 한 판》 번호와 같다. */
const CH = [
  { n: '등굣길', sub: '물가와 경제 순환', bg: '#8b9be0', bpm: 96, key: 0, icon: 'c14' },
  { n: '환전소와 은행', sub: '달러·이자·연체', bg: '#5cbf9a', bpm: 88, key: 3, icon: 'bank' },
  { n: '점심 장사', sub: '매출·마진·현금', bg: '#ff9d6e', bpm: 100, key: 5, icon: 'o01' },
  { n: '사무실', sub: '실적 비교와 주식 가치', bg: '#7cb8f0', bpm: 92, key: -2, icon: 'o13' },
  { n: '이사회와 개찰구', sub: '배당·소각·자금조달', bg: '#e98aa6', bpm: 98, key: 2, icon: 'i11' },
  { n: '알바 교대', sub: '카드·보험·증권·부동산', bg: '#f0b93a', bpm: 104, key: 7, icon: 'o15' },
  { n: '공장과 연구실', sub: '반도체·차·배터리·조선·바이오', bg: '#9a86dd', bpm: 106, key: -4, icon: 'factory' },
  { n: '야근 끝', sub: 'ETF·선물·채권', bg: '#4d5aa8', bpm: 102, key: 4, icon: 'o14' },
  { n: '출퇴근길', sub: '엘리베이터·막히는 길·횡단보도', bg: '#6fb7d6', bpm: 98, key: -1, icon: 'crosswalk' },
];
const nf = n => Math.round(n).toLocaleString('ko-KR');
const pct = (n, d = 1) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(d) + '%';
const upDown = n => n >= 0 ? C.mint : C.coral;
const zone = (s, x, y, w, h, txt, o) => s.card(x, y, w, h, txt, { fill: 'rgba(255,255,255,.55)', box: { sh: 0 }, ...o });

ATLAS.c03[2] *= .94;                                                  // 오른쪽 끝 얼룩 자르기

const GAMES = [
/* ───────── 1. 등굣길 ───────── */
{ id: 1, ch: 0, gest: 'drag', term: '기저효과',
  make(s) {
    const L = shuf([0, 1]); const f = L.map((big, i) => { const x = 108 + i * 184; s.txt(big ? '키다리' : '꼬마', x - 34, 352, 19, { col: '#fff', st: C.ink }); return s.img(big ? 'squ0' : 'ham0', x - 34, big ? 238 : 300, big ? 150 : 62, { z: 2, big }); });
    const Z = L.map((big, i) => s.card(150 + i * 184, 292, 66, 84, '여기', { fs: 18, z: 1, fill: '#cfd8ff', box: { sh: 0, line: '#fff' }, big })); Z.forEach(z => { if (z.big) z.y = 292; });
    const b = s.bird('idle', 200, 465, 124, { z: 6 }); s.shadow = 1;
    s.drag([b], { to: Z, ok: (e, z) => !z.big, done(e, z, ok) { Z.forEach(q => q.hide = true); if (ok) { s.tw(e, { s: 1.7, x: Math.min(e.x, 306), y: 262 }, 420, 'back'); Snd.speed(); s.in(300, () => { s.pop('커 보인다!', 200, 150, C.yel, 40); s.shake(7); f.find(q => !q.big).punch(-.4); }); e.anim = 'g_conf'; s.hero = e; s.win('', { wait: 700 }); } else { s.tw(e, { s: .55, y: 312 }, 350, 'out'); e.anim = 'shock'; s.lose('', { wait: 500 }); } } });
  } },
{ id: 2, ch: 0, gest: 'swipe', term: '전월비 · 전년동월비',
  make(s) {
    const now_ = s.bird('idle', 105, 285, 190, { z: 3 }); s.txt('지금 나 108', 105, 385, 21, { col: '#fff', st: C.ink }); const D = [['지난달 나', 110, 1.1, '전보다 홀쭉! ▼', C.sky], ['작년 나', 100, .78, '작년보다 통통! ▲', C.coral]]; let k = 0;
    const pg = D.map((d, i) => { const c = s.card(292, 275, 160, 210, '', { z: 5 - i * 2, head: C.periD }), b = s.bird('calm', 292, 262, 142 * d[2], { z: 5.5 - i * 2 }), x = s.txt(d[0] + '\n' + d[1], 292, 350, 19, { z: 5.6 - i * 2 }); return [c, b, x]; }); const cover = s.card(292, 275, 160, 210, '내 사진첩', { fs: 25, z: 8, fill: C.periD, col: '#fff' }); const say = s.txt('', 200, 440, 31, { col: '#fff', st: C.ink });
    s.swipe({ dirs: ['left'], at: { x: 300, y: 280 }, cb() { if (k > 1) return; Snd.rip(); if (k === 0) { s.tw(cover, { x: -250, r: -.6 }, 230, 'in'); } else pg[0].forEach(e => s.tw(e, { x: -250, r: -.6 }, 230, 'in')); const d = D[k++]; say.txt = d[3]; say.col = d[4]; say.punch(.5); now_.punch(k === 1 ? -.3 : .4); Snd.stamp(); s.shake(6); if (k === 2) { s.hero = now_; s.win('', { wait: 800 }); } } });
  } },
{ id: 3, ch: 0, gest: 'swipe', cmd: '두 칸 비워!', term: '근원물가', beats: 11,
  _l: '값이 출렁이는 식료품과 에너지를 빼고 본 물가. 물가의 큰 흐름을 보려고 써요.',
  make(s) {
    s.goal('식료품·에너지만 튕겨 내!');
    const led = s.led(200, 120, 260, '3.2%', { lab: '전체 물가' }); s.img('c05', 200, 440, 230, { z: 1 });
    const I = shuf([['달걀', 1], ['기름값', 1], ['옷', 0], ['월세', 0], ['미용실', 0]]), at = [[85, 215], [200, 200], [315, 215], [140, 305], [262, 305]];
    const es = I.map((q, i) => s.card(at[i][0], at[i][1], 100, 62, q[0], { fs: 23, v: q[1], z: 4, fill: q[1] ? '#ffd1b8' : '#fff' })); let n = 0; s.tick = () => es.forEach((e, i) => { if (e.v && !e.off) { e.oy = -Math.abs(Math.sin(s.t / 95 + i)) * 38; e.r = Math.sin(s.t / 60 + i) * .18; } });
    s.fling(es, e => { if (!e.v) { Snd.boing(); s.pop('얘는 얌전해', e.x, 200, '#fff', 22); return; } n++; Snd.pop(); s.shake(5); s.pop('뿅!', e.x, e.y - 30); if (n === 2) { led.lab = '근원물가'; s.num(led, 3.2, 2.1, 500, v => v.toFixed(1) + '%'); led.col = C.mint; s.win('달걀과 기름을 빼니 2.1%. 이게 근원물가!', { wait: 550 }); } });
  } },
{ id: 4, ch: 0, gest: 'drag', term: '비용 전가',
  make(s) {
    const m = s.img('c06', 105, 245, 166, { txt: '4,500', col: '#fff', fs: 22, ty: 28, tw: 84 }); s.txt('손님이 볼 메뉴판', 105, 352, 18, { col: '#fff', st: C.ink }); const boss = s.img('squ2', 300, 250, 150, { z: 3 }); s.txt('사장님', 300, 352, 18, { col: '#fff', st: C.ink });
    const t = s.img('c03', 282, 300, 150, { txt: '+500', fs: 27, tx: -19, ty: 12, tw: 84, z: 5 }); s.tick = () => { if (!t.off && !s.held) t.r = Math.sin(s.t / 45) * .07; }; const h = s.bird('coin', 105, 490, 140, { z: 3 });
    s.drag([t], { to: [m], done() { Snd.coin(3); m.txt = '5,000'; m.col = C.yel; m.punch(.45); boss.n = 'squ3'; boss.punch(.4); h.anim = 'cry'; s.pop('휴~', 300, 160, '#fff', 34); s.pop('엥?', 105, 420, '#fff', 34); s.win('', { wait: 700 }); } });
  } },
{ id: 5, ch: 0, gest: 'rotate', cmd: '월급을 굴려!', term: '민간소비 · 경제 순환', beats: 12,
  line: '내가 쓴 돈은 가게 매출이 되고, 다시 누군가의 월급이 돼요. 돈은 돌고 돌아요.',
  make(s) {
    s.goal('동전을 빙글빙글!');
    const st = [['o01', 80, 165, 96, '김밥집'], ['o04', 205, 160, 96, '매출'], ['o06', 330, 165, 72, '알바 월급']].map(q => { const e = s.img(q[0], q[1], q[2], q[3], { z: 1 }); s.txt(q[4], q[1], 224, 17, { col: '#fff', st: C.ink }); return e; });
    s.fn(c => { c.strokeStyle = C.ink; c.lineWidth = 6; c.beginPath(); c.moveTo(20, 262); c.lineTo(380, 262); c.stroke(); }, 1);
    const small = s.img('coin', 24, 243, 36, { z: 6 }), big = s.img('coin', 200, 385, 136, { z: 5 }); s.main('coin', 62, 505, 116); let k = -1;
    s.rotate(200, 385, { need: 11, r: 88, on(t) { big.r = t; small.r = t * 2; small.x = 24 + 340 * Math.min(1, t / 11); const q = small.x > 320 ? 2 : small.x > 195 ? 1 : small.x > 70 ? 0 : -1; if (q > k) { k = q; st[q].punch(.45); Snd.coin(q * 2); s.burst(st[q].x, st[q].y, 'coin', 9, .8); s.shake(5); s.pop(['냠!', '띵!', '월급!'][q], st[q].x, 120); } }, done() { s.win('내 월급 → 김밥집 매출 → 알바생 월급!'); } });
  } },
/* ───────── 2. 환전소와 은행 ───────── */
{ id: 6, ch: 1, gest: 'mash', cmd: '공용 금고 채워!', term: '외환보유액 · 기축통화', beats: 9,
  line: '나라가 비상용으로 쌓아 둔 외화가 외환보유액. 세계가 가장 많이 쌓아 두는 돈, 달러가 기축통화예요.',
  make(s) {
    s.goal('금고를 마구 두드려!'); const led = s.led(200, 120, 280, '0칸', { lab: '비상금' }); const v = s.img('o05', 210, 290, 200, { z: 2 }); s.main('cash'); const N = 11; let n = 0;
    s.mash((c, e, x, y) => { if (n >= N) return; n++; const u = n % 4 !== 0; const b = s.card(x, y, 66, 38, u ? '$' : pick(['€', '¥', '£']), { fill: u ? '#8fd694' : C.pink, fs: 24, z: 6, r: rnd(-.5, .5) }); s.tw(b, { x: v.x - 18, y: v.y, s: .4 }, 130, 'in', () => { s.del(b); v.punch(.3); s.burst(v.x - 18, v.y, 'bill', 5, .7); }); v.s = 1 + n * .028; led.txt = n + '칸'; led.punch(.1); if (n >= N) s.in(140, () => { v.n = 'c10'; Snd.boing(); s.burst(v.x, v.y, 'bill', 40, 1.4); s.pop('뿅!', v.x, 190); s.win('달러 서랍이 제일 빵빵하다!', { wait: 200 }); }); }, { at: v });
  } },
{ id: 7, ch: 1, gest: 'swipe', term: '환율 노출',
  make(s) {
    const led = s.led(200, 128, 250, '1,300원', { lab: '1달러' }); let k = 0; s.o2 = { a: 0 }; const A = s.bird('idle', 88, 285, 118, { z: 4 }), B = s.bird('idle', 312, 285, 118, { z: 4, flip: 1 }); const ta = s.card(88, 372, 128, 46, '달러 받을 나', { fs: 18, fill: '#c9f2dd', z: 5 }), tb = s.card(312, 372, 128, 46, '달러 낼 나', { fs: 18, fill: '#ffd9de', z: 5 }); const o = s.o2;
    s.fn(c => { c.save(); c.translate(200, 375); c.fillStyle = C.ink; c.beginPath(); c.moveTo(0, -12); c.lineTo(34, 60); c.lineTo(-34, 60); c.fill(); c.rotate(o.a); c.fillRect(-172, -20, 344, 18); c.fillStyle = C.yel; c.fillRect(-168, -16, 336, 10); c.restore(); }, 2);
    s.tick = () => { const d = Math.sin(o.a) * 112; A.y = 300 + -d; B.y = 300 + d; ta.y = 402 - d; tb.y = 402 + d; }; const ar = s.txt('환율', 200, 215, 30, { col: C.yel, st: C.ink });
    s.swipe({ dirs: ['up'], at: { x: 200, y: 260 }, cb() { if (k > 2) return; k++; s.tw(o, { a: -.13 * k * -1 }, 220, 'back'); Snd.tap(k * 3); led.txt = nf(1300 + 40 * k) + '원'; led.punch(.3); s.tw(ar, { y: 215 - 12 * k }, 150); s.burst(200, 260, 'star', 7); s.shake(4 + k); A.punch(.3); B.punch(-.3); if (k === 1) { A.anim = 'happy'; B.anim = 'shock'; } if (k === 3) { B.anim = 'cry'; Snd.coin(4); s.burst(88, 230, 'coin', 14); s.pop('이득!', 88, 200, C.yel, 34); s.pop('손해…', 312, 330, '#fff', 30); s.win('', { wait: 700 }); } } });
  } },
{ id: 8, ch: 1, gest: 'drag', cmd: '한쪽만 당겨!', term: '고정금리 · 변동금리', beats: 10,
  line: '변동금리는 기준이 되는 금리가 바뀌면 이자도 바뀌어요. 고정금리는 약속한 기간 동안 그대로예요.',
  make(s) {
    s.goal('기준금리 ▲ 길어질 고지서는?'); const w = s.card(200, -40, 170, 50, '무게 +1', { fill: C.coral, col: '#fff', fs: 22, z: 6 }); s.go = () => { s.tw(w, { y: 124 }, 300, 'bounce'); s.in(150, () => { Snd.thud(); s.shake(8); }); };
    const es = shuf([0, 1]).map((v, i) => s.card(110 + i * 180, 232, 128, 118, v ? '말랑말랑' : '딱딱', { v, fs: 23, ic: v ? 'billVar' : 'billFix', iw: 52, iy: -24, ty: 32, z: 4, sub: v ? '' : '' })); s.main('type');
    s.tick = () => es.forEach(e => { if (e.v && !e.off) e.sx = 1 + Math.sin(s.t / 80) * .05; }); s.pull(es, { dist: 120, ok: e => e.v, done(e, ok) { Snd.rip(); s.tw(e, { pull: 330 }, 420, 'bounce'); s.shake(10); s.in(200, () => Snd.thud()); s.win('이자 고지서가 책상까지 덮쳤다! 변동금리였다', { wait: 520 }); } });
  } },
{ id: 9, ch: 1, gest: 'mash', term: '순이자이익 · NIM',
  make(s) {
    const led = s.led(200, 128, 230, '7개', { lab: '내 동전', fs: 26 }); const pals = ['squ0', 'cat1', 'pig0', 'ham0'].map((n, i) => s.img(n, 52 + i * 98, 465, 82, { z: 3 })); const ck = [...Array(7)].map((_, i) => s.img('coin', 112 + (i % 4) * 58 + (i > 3 ? 29 : 0), 232 + Math.floor(i / 4) * 62, 52, { z: 4 })); let n = 0;
    s.mash(() => { if (n > 3) return; const e = ck[6 - n], p = pals[n++]; Snd.whoosh(); s.tw(e, { x: p.x, y: p.y - 12, s: .6 }, 170, 'in', () => { e.hide = true; p.punch(.45); s.burst(p.x, p.y - 20, 'star', 6, .6); s.pop('냠', p.x, p.y - 56, '#fff', 24); }); led.txt = 7 - n + '개'; led.punch(.25); if (n === 4) { s.in(260, () => { ck.slice(0, 3).forEach(q => q.punch(.5)); s.pop('3개는 내 거!', 200, 340, C.yel, 34); Snd.coin(4); }); s.win('', { wait: 700 }); } }, { at: { x: 200, y: 262 } });
  } },
{ id: 10, ch: 1, gest: 'swipe', cmd: '늦은 고지서 걸러!', term: '연체율', beats: 11,
  line: '빌려준 돈 가운데 갚을 날을 기준보다 오래 넘긴 돈의 비율. 오르면 은행이 긴장해요.',
  make(s) {
    s.goal('체를 좌우로 털털털!'); const led = s.led(200, 120, 280, '0.0%', { lab: '늦은 편지' }); const sv = s.img('c12', 200, 290, 200, { z: 4 }); s.main('shake');
    s.wiggle(sv, 8, c => { for (let i = 0; i < 2; i++) { const late = c % 3 === 0 && i === 0; const e = s.card(sv.x + rnd(-60, 60), late ? 215 : 350, 52, 34, late ? '늦음' : '제때', { fs: 15, fill: late ? C.coral : '#fff', col: late ? '#fff' : C.ink, z: late ? 6 : 3 }); if (late) s.tw(e, { y: 205 - c * 4 }, 200, 'back'); else e.fly = { vx: rnd(-80, 80), vy: 60, vr: rnd(-5, 5) }; } led.txt = (c * .07).toFixed(1) + '%'; led.col = c > 5 ? C.coral : C.yel; }, () => s.win('한 달 넘게 늦은 것만 체에 걸렸다!'));
  } },
/* ───────── 3. 점심 장사 ───────── */
{ id: 11, ch: 2, gest: 'on', cmd: '한 줄로 찍어!', term: '매출 = 가격 × 판매량',
  line: '한 줄 4,000원짜리를 3줄 팔면 매출은 12,000원. 매출은 파는 값과 파는 개수의 곱이에요.',
  make(s) {
    s.goal('쿵! 쿵! 쿵! 박자에 맞춰 계산'); const led = s.led(200, 200, 260, '0원', { lab: '판 돈' }); const reg = s.img('o04', 290, 330, 150, { z: 3 }); const k = [0, 1, 2].map(i => s.img('o01', 150 - i * 62, 352, 84, { z: 5 - i })); s.main('type', 80, 500, 140);
    const slip = s.card(200, 262, 0, 0, '', { hide: true }); let n = 0;
    s.go = () => s.rhythm([[0, 1, 2], [0, 1, 3], [0, 2, 3]], { each(i) { n++; const e = k[i]; s.tw(e, { x: 290, y: 330, s: .3 }, 110, 'in', () => { e.hide = true; reg.punch(.4); s.burst(290, 280, 'coin', 8); }); k.slice(i + 1).forEach(q => s.tw(q, { x: q.x + 62 }, 120)); led.txt = nf(n * 4000) + '원'; led.punch(.3); }, end(g, N, gr) { g >= 2 ? s.win(`4,000원 × ${g}줄 = ${nf(4000 * g)}원`, { grade: gr }) : s.lose('손님이 줄 서다 갔다', { grade: gr }); } });
  } },
{ id: 12, ch: 2, gest: 'swipe', cmd: '김밥값에서 빼!', term: '매출원가 · 매출총이익률', beats: 11,
  line: '김밥을 만드는 데 직접 들어간 돈이 매출원가. 빼고 남은 몫이 매출총이익이에요. 월세는 여기서 안 빼요.',
  make(s) {
    s.goal('재료값만 쓱쓱 베어!'); const led = s.led(200, 120, 310, '12,000원', { lab: '김밥 판 돈' }); const at = shuf([[95, 235], [205, 320], [305, 225]]); const D = [['김', 1000, 1], ['밥', 2000, 1], ['속재료', 3000, 1]];
    const es = D.map((q, i) => s.card(at[i][0], at[i][1], 108, 74, q[0], { sub: q[2] ? nf(q[1]) + '원' : '', fs: 24, ty: q[2] ? -8 : 0, v: q, bob: i * 2 + 1, z: 4, fill: q[2] ? '#fff' : '#ffd9de' })); s.img('o03', 325, 495, 110, { z: 1 }); s.main('look'); let left = 12000, n = 0;
    s.slash(es, e => { n++; left -= e.v[1]; led.txt = nf(left) + '원'; led.punch(.3); s.pop('−' + nf(e.v[1]), e.x, e.y - 34, '#fff', 24); if (n === 3) { led.lab = '남은 돈'; s.win('12,000 − 6,000 = 6,000원. 매출총이익률 50%!', { wait: 350 }); } });
  } },
{ id: 13, ch: 2, gest: 'hold', cmd: '월세 괴물 먹여!', term: '판관비 · 영업이익', beats: 13,
  line: '월세, 광고비처럼 팔고 관리하는 데 드는 돈이 판관비. 매출총이익에서 판관비를 빼면 영업이익이에요.',
  make(s) {
    s.goal('월세 3 + 광고 2, 5개만 먹이고 떼!'); const led = s.led(200, 120, 290, '8', { lab: '번 돈', fs: 28 }); const cat = s.img('cat1', 100, 250, 130, { z: 3 }), ham = s.img('ham1', 300, 262, 120, { z: 3 }); const a = s.txt('월세 0/3', 100, 340, 21, { col: '#fff', st: C.ink }), b = s.txt('광고비 0/2', 300, 340, 21, { col: '#fff', st: C.ink });
    const cs = [...Array(8)].map((_, i) => s.img('coin', 172 + (i % 4) * 40, 420 + Math.floor(i / 4) * 42, 38, { z: 4 })); s.main('save', 74, 505, 130); let n = 0, acc = 0;
    s.hold({ sec: 9, gauge: false, at: { x: 230, y: 430 }, on(p, _, dt) { acc += dt; const need = .3; if (acc < need || n >= 5 || !dt) return; acc = 0; const e = cs[n++], t = n <= 3 ? cat : ham; Snd.tap(n); s.tw(e, { x: t.x, y: t.y + 10, s: .3 }, 150, 'in', () => { e.hide = true; t.punch(.35); s.burst(t.x, t.y, 'coin', 4, .5); }); led.txt = String(8 - n); led.punch(.2); a.txt = `월세 ${Math.min(3, n)}/3`; b.txt = `광고비 ${Math.max(0, n - 3)}/2`; if (n === 5) { s.holdP.off = true; s.in(200, () => { s.pop('배부르다!', 200, 200, '#fff', 34); s.pop('3개 남았다', 230, 400, C.yel, 34); cs.slice(5).forEach(q => q.punch(.5)); led.lab = '진짜 남은 돈'; Snd.coin(4); }); s.win('', { wait: 750 }); } }, up() { acc = .2; } });
  } },
{ id: 14, ch: 2, gest: 'swipe', cmd: '영수증 찢어!', term: '매출채권 · 영업현금흐름', beats: 8,
  line: '외상으로 팔면 매출은 오늘 찍히지만 돈은 나중에 와요. 아직 못 받은 돈이 매출채권이에요.',
  make(s) {
    s.goal('옆으로 쫙!'); const a = s.led(105, 120, 180, '0', { lab: '판 돈' }), b = s.led(297, 120, 180, '0', { lab: '들어온 돈' }); const h = s.hero = s.bird('tear', 200, 315, 290, { f: 0 }); s.img('o05', 330, 497, 96, { z: 2 }); const cal = s.card(80, 495, 100, 84, '다음 달', { fs: 20, head: C.coral, z: 2 });
    s.tearX({ dist: 150, on(p) { h.f = Math.min(2, Math.floor(p * 3)); h.sx = 1 + p * .08; }, done() { h.f = 3; h.sx = 1; Snd.rip(); s.shake(12); s.stop(80); s.burst(200, 330, 'shred', 36, 1.1); s.in(200, () => { a.txt = '100'; a.col = C.mint; a.punch(.4); Snd.stamp(); }); s.in(520, () => { b.punch(-.3); b.col = C.coral; cal.sub = '입금 예정'; cal.ty = -4; cal.punch(.4); Snd.no(); }); const f = () => h.f = null; s.win('매출은 100인데 금고는 텅! 돈은 다음 달에', { wait: 800 }); s.in(800, f); } });
  } },
{ id: 15, ch: 2, gest: 'hold', cmd: '공장값 빼!', term: 'FCF(잉여현금흐름)', beats: 9,
  line: '장사해서 번 현금에서 기계나 공장에 쓴 돈을 뺀 것. 회사가 정말 자유롭게 쓸 수 있는 돈이에요.',
  make(s) {
    s.goal('꾹 눌러 기계를 끝까지 들어 올려!'); const a = s.led(105, 120, 180, '80', { lab: '성적표' }), b = s.led(297, 120, 180, '100', { lab: '지갑' }); const box = s.img('o05', 200, 430, 180, { z: 2 }), fac = s.img('factory', 188, 400, 104, { z: 3 }); const lab = s.txt('기계값 60', 188, 460, 19, { col: '#fff', st: C.ink, z: 6 });
    s.fn(c => { c.fillStyle = C.ink; c.fillRect(fac.x - 3, 145, 6, fac.y - 190); c.fillStyle = C.yel; c.fillRect(fac.x - 26, fac.y - 52, 52, 12); }, 4); s.main('g_stun', 62, 505, 116); s.img('o13', 345, 505, 90, { z: 2 });
    s.hold({ sec: 1.5, fall: 1.6, at: fac, on(p) { fac.y = 400 - 185 * p; lab.y = fac.y + 60; fac.r = Math.sin(s.t / 40) * .05 * p; b.txt = String(Math.round(100 - 60 * p)); }, up(p) { if (p > .2) { Snd.thud(); s.pop('쿵', fac.x, fac.y, '#fff'); } }, full() { Snd.pop(); fac.fly = { vx: 380, vy: -500, vr: 6 }; lab.hide = true; b.col = C.coral; b.punch(-.4); box.punch(.4); s.burst(200, 380, 'coin', 16); s.win('이익은 80 그대로, 쓸 수 있는 현금은 40!', { wait: 450 }); } });
  } },
/* ───────── 4. 사무실 ───────── */
{ id: 16, ch: 3, gest: 'drag', term: 'QoQ · YoY', keep: true,
  make(s) {
    const y = Math.random() < .5; s.goal(y ? '「작년 이맘때」 옆에!' : '「바로 전」 옆에!'); const Z = [['바로 전', 150, 0], ['작년 이맘때', 100, 1]].map((q, i) => s.card(105 + i * 190, 232, 168, 136, String(q[1]), { sub: q[0], subfs: 20, fs: 42, ty: -16, v: q[2], z: 2, head: i ? C.mint : C.coral }));
    const me = s.card(200, 408, 150, 100, '120', { sub: '이번 점수', subfs: 18, fs: 38, ty: -12, fill: '#ffe08a', z: 6 }); Z.forEach(z => { z.ax = z.x; z.ay = 350; }); s.main('report', 66, 505, 124);
    s.drag([me], { to: Z, ok: (e, z) => !!z.v === y, done(e, z, ok) { const up = z.v; s.pop(up ? '올랐다! +20%' : '떨어졌다… −20%', 200, 160, up ? C.yel : '#fff', 36); up ? Snd.cheer() : Snd.boing(); s.shake(6); ok ? s.win('', { wait: 700 }) : s.lose('', { wait: 700 }); } });
  } },
{ id: 17, ch: 3, gest: 'swipe', cmd: '다음 표 펼쳐!', term: '실적 · 가이던스', beats: 9,
  line: '실적은 지나간 성적, 가이던스는 회사가 말하는 다음 전망. 실적이 좋아도 전망이 나쁘면 주가가 내릴 수 있어요.',
  make(s) {
    s.goal('왼쪽으로 휙휙 넘겨!'); const P = [['이번 분기 실적', '▲ 30%', C.mint], ['다음 분기 전망', '▼ 하향', C.coral]]; const pages = P.map((p, i) => s.card(200, 255, 250, 190, p[1], { sub: '', fs: 42, col: i ? '#c23b4b' : '#1f8a5b', head: p[2], z: 4 - i, ty: 14, nm: p[0] })); const cover = s.card(200, 255, 250, 190, '회사 소식', { fs: 34, fill: C.periD, col: '#fff', z: 6 }); const nm = s.txt('', 200, 200, 21, { z: 5.5, hide: true }); const bs = [80, 200, 320].map((x, i) => s.bird('idle', x, 492, 130, { ph: i * .3 })); s.img('o13', 0, 0, 1, { hide: true }); let k = 0; const D = [cover, pages[0]];
    s.swipe({ dirs: ['left'], at: { x: 230, y: 260 }, cb() { const e = D[k++]; if (!e) return; Snd.rip(); s.tw(e, { x: -220, r: -.7 }, 230, 'in'); nm.hide = false; nm.txt = P[k - 1][0]; s.shake(5); if (k === 1) { bs.forEach(b => { b.anim = 'happy'; b.punch(.4); }); Snd.cheer(); s.burst(200, 250, 'conf', 20); } else { bs.forEach((b, i) => { b.anim = 'shock'; b.punch(-.5); s.tw(b, { y: 470 }, 90, 'out', () => s.tw(b, { y: 492 }, 200, 'bounce')); }); Snd.boing(); s.pop('!?', 200, 400, '#fff', 40); s.win('성적은 좋은데 다음 전망이 나쁘다!', { wait: 650 }); } } });
  } },
{ id: 18, ch: 3, gest: 'off', cmd: '한 주씩 나눠!', term: 'EPS(주당순이익)',
  line: '회사 이익을 주식 수로 나눈 것. 이익이 같아도 주식이 늘면 한 주의 몫은 작아져요.',
  make(s) {
    s.goal('쿵 「짝」 쿵 「짝」 사이에 눌러!'); const led = s.led(200, 200, 290, '100', { lab: '케이크' }); const pl = [0, 1, 2, 3].map(i => { const e = s.card(68 + i * 88, 330, 78, 84, '', { fill: '#fff', z: 2 }); s.txt('1주', e.x, 392, 17, { col: '#fff', st: C.ink }); return e; }); s.main('g_bounce', 80, 500, 130); let n = 0;
    s.go = () => s.rhythm([.5, 1.5, 2.5, 3.5], { each(i) { n++; const c = s.fn(q => { q.translate(pl[i].x, pl[i].y - 4); q.beginPath(); q.rect(-34, -34, 68, 68); q.clip(); const a = ATLAS.o11; q.drawImage(IMG.props, a[0] + 6, a[1] + 26, 98, 90, -34, -31, 68, 62); }, 4); pl[i].punch(.45); s.burst(pl[i].x, 310, 'conf', 8, .7); }, end(g, N, gr) { if (g < 2) return s.lose('접시를 놓쳤다', { grade: gr }); led.lab = '한 접시'; led.txt = '100 ÷ 4 = 25'; led.punch(.3); s.win('이익 100을 4주로 나누면 한 주에 25. 8주면 12.5!', { grade: gr, wait: 350 }); } });
  } },
{ id: 19, ch: 3, gest: 'drag', term: 'PER · PBR',
  make(s) {
    const e0 = Math.random() < .5; const led = s.led(200, 128, 200, '? 배', { fs: 30 }); const Z = shuf([['ruler1', '1년에 버는 돈 1,000', 1], ['ruler2', '가진 재산 5,000', 0]]).map((q, i) => { const on = !!q[2] === e0; const e = s.img(q[0], 200, 218 + i * 105, 250, { z: 2, v: q[2], a: on ? 1 : .38 }); s.txt(q[1], 200, 264 + i * 105, 18, { col: '#fff', st: C.ink, a: on ? 1 : .5 }); return e; }); const z0 = Z.find(z => !!z.v === e0);
    const t = s.img('tag', 285, 455, 100, { txt: '10,000', fs: 20, ty: 20, tw: 76, z: 6 }); s.main('look');
    s.drag([t], { to: [z0], done() { led.lab = e0 ? '버는 돈의' : '재산의'; s.num(led, 0, e0 ? 10 : 2, 380, v => Math.round(v) + '배'); s.pop(e0 ? '10배!' : '2배!', 200, 180, C.yel, 40); s.win('', { wait: 650 }); } });
  } },
{ id: 20, ch: 3, gest: 'mash', cmd: '한 장당 값 붙여!', term: '시가총액', beats: 9,
  line: '한 주 가격 × 전체 주식 수. 회사 전체에 붙은 가격표예요.',
  make(s) {
    s.goal('주식 10장에 2만 원 도장 쾅쾅쾅!'); const led = s.led(200, 120, 280, '0원', { lab: '전부 합쳐서' }); const ps = [...Array(10)].map((_, i) => s.card(80 + (i % 5) * 60, 205 + Math.floor(i / 5) * 78, 54, 68, '주식', { fs: 16, z: 2 })); const st = s.img('stamp', 200, 400, 84, { z: 8 }); const bl = s.fn(c => { const r = 16 + n * 5; c.translate(320, 480 - n * 5); c.fillStyle = C.ink; c.beginPath(); c.arc(0, 0, r + 3, 0, 7); c.fill(); c.fillStyle = C.coral; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.fillStyle = '#ffd3d3'; c.fillRect(-r * .5, -r * .55, r * .28, r * .28); text(c, '시총', 0, 2, 12 + n, '#fff'); }, 3); let n = 0; s.main('g_stomp', 92, 495, 130);
    s.mash(() => { if (n >= 10) return; const e = ps[n++]; Snd.stamp(); st.x = e.x; st.y = e.y - 26; st.punch(-.5); e.punch(.35); e.txt = '2만'; e.fill = '#ffd9de'; e.col = '#c23b4b'; e.fs = 20; led.txt = n * 2 + '만 원'; led.punch(.15); s.shake(4 + n * .4); if (n === 10) { s.in(180, () => { Snd.pop(); s.burst(320, 430, 'conf', 30); }); s.win('2만 원 × 10주 = 시가총액 20만 원', { wait: 260 }); } }, { at: { x: 200, y: 260 } });
  } },
/* ───────── 5. 이사회와 개찰구 ───────── */
{ id: 21, ch: 4, gest: 'swipe', cmd: '주주함에 꽂아!', term: '배당기준일', beats: 11,
  line: '기준일에 주주 명단에 있어야 배당을 받아요. 하루라도 늦으면 이번 배당은 없어요.',
  make(s) {
    s.goal('기준일에 이미 주주였던 쪽으로!'); s.card(200, 122, 230, 48, '마감! 여기까지', { fill: C.coral, col: '#fff', fs: 20 }); let env, round = 0, L; const box = [0, 1].map(i => s.card(82 + i * 236, 270, 132, 160, '', { fs: 21, z: 2, head: C.periD })); const bd = [0, 1].map(i => s.bird('idle', 82 + i * 236, 238, 96, { z: 3, flip: i }));
    const deal = () => { L = Math.random() < .5 ? 0 : 1; box.forEach((b, i) => { b.txt = i === L ? '먼저\n와 있음' : '지금\n뛰어오는 중'; b.ty = 44; b.fs = 20; b.punch(.2); bd[i].anim = i === L ? 'idle' : 'rush'; b.fill = i === L ? '#c9f2dd' : C.paper; b.mark = i === L; }); env = s.img('o06', 200, 440, 74, { z: 6 }); env.punch(.4); }; deal(); s.main('coin', 200, 512, 100);
    s.swipe({ dirs: ['left', 'right'], at: { x: 200, y: 420 }, cb(d) { if (!env) return; const e = env, i = d === 'left' ? 0 : 1; env = null; s.tw(e, { x: box[i].x, y: 262, s: .5, r: d === 'left' ? -1 : 1 }, 170, 'out', () => { s.del(e); box[i].punch(.35); }); if (i !== L) { bd[i].anim = 'cry'; return s.lose('마감 뒤에 온 친구였어요', { wait: 260 }); } s.in(170, () => { Snd.coin(round * 2); s.burst(box[i].x, 250, 'coin', 14); bd[i].anim = 'happy'; s.shake(5); }); if (++round === 2) s.win('기준일의 주주에게 배당 쏙!', { wait: 300 }); else s.in(330, deal); } });
  } },
{ id: 22, ch: 4, gest: 'rotate', cmd: '매입했으면 찢어!', term: '자사주 매입 · 소각', beats: 12,
  line: '회사가 자기 주식을 사서(매입) 없애면(소각), 전체 주식 수가 줄어 남은 한 주의 몫이 커져요.',
  make(s) {
    s.goal('파쇄기 손잡이를 돌려!'); const a = s.led(105, 120, 186, '10주', { lab: '전체' }), b = s.led(298, 120, 180, '10%', { lab: '내 1장' }); const pp = s.fn(c => { const p = prog; c.save(); c.beginPath(); c.rect(60, 140, 170, 142); c.clip(); c.translate(145, 212 + p * 118); pbox(c, -52, -56, 104, 112, C.paper, { sh: 0 }); c.fillStyle = '#8fd6b0'; c.fillRect(-42, -46, 84, 8); text(c, '종이', 0, -6, 19); drawSpr(c, 'coin', 26, 24); c.restore(); pbox(c, 66, 280, 158, 66, C.periD, {}); c.fillStyle = C.ink; c.fillRect(84, 288, 122, 8); text(c, '파쇄기', 145, 320, 18, '#fff'); for (let i = 0; i < 9; i++) { const h = 74 * p; c.fillStyle = C.ink; c.fillRect(82 + i * 14, 346, 11, h + 2); c.fillStyle = i % 2 ? '#fff' : '#bfe8d2'; c.fillRect(84 + i * 14, 346, 7, h); } }, 2); let prog = 0; const cr = s.fn(c => { c.translate(300, 350); c.rotate(ang); c.fillStyle = C.ink; c.fillRect(-7, -7, 14, 66); c.fillStyle = C.yel; c.fillRect(-3, -3, 6, 56); c.fillStyle = C.ink; c.beginPath(); c.arc(0, 58, 19, 0, 7); c.fill(); c.fillStyle = C.coral; c.beginPath(); c.arc(0, 58, 15, 0, 7); c.fill(); }, 5); let ang = 0; s.main('look', 66, 508, 112);
    s.rotate(300, 350, { need: 11, r: 74, on(t) { ang = t; prog = t / 11; if (Math.random() < .5) { s.burst(rnd(90, 200), 350, 'shred', 1, .4); if (Math.random() < .4) Snd.rip(); } }, done() { Snd.pop(); s.burst(145, 400, 'shred', 34, 1.1); s.shake(9); a.txt = '9주'; a.punch(-.4); b.txt = '11.1%'; b.col = C.mint; s.in(200, () => b.punch(.5)); s.win('10주 → 9주. 내 1주의 몫이 커졌다!', { wait: 420 }); } });
  } },
{ id: 23, ch: 4, gest: 'swipe', cmd: '빚표를 뒤집어!', term: 'CB(전환사채)', beats: 12,
  line: '빚인데 주식으로 바꿀 수 있는 채권. 주식으로 바뀌면 전체 주식이 늘어 원래 주주의 지분율은 내려가요.',
  make(s) {
    s.goal('주가가 10,000원을 넘으면 휙!'); const led = s.led(200, 120, 290, '8,000원', { lab: '지금 주가' }); let p = 8000; const li = s.img('light-red', 345, 250, 74, { z: 3 }); const f = s.card(200, 275, 170, 150, '차용증', { sub: '10,000 넘으면!', fs: 30, ty: -6, fill: '#e2b98a', z: 4 }); s.main('type'); const me = s.card(290, 480, 170, 60, '내 몫 10%', { fs: 21, z: 3 }); let cross = false;
    s.go = () => { s.tick = dt => { if (s.state !== 'play') return; p += dt * (700 + 330 * Math.sin(s.t / 130) * 2.4) * (cross ? .5 : 1.7); led.txt = nf(Math.round(p / 50) * 50) + '원'; if (p >= 10000 && !cross) { cross = true; led.col = C.mint; li.n = 'light-green'; li.punch(.5); f.mark = true; led.punch(.4); Snd.bell(); s.pop('지금!', 200, 180, C.yel, 40); } }; };
    s.swipe({ ents: [f], hdirs: ['right'], when: () => cross, cb() { f.off = true; if (p < 10000) { Snd.no(); return s.lose('아직 빨간불이었어요', { wait: 150 }); } s.tw(f, { sx: 0 }, 110, 'in', () => { f.txt = '새 주식'; f.sub = '빚 → 주식'; f.fill = '#c9f2dd'; Snd.snap(); s.tw(f, { sx: 1 }, 150, 'back'); s.burst(200, 270, 'conf', 20); }); s.in(420, () => { me.txt = '내 몫 8%'; me.fill = '#ffd9de'; me.punch(-.4); Snd.no(); }); s.win('빚이 주식으로! 대신 내 지분은 10% → 8%', { wait: 700 }); } });
  } },
{ id: 24, ch: 4, gest: 'rotate', cmd: '만기표 갈아 끼워!', term: '차환', beats: 11,
  line: '갚을 날이 된 빚을 새 빚을 내서 갚는 것. 새 이자가 더 비싸면 부담이 커져요.',
  make(s) {
    s.goal('반 바퀴 돌려 새 빚표로!'); const led = s.led(200, 120, 280, '연 3%', { lab: '내는 이자' }); let a = 0; const cx = 210, cy = 305; const A = s.card(0, 0, 122, 80, '오늘 만기', { sub: '이자 3%', fs: 21, ty: -8, fill: '#ffd9de', z: 4 }), B = s.card(0, 0, 122, 80, '3년 뒤 만기', { sub: '이자 5%', fs: 19, ty: -8, fill: '#c9f2dd', z: 4 });
    s.fn(c => { c.translate(cx, cy); c.fillStyle = C.ink; c.beginPath(); c.arc(0, 0, 104, 0, 7); c.fill(); c.fillStyle = C.periD; c.beginPath(); c.arc(0, 0, 98, 0, 7); c.fill(); c.rotate(a); c.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.fillRect(-3, 80, 6, 12); } }, 1); const pos = () => { A.x = cx + Math.sin(a) * 92; A.y = cy - Math.cos(a) * 92; B.x = cx - Math.sin(a) * 92; B.y = cy + Math.cos(a) * 92; A.s = 1 - .22 * (a / Math.PI); B.s = .78 + .22 * (a / Math.PI); }; pos(); s.txt('▲ 지금 내는 빚', 210, 172, 1, { hide: true }); s.main('type', 66, 508, 118);
    s.rotate(cx, cy, { need: 9.4, r: 128, on(t) { a = Math.PI * t / 9.4; pos(); }, done() { a = Math.PI; pos(); Snd.snap(); A.fly = { vx: 200, vy: 100, vr: 7 }; B.punch(.4); s.burst(B.x, B.y, 'star', 12); s.in(250, () => { led.txt = '연 5%'; led.col = C.coral; led.punch(-.4); s.hero.anim = 'shock'; Snd.thud(); s.shake(7); }); s.win('옛 빚은 끝! 그런데 새 이자가 5%…', { wait: 650 }); } });
  } },
{ id: 25, ch: 4, gest: 'on', cmd: '원화 금액 세어!', term: '거래량 · 거래대금',
  line: '몇 주가 오갔는지가 거래량, 얼마어치가 오갔는지가 거래대금. 둘은 따로 세요.',
  make(s) {
    s.goal('쿵 쿵 쿵 쿵! 개찰구로 통과'); const a = s.led(105, 200, 180, '0주', { lab: '몇 장' }), b = s.led(298, 200, 184, '0원', { lab: '얼마어치' }); const g = s.img('i11', 225, 335, 200, { z: 3 }); s.main('ride', 72, 495, 130); let n = 0; const tk = [0, 1, 2, 3].map(i => s.card(60 - i * 30, 372, 72, 46, '1주', { sub: '', fs: 19, fill: '#ffe08a', z: 5 - i * .1 }));
    s.go = () => s.rhythm([[0, 1, 2, 3], [0, 1, 1.5, 3], [0, 1, 2, 2.5]], { each(i) { n++; const e = tk[i]; s.tw(e, { x: 460, y: 330 }, 230, 'out'); g.punch(.35); s.burst(225, 330, 'coin', 7); a.txt = n + '주'; b.txt = n * 10 + '만 원'; a.punch(.25); b.punch(.25); tk.slice(i + 1).forEach(q => s.tw(q, { x: q.x + 30 }, 120)); }, end(k, N, gr) { k >= 2 ? s.win(`10만 원 × ${k}주 → 거래량 ${k}주, 거래대금 ${k * 10}만 원`, { grade: gr }) : s.lose('개찰구 문이 닫혔다', { grade: gr }); } });
  } },
/* ───────── 6. 알바 교대 ───────── */
{ id: 26, ch: 5, gest: 'swipe', cmd: '단말기에 긁어!', term: '가맹점 수수료', beats: 8,
  line: '손님이 카드로 내면 가게는 카드사에 수수료를 떼고 받아요. 매출 만 원이 통장에는 만 원보다 적게 들어와요.',
  make(s) {
    s.goal('카드를 오른쪽으로 쫙!'); const led = s.led(200, 120, 300, '0원', { lab: '가게 통장' }); const t = s.img('o15', 215, 290, 230, { z: 2 }); const c = s.card(70, 215, 104, 66, 'CARD', { fill: C.sky, fs: 20, z: 5, col: '#fff' }); s.img('ham0', 340, 498, 90, { z: 2 }); s.main('coin', 76, 500, 140);
    s.swipe({ dirs: ['right'], at: { x: 110, y: 220 }, stay: true, cb() { if (c.off) return; c.off = true; s.tw(c, { x: 480 }, 190, 'lin'); Snd.slash(); s.shake(7); s.in(170, () => { Snd.bell(); t.punch(.35); s.pop('띠링! 10,000원', 200, 190, '#fff', 26); s.burst(215, 260, 'coin', 16); s.num(led, 0, 10000, 260, v => nf(v) + '원'); }); s.in(620, () => { const f = s.img('coin', 215, 260, 34, { z: 8 }); s.tw(f, { x: 330, y: 470 }, 260, 'in', () => { s.del(f); Snd.coin(1); s.pop('수수료 150', 300, 430, C.coral, 22); led.txt = '9,850원'; led.punch(-.3); }); }); s.win('10,000원 긁고 통장엔 9,850원!', { wait: 1050 }); } });
  } },
{ id: 27, ch: 5, gest: 'rotate', cmd: '수리비 올려!', term: '손해율', beats: 12,
  line: '보험사가 받은 보험료 가운데 보험금으로 나간 비율. 사고와 수리비가 늘면 손해율이 올라요.',
  make(s) {
    s.goal('렌치를 돌려 버스를 고쳐!'); const a = s.led(105, 120, 186, '100', { lab: '받은 보험료' }), b = s.led(298, 120, 180, '60', { lab: '준 보험금' }); const bus = s.img('i10', 170, 262, 210, { z: 2 }); let p = 0, ang = 0; s.fn(c => { c.translate(325, 262); c.fillStyle = C.ink; c.beginPath(); c.arc(0, 0, 56, Math.PI, 0); c.fill(); [[C.mint, 0], [C.yel, .4], [C.coral, .7]].forEach(q => { c.fillStyle = q[0]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 50, Math.PI * (1 + q[1]), Math.PI * 2); c.fill(); }); c.rotate(-Math.PI / 2 + Math.PI * (.3 + .55 * p)); c.fillStyle = C.ink; c.fillRect(-3, -46, 6, 50); }, 3); s.txt('수리비', 325, 282, 18, { col: '#fff', st: C.ink }); const wr = s.fn(c => { c.translate(215, 420); c.rotate(ang); c.fillStyle = C.ink; c.fillRect(-13, -62, 26, 124); c.fillStyle = '#dfe4f7'; c.fillRect(-9, -58, 18, 116); c.fillStyle = C.ink; c.fillRect(-20, -76, 40, 32); c.fillStyle = '#dfe4f7'; c.fillRect(-16, -72, 32, 24); c.fillStyle = bgc; c.fillRect(-7, -78, 14, 20); }, 5); const bgc = CH[5].bg; s.main('drive', 60, 508, 112);
    s.rotate(215, 420, { need: 10.5, r: 86, on(t) { ang = t; p = t / 10.5; b.txt = String(Math.round(60 + 30 * p)); bus.r = Math.sin(t * 3) * .03; if (Math.random() < .12) s.burst(rnd(120, 230), 280, 'dust', 1, .5); }, done() { bus.punch(.4); Snd.bell(); b.col = C.coral; b.punch(.4); s.burst(170, 260, 'star', 16); s.pop('90%!', 325, 210, C.coral, 34); s.win('보험료 100 받고 보험금 90. 손해율 90%!', { wait: 420 }); } });
  } },
{ id: 28, ch: 5, gest: 'off', cmd: '한 번씩 통과시켜!', term: '위탁매매 수수료',
  line: '주식 주문을 대신 체결해 주는 대가로 증권사가 받는 돈. 거래가 많을수록 증권사가 벌어요.',
  make(s) {
    s.goal('문이 열리는 「짝」에 눌러!'); const led = s.led(200, 200, 290, '0원', { lab: '문지기 용돈' }); const d = s.img('lift-closed', 200, 335, 150, { z: 2 }); s.txt('엘리베이터', 200, 262, 16, { col: '#fff', st: C.ink, z: 4 }); s.tick = () => { const o = ((Snd.beat() + .5) % 1) < .42; d.n = o ? 'lift-open' : 'lift-closed'; }; s.img('pig0', 335, 495, 92, { z: 2 }); s.main('g_step', 78, 498, 130); let n = 0;
    s.go = () => s.rhythm([.5, 1.5, 2.5, 3.5], { each() { n++; const e = s.card(60, 400, 72, 46, '손님', { fs: 19, fill: '#ffe08a', z: 6 }); s.tw(e, { x: 200, y: 345, s: .3 }, 130, 'in', () => { s.del(e); d.punch(.3); }); const c = s.img('coin', 200, 350, 30, { z: 7 }); s.tw(c, { x: 330, y: 470 }, 300, 'in', () => s.del(c)); led.txt = n * 100 + '원'; led.punch(.3); s.burst(200, 340, 'star', 6); }, end(g, N, gr) { g >= 2 ? s.win(`주문 ${g}건 체결, 수수료 동전도 ${g}개`, { grade: gr }) : s.lose('문에 주문서가 끼었다', { grade: gr }); } });
  } },
{ id: 29, ch: 5, gest: 'mash', cmd: '빈 책상 찍어!', term: '공실률', beats: 10,
  line: '빌려줄 수 있는 공간 가운데 비어 있는 비율. 공실률이 오르면 건물주의 월세 수입이 줄어요.',
  make(s) {
    s.goal('「빈방」만 찾아서 콕콕!'); const led = s.led(200, 120, 260, '40%', { lab: '빈방' }); const v = shuf([...Array(10).keys()]).slice(0, 4); const R = [...Array(10)].map((_, i) => s.card(52 + (i % 5) * 74, 220 + Math.floor(i / 5) * 110, 68, 98, v.includes(i) ? '빈방' : '', { fs: 20, v: v.includes(i), fill: v.includes(i) ? '#3a447d' : '#ffe9a8', col: '#fff', ic: v.includes(i) ? null : 'seat', iw: 44, z: 2 })); const oc = s.img('squ0', 330, 492, 100, { z: 2 }); s.main('idle'); let n = 4;
    s.mash((c, e) => { if (!e.v) { e.punch(-.3); Snd.no(); s.pop('사용 중', e.x, e.y, '#fff', 18); return; } e.v = 0; e.off = true; Snd.stamp(); e.fill = '#ffe9a8'; e.txt = '입주!'; e.col = '#c23b4b'; n--; led.txt = n * 10 + '%'; led.punch(.3); s.burst(e.x, e.y, 'conf', 10, .8); oc.punch(.3); if (!n) { oc.n = 'squ3'; s.win('방 10개 중 빈방 4 → 0. 공실률 0%!', { wait: 200 }); } }, { ents: R });
  } },
{ id: 30, ch: 5, gest: 'hold', cmd: '기름값만 덜어!', term: '정제마진', beats: 12,
  line: '석유제품 값에서 원유값 등을 뺀, 정유사가 남기는 몫. 원유값만 오르고 제품값이 그대로면 얇아져요.',
  make(s) {
    const raw = s.raw = pick([60, 70, 80]); const led = s.led(200, 120, 280, '100', { lab: '컵에 남은 주스' }); s.img('i08', 78, 300, 140, { z: 1 }); let p = 0; s.fn(c => { pbox(c, 180, 170, 96, 250, '#fff', {}); const h = 238; c.fillStyle = '#e8ecfb'; c.fillRect(186, 176, 84, h * (1 - 0)); c.fillStyle = C.yel; c.fillRect(186, 176 + h * p, 84, h * (1 - p)); const y = 176 + h * raw / 100, w = h * .12; c.fillStyle = 'rgba(95,207,159,.75)'; c.fillRect(168, y - w, 120, w * 2); c.fillStyle = C.ink; c.fillRect(168, y - 2, 120, 4); text(c, `${raw}까지!`, 332, y, 19, '#fff', { st: C.ink }); }, 2); s.img('c15', 332, 492, 86, { z: 2 }); s.main('coin', 78, 500, 130);
    s.hold({ sec: 2.5, gauge: false, at: { x: 228, y: 300 }, on(q) { p = q; led.txt = String(Math.round(100 - 100 * q)); if (q * 100 > raw + 14) { s.holdP.off = true; s.lose('선을 넘어서 다 마셨다!'); } }, up(q) { if (q * 100 >= raw - 13) { s.holdP.off = true; led.txt = String(100 - raw); led.lab = '남은 몫'; led.punch(.4); led.col = C.mint; Snd.coin(3); s.burst(228, 400, 'coin', 14); s.win(`100 − 원유 ${raw} = 정제마진 ${100 - raw}`, { wait: 300 }); } else { s.pop('조금 더!', 228, 220, '#fff'); } } });
  } },
/* ───────── 7. 공장과 연구실 ───────── */
{ id: 31, ch: 6, gest: 'swipe', cmd: '칩 배달해!', term: 'HBM(고대역폭 메모리)', beats: 11,
  line: '데이터가 다니는 길을 아주 넓힌 메모리. AI 서버에 많이 들어가서 반도체 뉴스에 자주 나와요.',
  make(s) {
    s.goal('화살표대로 상하좌우 휙휙!'); const V = { right: [1, 0], up: [0, -1], down: [0, 1], left: [-1, 0] }, AR = { right: '→', up: '↑', down: '↓', left: '←' }; const seq = pick([['right', 'up', 'right', 'right'], ['up', 'right', 'right', 'down'], ['right', 'right', 'up', 'right'], ['right', 'up', 'up', 'right']]); const g = 92; let x = 58, y = seq.includes('down') ? 370 : 410; const pt = [[x, y]]; seq.forEach(d => { x += V[d][0] * g; y += V[d][1] * g; pt.push([x, y]); });
    s.fn(c => { c.lineCap = 'square'; c.lineJoin = 'miter'; [[34, C.ink], [26, '#c7bdf0']].forEach(q => { c.lineWidth = q[0]; c.strokeStyle = q[1]; c.beginPath(); pt.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); }); for (let i = k; i < seq.length; i++) { const a = pt[i], b = pt[i + 1]; text(c, AR[seq[i]], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, i === k ? 34 : 22, i === k ? C.coral : C.ink, i === k ? { st: '#fff' } : {}); } }, 1);
    const e1 = pt[pt.length - 1]; const sv = s.img('i02', Math.min(345, e1[0] + 14), e1[1] - 6, 92, { z: 2 }); const ch = s.img('i01', pt[0][0], pt[0][1], 74, { z: 6 }); let k = 0; s.main('g_conf', 200, 505, 110);
    s.swipe({ at: { x: 200, y: 330 }, hdirs: [seq[0]], cb(d) { if (k >= seq.length) return; if (d !== seq[k]) { ch.punch(-.4); Snd.no(); s.shake(4); s.pop(AR[seq[k]] + ' 쪽!', ch.x, ch.y - 40, '#fff', 24); return; } k++; Snd.tap(k * 2); s.tw(ch, { x: pt[k][0], y: pt[k][1] }, 90); ch.punch(.35); s.burst(pt[k - 1][0], pt[k - 1][1], 'dust', 3, .5); if (k === seq.length) { s.in(90, () => { ch.hide = true; sv.punch(.5); Snd.snap(); s.burst(sv.x, sv.y, 'conf', 34, 1.2); }); s.win('메모리 장착! AI 서버로 데이터가 콸콸', { wait: 260 }); } } });
  } },
{ id: 32, ch: 6, gest: 'drag', cmd: '비싼 메뉴 섞어!', term: '판매 믹스', beats: 11,
  line: '어떤 모델을 얼마나 섞어 팔았는지. 대수가 같아도 비싼 차가 늘면 매출이 커져요.',
  make(s) {
    s.goal('하이브리드를 일반차 한 대와 교체!'); const a = s.led(100, 120, 160, '4대', { lab: '출고' }), b = s.led(288, 120, 200, '1.2억', { lab: '판매액' }); s.fn(c => { pbox(c, -10, 292, 420, 26, '#58639f', {}); c.fillStyle = C.ink; for (let i = 0; i < 12; i++) c.fillRect(((i * 40 + s.t / 12) % 460) - 30, 300, 18, 9); }, 1); const cars = [0, 1, 2, 3].map(i => s.card(54 + i * 98, 236, 90, 92, '3천만', { fs: 17, ic: 'carEv', iw: 76, iy: -14, ty: 28, z: 2 })); const hy = s.card(270, 420, 124, 96, '6천만', { sub: '', fs: 22, ic: 'carEco', iw: 98, iy: -16, ty: 28, fill: '#c9f2dd', z: 6 }); s.main('look');
    s.drag([hy], { to: cars, done(e, z) { z.fly = { vx: rnd(-200, 200), vy: -700, vr: 9 }; Snd.pop(); s.tw(e, { s: .78 }, 120); s.num(b, 1.2, 1.5, 420, v => v.toFixed(1) + '억'); b.col = C.mint; a.punch(.15); s.win('똑같이 4대인데 판매액은 1.2억 → 1.5억!', { wait: 500 }); } });
  } },
{ id: 33, ch: 6, gest: 'rotate', cmd: '레일 돌려!', term: 'ESS · 생산라인 전환', beats: 11,
  line: '전기를 저장하는 큰 배터리가 ESS. 전기차가 덜 팔리면 배터리 공장은 만들던 라인을 ESS로 돌리기도 해요.',
  make(s) {
    s.goal('전기차 → 에너지저장장치로 돌려!'); const L = s.img('carEv', 80, 185, 116, { z: 2 }), R = s.img('i05', 318, 178, 108, { z: 2 }); s.txt('전기차', 80, 235, 18, { col: '#fff', st: C.ink }); s.txt('전기 창고', 318, 240, 18, { col: '#fff', st: C.ink }); let p = 0, bt = [], acc = 0, got = 0; s.fn(c => { c.translate(200, 372); const a = lerp(-.95, .95, p); c.fillStyle = C.ink; c.beginPath(); c.arc(0, 0, 66, 0, 7); c.fill(); c.fillStyle = '#58639f'; c.beginPath(); c.arc(0, 0, 60, 0, 7); c.fill(); c.rotate(a); c.fillStyle = C.ink; c.fillRect(-19, -112, 38, 116); c.fillStyle = C.yel; c.fillRect(-14, -107, 28, 106); c.fillStyle = C.ink; c.beginPath(); c.moveTo(-26, -104); c.lineTo(26, -104); c.lineTo(0, -138); c.fill(); c.fillStyle = C.coral; c.beginPath(); c.arc(0, 0, 18, 0, 7); c.fill(); }, 3);
    s.tick = dt => { acc += dt; if (acc > .28) { acc = 0; const right = p > .5; const e = s.card(200, 372, 28, 40, '', { fill: C.mint, z: 5, box: { b: 3, n: 3, sh: 2 } }); const t = right ? R : L; s.tw(e, { x: t.x, y: t.y }, 380, 'io', () => { s.del(e); t.punch(.15); if (right && s.state !== 'play') s.burst(t.x, t.y, 'star', 2, .5); }); } }; s.main('rush', 62, 508, 112);
    s.rotate(200, 372, { need: 8, r: 98, on(t) { p = t / 8; }, done() { p = 1; Snd.snap(); s.shake(9); s.pop('철컥!', 200, 300, '#fff', 36); R.punch(.5); s.win('배터리가 ESS 쪽으로 콸콸!', { wait: 700 }); } });
  } },
{ id: 34, ch: 6, gest: 'on', cmd: '주문표 꽂아!', term: '수주잔고',
  line: '주문은 받았지만 아직 다 만들어 넘기지 않은 일감. 미래 매출의 재료지, 오늘 들어온 돈은 아니에요.',
  make(s) {
    s.goal('쿵 쿵 쿵 쿵! 벽에 착착'); const a = s.led(105, 200, 184, '0척', { lab: '남은 일감' }), b = s.led(298, 200, 180, '0', { lab: '받은 돈' }); s.card(200, 320, 350, 150, '', { fill: '#d9b98c', z: 1 }); s.img('i06', 322, 488, 120, { z: 2 }); s.main('g_hop', 80, 498, 130); let n = 0;
    s.go = () => s.rhythm([[0, 1, 2, 2.5], [0, .5, 1, 2], [0, 1.5, 2, 3]], { each(i) { n++; const e = s.card(200, 560, 74, 92, '배\n1척', { fs: 20, z: 5, r: rnd(-.12, .12), head: C.coral }); s.tw(e, { x: 70 + i * 87, y: 322 }, 100, 'out', () => { Snd.stamp(); e.punch(.35); s.burst(e.x, 285, 'dust', 4, .5); }); a.txt = n + '척'; a.punch(.3); }, end(g, N, gr) { if (g < 2) return s.lose('주문표가 바닥에 떨어졌다', { grade: gr }); b.txt = '아직!'; b.col = C.coral; b.punch(-.3); s.win(`일감은 ${g}척! 돈은 만들면서 나눠 받는다`, { grade: gr, wait: 300 }); } });
  } },
{ id: 35, ch: 6, gest: 'hold', cmd: '봉인 하나 뜯어!', term: '기술이전 · 업프런트 · 마일스톤', beats: 11,
  line: '신약 기술을 팔면 계약금(업프런트)을 먼저 받고, 임상·허가를 통과할 때마다 단계별 돈(마일스톤)을 받아요.',
  make(s) {
    s.goal('지금 받을 수 있는 돈만 꾹!'); const led = s.led(200, 120, 270, '0억', { lab: '받은 돈' }); s.img('i07', 0, 0, 1, { hide: true }); const N = [['계약금', '100억'], ['시험 1', '300억'], ['시험 2', '500억'], ['진짜 판매', '1,000억']]; const es = N.map((q, i) => s.card(108 + (i % 2) * 184, 218 + Math.floor(i / 2) * 112, 160, 94, q[0], { sub: i ? '잠김' : '열림!', subfs: 18, mark: !i, fs: 23, ty: 6, v: i, head: i ? C.gray : C.coral, z: 3 })); const wax = s.fn(c => { const e = es[0]; c.translate(e.x + 56, e.y - 26); const r = 17 * (1 - m); c.fillStyle = C.ink; c.beginPath(); c.arc(0, 0, r + 3, 0, 7); c.fill(); c.fillStyle = C.coral; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); }, 5); let m = 0; s.main('look');
    s.hold({ ents: es, sec: 1.15, fall: 2, start(e) { if (e.v) { e.punch(-.4); Snd.no(); s.pop('잠김!', e.x, e.y - 40, '#fff', 26); return false; } }, on(p) { m = p; es[0].r = Math.sin(s.t / 30) * .04 * p; }, full(e) { e.r = 0; Snd.rip(); Snd.coin(4); wax.hide = true; e.fill = '#ffe08a'; e.punch(.5); s.burst(e.x, e.y, 'coin', 30, 1.1); s.num(led, 0, 100, 350, v => nf(v) + '억'); s.win('계약금 100억! 나머지는 통과할 때마다', { wait: 420 }); } });
  } },
/* ───────── 8. 야근 끝 ───────── */
{ id: 36, ch: 7, gest: 'mash', cmd: '상자 뜯어!', term: 'NAV · 괴리율', beats: 8,
  line: 'ETF 안에 든 것의 진짜 값이 NAV(순자산가치). 시장 가격이 그보다 얼마나 벌어졌는지가 괴리율이에요.',
  make(s) {
    s.goal('마구 두드려 열어!'); const a = s.led(105, 120, 184, '11,000', { lab: '시장가격' }), b = s.led(298, 120, 184, '?', { lab: '속 물건값' }); const inn = s.img('o14', 200, 300, 60, { z: 2, a: 0 }); const bx = s.card(200, 310, 200, 170, '세트\n11,000원', { fill: '#dfae74', fs: 30, ty: 14, z: 4 }); s.fn(c => { if (bx.hide) return; c.translate(bx.x, bx.y); c.fillStyle = '#f7e2b5'; c.fillRect(-94, -76, 188 * (1 - n / 9), 24); c.strokeStyle = C.ink; c.lineWidth = 3; for (let i = 0; i < n; i++) { const q = (i * 53) % 150 - 75; c.beginPath(); c.moveTo(q, -80); c.lineTo(q + 9, -64); c.lineTo(q - 5, -50 + i * 5); c.stroke(); } }, 5); s.main('look'); let n = 0;
    s.mash((c, e, x, y) => { if (n >= 9) return; n++; bx.punch(.4); bx.r = rnd(-.09, .09); s.burst(x, y, 'shred', 5, .7); if (n === 9) { bx.hide = true; Snd.rip(); Snd.pop(); s.shake(14); s.stop(90); s.burst(200, 300, 'conf', 40, 1.3); inn.a = 1; s.tw(inn, { w: 170, h: 152 }, 260, 'back'); s.in(300, () => { b.txt = '10,000'; b.punch(.4); Snd.ding(); s.pop('1,000 더 냈다!', 200, 210, C.yel, 34); }); s.win('10,000원어치를 11,000원에! 괴리율 +10%', { wait: 750 }); } }, { at: bx });
  } },
{ id: 37, ch: 7, gest: 'swipe', cmd: '하루씩 넘겨!', term: '일간 레버리지', beats: 10,
  line: '2배 상품은 하루 움직임의 2배를 따라가요. 올랐다 내려 제자리면, 2배 상품은 본전에 못 돌아올 수 있어요.',
  make(s) {
    s.goal('달력을 위로 두 번 휙!'); const X = v => 80 + (v - 90) * 7.2; const D = [[100, 100, '시작'], [110, 120, '첫째 날 +10%'], [100, 98.18, '둘째 날 −9.1%']]; let k = 0; const cal = [2, 1, 0].map(i => s.card(200, 188, 200, 96, D[i][2], { fs: 24, head: C.coral, z: 5 - i, ty: 8 })); s.fn(c => { [330, 430].forEach((y, i) => { pbox(c, 24, y + 14, 352, 16, i ? '#7f8ce0' : '#fff', { sh: 3 }); }); c.fillStyle = C.yel; c.fillRect(X(100) - 3, 280, 6, 180); text(c, '출발선', X(100), 270, 16, C.yel, { st: C.ink }); }, 1); const A = s.bird('run', X(100), 312, 82, { z: 4 }), B = s.bird('run', X(100), 412, 82, { z: 4, ph: .5 }); const ta = s.txt('걷는 나 100', 60, 372, 19, { col: '#fff', st: C.ink, al: 'left' }), tb = s.txt('두 배로 뛰는 나 100', 60, 472, 19, { col: '#fff', st: C.ink, al: 'left' }); ta.x = tb.x = 34;
    s.swipe({ dirs: ['up', 'left'], hdirs: ['up'], at: { x: 200, y: 220 }, cb() { if (k >= 2 || s.busy) return; const e = cal[2 - k]; k++; Snd.rip(); e.fly = { vx: -80, vy: -700, vr: -6 }; s.shake(5); const d = D[k]; s.tw(A, { x: X(d[0]) }, 300, 'out'); s.tw(B, { x: X(d[1]) }, 300, 'out'); ta.txt = '걷는 나 ' + d[0]; tb.txt = '두 배로 뛰는 나 ' + d[1]; ta.punch(.2); tb.punch(.3); if (k === 1) { Snd.speed(); s.burst(B.x, 420, 'dust', 6); } if (k === 2) { s.in(300, () => { A.anim = 'happy'; B.anim = 'shock'; B.punch(-.4); Snd.boing(); s.pop('어?', B.x, 380, '#fff', 34); }); s.win('지수는 100 제자리, 2배 상품은 98.18!', { wait: 850 }); } } });
  } },
{ id: 38, ch: 7, gest: 'drag', cmd: '날짜 칸에 꽂아!', term: '현물 · 선물', beats: 11,
  line: '지금 바로 사고파는 게 현물, 미래 날짜의 거래를 지금 가격으로 약속하는 게 선물이에요.',
  make(s) {
    const f = true; const shop = s.led(200, 120, 290, '10,000원', { lab: '가게 가격' }); const Z = [['오늘', 0], ['다음 달', 1]].map((q, i) => s.card(108 + i * 184, 262, 150, 160, q[0], { fs: 26, sub: '', head: q[1] ? C.mint : C.coral, v: q[1], ty: -34, z: 2 })); const t = s.img('tag', 285, 445, 84, { txt: '찜!\n10,000', fs: 17, ty: 18, tw: 64, z: 6 }); Z.forEach(z => { z.ax = z.x; z.ay = 295; }); s.main('look');
    s.drag([t], { to: [Z[1]], done(e, z, ok) { if (!ok) return s.lose(f ? '오늘 바로 받는 건 현물. 미래 약속은 선물 칸' : '바로 받는 건 현물, 오늘 칸이에요', { wait: 200 }); if (!f) { s.burst(z.x, z.y, 'coin', 14); return s.win('지금 값에 지금 받기. 이게 현물!', { wait: 300 }); } [12500, 8800, 13200].forEach((v, i) => s.in(130 + i * 190, () => { shop.txt = nf(v) + '원'; shop.col = i % 2 ? C.sky : C.coral; shop.punch(.5); s.shake(6); Snd.tick(i * 5); })); s.in(700, () => { e.punch(.4); Snd.ding(); }); s.win('가게 값이 흔들려도 약속한 값은 10,000원!', { wait: 850 }); } });
  } },
{ id: 39, ch: 7, gest: 'off', cmd: '다음 칸으로 갈아타!', term: '롤오버',
  line: '곧 끝나는 선물을 정리하고 다음 달 선물로 옮겨 타는 것. 두 달의 가격 차이만큼 이익이나 손해가 생겨요.',
  make(s) {
    s.goal('쿵 「휙」 쿵 「휙」 사이에 갈아타!'); const led = s.led(200, 200, 260, '1월물', { lab: '지금 칸' }); const T = ['1월', '2월', '3월', '4월'].map((m, i) => s.card(62 + i * 92, 372, 84, 74, m, { fs: 25, fill: ['#ffd9de', '#ffe9a8', '#c9f2dd', '#cfe0ff'][i], z: 2 })); const b = s.hero = s.bird('g_hop', 62, 300, 104, { z: 6 }); let n = 0; s.fn(c => { c.fillStyle = C.ink; c.fillRect(0, 418, 400, 6); c.fillRect(0, 432, 400, 6); for (let i = 0; i < 10; i++) c.fillRect(((i * 46 - s.t / 8) % 460 + 460) % 460 - 30, 414, 12, 28); }, 1); s.img('i14', 200, 505, 118, { z: 1 });
    s.go = () => s.rhythm([[.5, 1.5, 2.5], [.5, 1.5, 3.5], [.5, 2.5, 3.5]], { each(i) { n = i + 1; s.tw(b, { x: 62 + 92 * n }, 180, 'out'); s.tw(b, { y: 236 }, 90, 'out', () => s.tw(b, { y: 300 }, 100, 'in', () => { T[n].punch(-.35); s.burst(b.x, 335, 'dust', 4, .6); })); T[i].a = .35; led.txt = (n + 1) + '월물'; led.punch(.3); Snd.whoosh(); }, miss(i) { T[i].fill = C.coral; T[i].punch(-.3); }, end(g, N, gr) { g >= 2 ? s.win('만기 직전마다 다음 달로 폴짝! 이게 롤오버', { grade: gr }) : s.lose('만기까지 못 갈아탔다', { grade: gr }); } });
  } },
{ id: 40, ch: 7, gest: 'hold', cmd: '둘 다 밀어!', term: '듀레이션', beats: 10,
  line: '금리가 움직일 때 채권값이 얼마나 민감한지 보는 숫자. 만기가 긴 채권일수록 보통 더 크게 흔들려요.',
  make(s) {
    s.goal('금리를 꾹 눌러 끝까지 올려!'); const a = s.led(105, 120, 184, '0%', { lab: '짧은 스프링' }), b = s.led(298, 120, 184, '0%', { lab: '긴 스프링' }); let p = 0; const S1 = s.img('spr2', 108, 305, 100, { z: 2 }), S2 = s.img('spr20', 292, 290, 100, { z: 2 }); const h1 = S1.h, h2 = S2.h; const bar = s.card(200, 175, 330, 40, '꾹!', { fill: C.coral, col: '#fff', fs: 22, z: 5 }); s.txt('2년', 108, 402, 20, { col: '#fff', st: C.ink }); s.txt('20년', 292, 402, 20, { col: '#fff', st: C.ink }); s.main('g_stomp', 200, 498, 130);
    const set = q => { p = q; S1.sy = 1 - .09 * q; S1.y = 305 + h1 * .045 * q; S2.sy = 1 - .5 * q; S2.y = 290 + h2 * .25 * q; bar.y = 175 + 22 * q; bar.r = .17 * q; a.txt = '−' + (1.9 * q).toFixed(1) + '%'; b.txt = '−' + (14 * q).toFixed(1) + '%'; b.col = q > .3 ? C.coral : C.yel; };
    s.hold({ sec: 1.6, fall: 1.8, at: { x: 200, y: 250 }, on: set, up(q) { q > .15 && Snd.boing(); }, full() { set(1); Snd.bell(); Snd.thud(); s.shake(13); S2.punch(-.3); b.punch(.5); s.burst(292, 330, 'star', 18, 1.1); s.pop('띠용!', 292, 230, C.yel, 36); s.win('똑같이 +1%p인데 20년 채권이 훨씬 크게 빠졌다!', { wait: 480 }); } });
  } },
/* ───────── 9. 출퇴근길 ───────── */
{ id: 41, ch: 8, gest: 'hold', term: '상한가 · 하한가',
  make(s) {
    const led = s.led(200, 120, 280, '10,000원', { lab: '주식값' }); const sh = s.fn(c => { pbox(c, 118, 160, 164, 330, '#3d5b86', {}); for (let i = 0; i < 4; i++) { const y = 440 - i * 78; c.fillStyle = i === 3 ? C.yel : 'rgba(255,255,255,.35)'; c.fillRect(124, y + 34, 152, 4); text(c, i ? `+${i * 10}%` : '1층', 322, y + 6, 19, i === 3 ? C.yel : '#fff', { st: C.ink }); } }, 0);
    const e = s.img('lift-closed', 200, 435, 82, { z: 3 }); s.main('g_step', 62, 500, 116);
    s.hold({ sec: 2, gauge: false, at: { x: 200, y: 330 }, on(p) { e.y = 435 - 234 * p; const v = 10000 + 3000 * p; led.txt = nf(Math.round(v / 100) * 100) + '원'; led.col = p > .8 ? C.coral : C.yel; }, full() { Snd.bell(); e.n = 'lift-open'; e.punch(.3); led.punch(.3); s.burst(200, 205, 'star', 10); s.pop('여기가 천장!', 200, 330, C.yel, 32); s.win('', { wait: 700 }); } });
  } },
{ id: 42, ch: 8, gest: 'mash', term: '명목임금 · 실질임금',
  make(s) {
    s.led(105, 120, 184, '+3%', { lab: '월급' }); s.led(297, 120, 184, '+5%', { lab: '물가', col: C.coral }); let p = .12, n = 0; const pos = q => [70 + 250 * q, 455 - 215 * q];
    s.fn(c => { const sh = (s.t / 1000 * 26) % 36; c.save(); c.beginPath(); c.moveTo(20, 520); c.lineTo(20, 470); c.lineTo(340, 200); c.lineTo(392, 200); c.lineTo(392, 520); c.clip(); c.fillStyle = '#3d5b86'; c.fillRect(0, 180, W, 360); for (let i = -1; i < 14; i++) { const x = 20 + i * 36 - sh, y = 500 - (x - 20) * .86; c.fillStyle = '#c9d6ee'; c.fillRect(x, y, 36, 9); c.fillStyle = '#8fa3c9'; c.fillRect(x, y + 9, 36, 24); } c.restore(); c.strokeStyle = C.ink; c.lineWidth = 9; c.beginPath(); c.moveTo(14, 420); c.lineTo(330, 150); c.stroke(); text(c, '내려오는 중 ↙', 288, 470, 19, '#fff', { st: C.ink }); }, 0);
    const b = s.hero = s.bird('g_step', ...pos(p), 118, { z: 5 }); s.tick = dt => { if (s.state !== 'play') return; p = Math.max(0, p - dt * .05); const q = pos(p); b.x += (q[0] - b.x) * .3; b.y += (q[1] - b.y) * .3; };
    s.mash(() => { if (n < 0) return; n++; p += .115; const q = pos(p); s.burst(q[0], q[1] + 46, 'dust', 2, .4); if (p >= .95) { n = -1; s.pop('올라왔다!', 220, 330, C.yel, 34); s.win('', { wait: 500 }); } }, { at: { x: 200, y: 330 } });
  } },
{ id: 43, ch: 8, gest: 'swipe', term: '유동성',
  make(s) {
    const led = s.led(200, 120, 260, '꽉 막힘', { lab: '도로', col: C.coral }); s.fn(c => { c.fillStyle = '#4b5470'; c.fillRect(0, 180, W, 270); c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) [268, 358].forEach(y => c.fillRect(i * 76 + 8, y, 40, 5)); }, 0);
    const cars = [0, 1, 2].map(i => [0, 1].map(k => s.img(k ? 'carEco' : 'carEv', 150 - k * 108, 226 + i * 90, 98, { z: 2 }))); const cs = [0, 1, 2].map(i => s.card(268, 226 + i * 90, 74, 58, '공사 중', { fs: 16, fill: C.yel, head: C.coral, z: 4, v: true })); s.main('g_stun', 200, 508, 120); let n = 3;
    s.fling(cs, e => { const L = cars[cs.indexOf(e)]; n--; L.forEach((q, k) => s.in(140 + k * 160, () => s.tw(q, { x: 500 }, 620, 'in'))); led.txt = ['뻥 뚫림', '조금 풀림', '아직 막힘'][n]; led.punch(.25); if (!n) { led.col = C.mint; s.win('', { wait: 800 }); } });
  } },
{ id: 44, ch: 8, gest: 'hold', term: '서킷브레이커',
  make(s) {
    s.T *= 1.4;                                                          // 빨간불을 기다리는 시간만큼 더 준다
    s.fn(c => { c.fillStyle = '#4b5470'; c.fillRect(0, 235, W, 190); c.fillStyle = '#fff'; for (let i = 0; i < 5; i++) c.fillRect(105, 247 + i * 36, 150, 20); }, 0); const li = s.lt = s.img('light-green', 330, 190, 82, { z: 3 }); const b = s.main('g_step', 180, 480, 124); b.z = 5; const tip = s.txt('초록이다! 꾹', 200, 548, 22, { col: '#fff', st: C.ink }); let red = 0, was = false, over = 0; const car = s.img('carEco', -90, 330, 120, { z: 4, hide: true });
    s.tick = dt => { if (s.state !== 'play') return; if (red > 0) { red -= dt; if (red <= 0) { li.n = 'light-green'; li.punch(.4); tip.txt = '다시 초록! 꾹'; Snd.ding(3); } } };
    s.hold({ sec: 2.8, gauge: false, at: { x: 180, y: 440 }, on(p, _, dt) { if (!was && p > .3) { was = true; red = 2.1; li.n = 'light-red'; li.punch(.5); Snd.bell(); tip.txt = '빨간불! 손 떼'; tip.punch(.4); car.hide = false; s.in(700, () => s.tw(car, { x: 500 }, 1100, 'io')); } if (red > 0) { over += dt; s.holdP.p = Math.min(s.holdP.p, .36); if (over > .75) { s.holdP.off = true; s.lose(''); } } b.y = 480 - 290 * s.holdP.p; }, up() { if (red > 0) { s.pop('멈춤!', 180, 250, C.yel, 30); } }, full() { s.win('', { wait: 250 }); } });
  } },
{ id: 45, ch: 8, gest: 'rotate', term: '헤지(환헤지)',
  make(s) {
    let k = 0, done = false; const rain = [...Array(26)].map(() => [rnd(0, 400), rnd(0, 480), rnd(.8, 1.3)]); s.fn(c => { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; rain.forEach(q => { const y = (q[1] + s.t * .42 * q[2]) % 480 + 90; if (k > .2 && y > 270 && Math.abs(q[0] - 200) < 150 * k) return; c.beginPath(); c.moveTo(q[0], y); c.lineTo(q[0] - 4, y + 17); c.stroke(); }); }, 6);
    s.fn(c => { c.save(); c.translate(200, 300); c.fillStyle = C.ink; c.fillRect(-4, -10, 8, 130); const w = 24 + 126 * k, h = 100 - 26 * k; c.beginPath(); c.ellipse(0, 0, w, h, 0, Math.PI, 0); c.closePath(); c.fillStyle = C.coral; c.fill(); c.lineWidth = 6; c.strokeStyle = C.ink; c.stroke(); c.beginPath(); c.ellipse(0, 0, w * .4, h, 0, Math.PI, 0); c.fillStyle = C.yel; c.fill(); c.stroke(); c.restore(); }, 4); const b = s.main('sigh', 200, 470, 140);
    s.rotate(200, 330, { need: 9, r: 104, on(t) { k = clamp(t / 9, 0, 1); }, done() { k = 1; Snd.boing(); b.anim = 'umb'; s.pop('활짝!', 200, 180, C.yel, 34); s.win('', { wait: 450 }); } });
  } },
];

/* 처음 할 때 보이는 말은 전부 일상 말. 하고 난 뒤 카드에서만 금융 말이 나온다.
   [명령, 한 줄 도움, 방금 한 일, 금융에서는, 뉴스에서는(연습용 가상 문장)] */
const META = {
  1: ['작은 애 옆에 서!', '그럼 내가 커 보여', '나는 그대로인데, 작은 친구 옆에 섰더니 커 보였어요.', '작년 숫자가 작으면 올해 숫자가 훅 커 보여요. 비교 상대 때문에 생기는 착시예요.', '“수출 20% 급증, 기저효과 영향”'],
  2: ['사진 두 장 넘겨!', '왼쪽으로 휙휙', '지금의 나를 지난달 사진, 작년 사진과 비교했어요.', '지난달과 비교하면 전월비, 작년 같은 달과 비교하면 전년동월비예요. 방향이 다를 수 있어요.', '“물가, 전월비 내리고 전년동월비 올라”'],
  3: ['방방 뛰는 애 치워!', '뛰는 것만 톡 튕겨', '제일 심하게 들썩이는 달걀과 기름을 치웠더니 조용해졌어요.', '값이 자주 출렁이는 식료품과 에너지를 빼고 본 물가예요. 큰 흐름이 잘 보여요.', '“근원물가 2.1%로 안정”'],
  4: ['딱지 떠넘겨!', '사장님 → 메뉴판', '사장님이 맞은 +500 딱지를 메뉴판에 붙였더니, 손님이 500원을 더 내요.', '재료값이 오른 만큼 물건값을 올려 손님에게 넘기는 거예요.', '“원두값 급등, 커피값에 전가”'],
  5: ['동전 굴려!', '빙글빙글 돌리면 끝', '내 동전이 김밥집, 계산대, 알바생 월급으로 굴러갔어요.', '내가 쓴 돈은 가게 매출이 되고, 다시 누군가의 월급이 돼요. 사람들이 쓰는 돈이 민간소비예요.', '“민간소비 살아나며 경기 회복”'],
  6: ['비상금 꽉 채워!', '금고를 마구 톡톡', '급할 때 쓰려고 금고를 돈으로 꽉 채웠어요.', '나라도 비상금으로 외국 돈을 모아 둬요. 그게 외환보유액이고, 제일 많이 모으는 돈인 달러가 기축통화예요.', '“외환보유액 석 달 만에 증가”'],
  7: ['시소 위로 밀어!', '위로 휙휙휙', '환율을 밀어 올렸더니, 달러 받을 나는 올라가고 달러 낼 나는 내려갔어요.', '환율이 오르면 달러를 받는 쪽은 이득, 내는 쪽은 손해예요.', '“환율 급등에 수출기업 웃고 여행객 울상”'],
  8: ['말랑한 쪽 당겨!', '아래로 쭉', '말랑한 종이는 쭉 늘어났고, 딱딱한 종이는 꿈쩍도 안 했어요.', '금리가 바뀌면 이자가 같이 바뀌는 게 변동금리, 약속한 동안 그대로인 게 고정금리예요.', '“금리 인상에 변동금리 대출자 부담”'],
  9: ['친구들 나눠 줘!', '톡톡톡톡 네 번', '7개를 받아서 4개를 나눠 주고 3개가 남았어요.', '은행이 받은 이자에서 내준 이자를 뺀 게 순이자이익이에요. 굴린 돈에 견준 비율이 NIM이고요.', '“은행 NIM 하락, 이자이익 줄어”'],
  10: ['체를 흔들어!', '왼쪽 오른쪽 털털털', '흔들었더니 제때 낸 건 빠지고, 늦은 것만 체에 남았어요.', '빌려준 돈 가운데 갚을 날을 넘긴 돈의 비율이 연체율이에요.', '“카드 연체율 상승, 은행 긴장”'],
  11: ['김밥 계산해!', '듣고 똑같이 톡톡톡', '4,000원짜리 김밥을 한 줄씩 찍었더니 돈이 쌓였어요.', '한 개 값 × 판 개수가 매출이에요.', '“판매량 늘며 매출 사상 최대”'],
  12: ['재료 썰어!', '쓱 쓱 쓱', '김밥 판 돈에서 김, 밥, 속재료값을 잘라 냈어요.', '물건을 만드는 데 든 돈이 매출원가, 빼고 남은 돈이 매출총이익이에요.', '“재료값 내려 매출총이익률 개선”'],
  13: ['배고픈 애들 먹여!', '꾹 누르고 있어', '번 돈 8개로 월세와 광고비를 먹였더니 3개가 남았어요.', '월세, 광고비처럼 가게를 꾸리는 돈이 판관비. 그것까지 빼고 남은 게 영업이익이에요.', '“판관비 줄여 영업이익 급증”'],
  14: ['영수증 쫙 찢어!', '옆으로 쫙', '팔긴 팔았는데 지갑은 비었어요. 돈은 다음 달에 온대요.', '외상으로 팔고 아직 못 받은 돈이 매출채권이에요. 매출이 있어도 들어온 현금은 없을 수 있어요.', '“매출 늘었지만 영업현금흐름 마이너스”'],
  15: ['기계 들어 올려!', '꾹 누르면 올라가', '성적표는 80 그대로인데, 기계를 사느라 지갑은 40으로 줄었어요.', '번 현금에서 기계와 공장에 쓴 돈을 뺀 게 FCF, 정말 마음대로 쓸 수 있는 돈이에요.', '“대규모 투자로 FCF 감소”'],
  16: ['내 점수 붙여!', null, '같은 120점인데, 누구 옆에 두느냐에 따라 올랐다 떨어졌다 했어요.', '바로 전 분기와 비교하면 QoQ, 작년 같은 분기와 비교하면 YoY예요.', '“영업이익 YoY 20% 증가, QoQ 20% 감소”'],
  17: ['다음 장 넘겨!', '왼쪽으로 휙휙', '첫 장은 잘했다는 이야기, 다음 장은 앞으로 힘들다는 이야기였어요.', '지나간 성적이 실적, 회사가 말하는 앞날의 예상이 가이던스예요.', '“최대 실적에도 가이던스 하향에 주가 하락”'],
  18: ['케이크 나눠 담아!', '짝 소리에 맞춰 톡', '케이크 하나를 네 접시에 똑같이 나눴어요.', '회사가 번 돈을 주식 수로 나눈 한 주의 몫이 EPS예요. 접시가 늘면 한 조각은 작아져요.', '“이익 늘며 EPS 상승”'],
  19: ['화살표 자에 대!', '가격표를 끌어다 놔', '같은 가격표인데 어느 자로 재느냐에 따라 숫자가 달랐어요.', '주가가 한 해 버는 돈의 몇 배인지가 PER, 가진 재산의 몇 배인지가 PBR이에요.', '“PBR 1배 밑도는 저평가주 주목”'],
  20: ['도장 쾅쾅쾅!', '마구 톡톡톡', '2만 원짜리 10장에 전부 도장을 찍으니 20만 원이 됐어요.', '한 주 가격 × 전체 주식 수. 회사 전체의 가격표가 시가총액이에요.', '“시가총액 1위 바뀌었다”'],
  21: ['먼저 온 애 줘!', '선물을 그쪽으로 휙', '마감 전에 와 있던 친구만 선물을 받았어요.', '정해진 날 주주 명단에 있어야 배당을 받아요. 그날이 배당기준일이에요.', '“배당기준일 앞두고 매수세”'],
  22: ['종이 갈아 버려!', '손잡이를 빙글빙글', '10장 중 1장을 없앴더니, 내 1장의 몫이 커졌어요.', '회사가 자기 주식을 사는 게 자사주 매입, 없애는 게 소각이에요. 남은 주식의 몫이 커져요.', '“자사주 1조 원 소각 결정”'],
  23: ['초록불에 뒤집어!', '불 바뀌면 옆으로 휙', '초록불이 되자 빌린 돈 종이가 새 주식으로 바뀌었어요. 대신 내 몫은 조금 줄었죠.', '빌려준 돈을 주식으로 바꿀 수 있는 채권이 CB, 전환사채예요.', '“CB 전환에 기존 주주 지분 희석”'],
  24: ['헌 카드 바꿔!', '판을 빙글 돌려', '끝나는 카드를 새 카드로 바꿨는데, 새 카드는 이자가 더 비쌌어요.', '갚을 날이 된 빚을 새 빚으로 바꾸는 게 차환이에요.', '“고금리에 회사채 차환 비상”'],
  25: ['표 찍고 통과!', '쿵쿵쿵쿵 맞춰 톡', '몇 장이 지나갔는지와 얼마어치가 지나갔는지가 따로 올라갔어요.', '몇 주가 오갔는지가 거래량, 얼마어치인지가 거래대금이에요.', '“거래대금 하루 30조 원 돌파”'],
  26: ['카드 긁어!', '오른쪽으로 쫙', '손님은 10,000원을 냈는데 가게 통장엔 9,850원만 왔어요.', '카드로 받을 때 가게가 카드사에 떼어 주는 돈이 가맹점 수수료예요.', '“영세 가맹점 카드 수수료 인하”'],
  27: ['버스 고쳐 줘!', '렌치를 빙글빙글', '고칠 때마다 모아 둔 돈 100에서 수리비가 90까지 나갔어요.', '보험사가 받은 보험료 중에 보험금으로 나간 비율이 손해율이에요.', '“폭우에 자동차보험 손해율 급등”'],
  28: ['문 열릴 때 쏙!', '짝 소리에 맞춰 톡', '손님을 한 명 들여보낼 때마다 동전이 하나씩 생겼어요.', '주식 주문을 대신 넣어 주고 증권사가 받는 돈이 위탁매매 수수료예요.', '“거래 늘자 증권사 수수료 수익 껑충”'],
  29: ['깜깜한 방 톡톡!', '빈방에 사람 들이기', '비어 있던 방 4개를 전부 채웠어요.', '빌려줄 수 있는 공간 중 비어 있는 비율이 공실률이에요. 높으면 건물주 수입이 줄어요.', '“강남 오피스 공실률 하락”'],
  30: ['선까지만 마셔!', '꾹 누르다 초록에서 떼', '컵 100에서 선까지 덜어 냈더니 내 몫이 조금 남았어요.', '석유제품 값에서 원유값 등을 뺀, 정유사가 남기는 몫이 정제마진이에요.', '“정제마진 회복에 정유주 강세”'],
  31: ['화살표대로 밀어!', '상하좌우 휙휙', '칩을 길 따라 서버까지 배달했더니 데이터가 콸콸 흘렀어요.', '데이터가 다니는 길을 아주 넓힌 메모리가 HBM이에요. AI 서버에 들어가요.', '“AI 열풍에 HBM 주문 폭주”'],
  32: ['비싼 차로 바꿔!', '아무 차 위에 툭', '차는 똑같이 4대인데 판 돈은 늘었어요.', '무엇을 얼마나 섞어 파는지가 판매 믹스예요. 비싼 게 많아지면 매출이 커져요.', '“고급차 늘며 판매 믹스 개선”'],
  33: ['길 바꿔 줘!', '화살표를 빙글 돌려', '전기차로 가던 배터리를 전기 저장 창고로 보냈어요.', '전기를 저장하는 큰 배터리가 ESS예요. 공장이 만드는 물건을 바꾸는 게 생산라인 전환이고요.', '“배터리 업계, ESS로 라인 전환”'],
  34: ['주문표 붙여!', '쿵 쿵 쿵짝 맞춰 톡', '주문은 벽 가득 쌓였는데 돈은 아직 안 왔어요.', '주문은 받았지만 아직 다 만들지 않은 일감이 수주잔고예요.', '“조선사 수주잔고 3년 치”'],
  35: ['열린 봉투 뜯어!', '꾹 누르고 있어', '열린 봉투에서 100억이 나왔고, 나머지는 시험을 통과해야 열려요.', '기술을 팔고(기술이전) 먼저 받는 돈이 업프런트, 단계를 넘을 때마다 받는 돈이 마일스톤이에요.', '“신약 기술이전, 업프런트 100억 원”'],
  36: ['상자 까 봐!', '마구 톡톡톡', '11,000원 주고 산 상자에 10,000원어치가 들어 있었어요.', '묶음 상품 속 진짜 값이 NAV, 파는 가격이 거기서 벌어진 정도가 괴리율이에요.', '“ETF 괴리율 10%, 투자 주의”'],
  37: ['달력 두 번 넘겨!', '위로 휙휙', '올랐다 내려오니 나는 제자리, 두 배로 뛴 쪽은 조금 뒤로 밀렸어요.', '하루 움직임의 두 배를 따라가는 게 일간 레버리지예요. 오르내리기만 해도 손해가 쌓일 수 있어요.', '“횡보장에 레버리지 ETF 손실”'],
  38: ['다음 달 거 찜해!', '다음 달 칸에 툭', '오늘 가격으로 찜해 뒀더니, 가게 값이 흔들려도 내 값은 그대로였어요.', '지금 바로 사는 게 현물, 미래에 살 값을 미리 약속하는 게 선물이에요.', '“외국인, 선물 대량 매수”'],
  39: ['다음 칸 폴짝!', '짝 소리에 맞춰 톡', '칸이 사라지기 전에 다음 달 칸으로 옮겨 탔어요.', '곧 끝나는 선물을 다음 달 선물로 갈아타는 게 롤오버예요.', '“만기 앞두고 롤오버 물량”'],
  40: ['위에서 꾹 눌러!', '끝까지 꾹', '똑같이 눌렀는데 긴 스프링이 훨씬 많이 찌그러졌어요.', '금리가 오를 때 채권값이 얼마나 흔들리는지가 듀레이션이에요. 만기가 길수록 커요.', '“금리 급등에 듀레이션 긴 장기채 급락”'],
  41: ['엘리베이터 올려!', '꾹 누르면 올라가', '버튼을 꾹 눌렀더니, 꼭대기 층까지만 가고 멈췄어요.', '주식값도 하루에 움직일 수 있는 끝 층이 있어요. 어제 끝난 값에서 위로 30%가 상한가, 아래로 30%가 하한가예요.', '“신제품 소식에 이틀 연속 상한가”'],
  42: ['거꾸로 올라가!', '화면을 톡톡톡 두드려', '내려오는 에스컬레이터라, 가만있으면 저절로 내려갔어요.', '물가가 오르면 월급이 그대로여도 살 수 있는 게 줄어요. 통장에 찍힌 게 명목임금, 물가를 빼고 본 게 실질임금이에요.', '“월급 올랐지만 실질임금은 감소”'],
  43: ['막힌 길 뚫어!', '공사 표지판을 휙휙 치워', '길을 막던 표지판을 치웠더니 차가 쭉쭉 빠졌어요.', '사고팔려는 사람이 많아 막힘없이 거래되는 정도가 유동성이에요. 꽉 막힌 주식은 팔고 싶을 때 못 팔 수 있어요.', '“거래 뜸한 종목, 유동성 부족 주의”'],
  44: ['초록불에만 건너!', '초록에 꾹, 빨강에 떼', '빨간불이 켜지자 모두 멈췄다가, 초록불에 다시 건넜어요.', '주가지수가 갑자기 크게 떨어지면 거래를 잠깐 멈춰 숨을 고르게 해요. 그 빨간불이 서킷브레이커예요.', '“코스닥 급락에 서킷브레이커 발동”'],
  45: ['우산 활짝 펴!', '빙글빙글 돌려', '비가 쏟아지기 전에 우산을 폈더니 안 젖었어요.', '환율이나 가격이 나쁘게 움직일 때를 대비해 손해를 줄여 두는 게 헤지예요. 우산값처럼 비용이 들기도 해요.', '“환율 출렁이자 수출기업 환헤지 늘려”'],
};
GAMES.forEach(g => { const m = META[g.id]; [g.cmd, g.goal, g.did, g.line, g.news] = m; });
const BY = Object.fromEntries(GAMES.map(g => [g.id, g]));

/* 챕터 끝 뉴스 한 줄 (연습용 가상 제목) */
const QUIZ = [
  ['11월 소비자물가 3.2% 상승… 근원물가는 2.1%', '근원물가', '전체보다 근원물가가 낮다면 물가를 끌어올린 건?', ['식료품이나 기름값', '옷값과 미용실'], 3],
  ['환율 1,400원 돌파… 수출기업 웃고 직구족 울고', '환율', '왜 직구족은 울까?', ['같은 달러값에 원화를 더 내서', '달러를 더 많이 받아서'], 7],
  ['A식품 매출 최대인데 현금흐름은 마이너스', '현금흐름', '어떤 일이 있었을까?', ['외상으로 많이 팔아 돈을 아직 못 받았다', '김밥이 하나도 안 팔렸다'], 14],
  ['B전자 최대 실적에도 주가 급락… 가이던스 하향', '가이던스', '주가가 내린 까닭은?', ['다음 전망이 나빠서', '이번 실적이 나빠서'], 17],
  ['C사, 자사주 1,000억 원 소각 결정', '소각', '남은 주식 한 주의 몫은?', ['커진다', '작아진다'], 22],
  ['서울 오피스 공실률 2년 만에 최고', '공실률', '건물주에게는?', ['월세 받을 곳이 줄어 나쁜 소식', '빈방이 줄어 좋은 소식'], 29],
  ['D조선 수주잔고 3년 치 확보', '수주잔고', '바르게 읽은 것은?', ['앞으로 만들 일감이 쌓였다', '3년 치 돈이 이미 들어왔다'], 34],
  ['금리 급등에 20년 국채 ETF 급락', '20년', '2년 채권보다 더 많이 빠진 까닭은?', ['만기가 길어 금리에 더 민감해서', '이자를 안 줘서'], 40],
  ['코스닥 급락… 서킷브레이커 발동', '서킷브레이커', '무슨 일이 생겼을까?', ['거래를 잠깐 멈췄다', '거래 시간을 늘렸다'], 44],
];
/* 기획 문서에 적힌 참고 링크 */
const LINKS = [
  ['https://www.yna.co.kr/view/AKR20261221149700002', 'https://www.yna.co.kr/amp/view/AKR20261202044600002', 'https://ecos.bok.or.kr/mobile/'],
  ['https://data.imf.org/en/news/imf%20data%20brief%20december%2021', 'https://news.einfomax.co.kr/news/articleView.html?idxno=4435611', 'https://news.einfomax.co.kr/news/articleView.html?idxno=4437518', 'https://www.yna.co.kr/view/AKR20261022191400002'],
  ['https://www.sec.gov/Archives/edgar/data/723125/000072312526000018/a2026q4ex991-pressrelease.htm'],
  ['https://news.einfomax.co.kr/news/articleViewAmp.html?idxno=4450264', 'https://www.yna.co.kr/amp/view/AKR20261001007400091', 'https://www.yna.co.kr/view/AKR20261031025200008'],
  ['https://www.yna.co.kr/view/AKR20261207151200003', 'https://kind.krx.co.kr/external/2026/08/14/002427/20260814008431/11012.htm', 'https://www.yna.co.kr/view/AKR20260710046700008'],
  ['https://www.yna.co.kr/view/AKR20260112129600002', 'https://www.yna.co.kr/view/AKR20260922078600002', 'https://cbiz.chosun.com/svc/bulletin/bulletin_art.html?contid=2026050400294', 'https://www.yna.co.kr/amp/view/AKR20261021045300003', 'https://file.hanaw.com/download/research/FileServer/WEB/industry/industry/2026/12/19/Energy_Petchem_Weekly_20261221.pdf#page=3'],
  ['https://news.einfomax.co.kr/news/articleViewAmp.html?idxno=4450264', 'https://www.hyundaimotorgroup.com/ko/news/hyundai-motor-company-2026-q3-earnings', 'https://comm.inews24.com/v/2039235', 'https://hedgenaru.com/stocks/009540', 'https://news.einfomax.co.kr/news/articleView.html?idxno=4431899'],
  ['https://www.yna.co.kr/view/AKR20261006080300008', 'https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-alerts/sec', 'https://www.cmegroup.com/education/courses/introduction-to-futures/understanding-futures-expiration-contract-roll.html', 'https://www.investor.gov/sites/default/files/ib_interestraterisk.pdf'],
];
/* 뉴스 리듬: 좋은 소식이면 정박(쿵), 나쁜 소식이면 엇박(짝) — [제목, 누구에게, 좋음 1 / 나쁨 0, 관련 판, 까닭] */
const SONG = [
  ['환율 급등', '수출 회사', 1, 7, '받은 달러를 더 많은 원화로 바꿔요'], ['환율 급등', '해외 직구하는 나', 0, 7, '같은 달러값이 원화로 비싸져요'],
  ['기준금리 인상', '변동금리 대출자', 0, 8, '이자 고지서가 길어져요'], ['연체율 상승', '은행', 0, 10, '못 받는 돈이 늘어요'],
  ['원두값 급등', '가격 못 올린 카페', 0, 4, '오른 값을 이익으로 떠안아요'], ['가이던스 상향', '주주', 1, 17, '다음 전망이 좋아졌어요'],
  ['가이던스 하향', '주주', 0, 17, '다음 전망이 나빠졌어요'], ['자사주 소각', '남은 주주', 1, 22, '한 주의 몫이 커져요'],
  ['전환사채 주식 전환', '기존 주주', 0, 23, '지분율이 내려가요'], ['배당 확대', '주주', 1, 21, '받는 현금이 늘어요'],
  ['더 비싼 이자로 차환', '빚낸 회사', 0, 24, '이자 부담이 커져요'], ['거래대금 급증', '증권사', 1, 28, '수수료가 늘어요'],
  ['손해율 급등', '보험사', 0, 27, '보험금으로 많이 나가요'], ['공실률 하락', '건물주', 1, 29, '월세 받을 곳이 늘어요'],
  ['정제마진 확대', '정유사', 1, 30, '남기는 몫이 커져요'], ['수주잔고 최대', '조선사', 1, 34, '앞으로 만들 일감이 쌓였어요'],
  ['고급차 비중 확대', '자동차 회사', 1, 32, '대수가 같아도 매출이 커져요'], ['금리 급등', '20년 채권 가진 나', 0, 40, '만기가 길수록 값이 크게 빠져요'],
];
