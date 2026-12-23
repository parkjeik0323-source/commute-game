/* 소리: 전부 코드로 합성. 배경음악은 박자 격자(beat) 위에서 돌고, 효과음은 항상 지금 화음 안의 음을 쓴다. */
const now = () => performance.now() / 1000;

const Snd = (() => {
  let vb = 1, vf = 1; let ac = null, master, bgm, fx, muted = false, timer = 0;
  let t0 = 0, bpm = 112, step = 0, level = 0, root = 57, seed = 1, riser = null;
  const PMAJ = [0, 2, 4, 7, 9], PMIN = [0, 3, 5, 7, 10];
  const mf = m => 440 * 2 ** ((m - 69) / 12);
  const at = t => ac.currentTime + Math.max(0, t - now());            // 게임 시계 → 오디오 시계

  function init() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      ac = new C({ latencyHint: 'interactive' });
      const cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5;
      master = ac.createGain(); master.gain.value = muted ? 0 : .85;
      bgm = ac.createGain(); bgm.gain.value = .5 * vb; fx = ac.createGain(); fx.gain.value = .9 * vf;
      bgm.connect(master); fx.connect(master); master.connect(cp); cp.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume();
    if (!timer) { t0 = now() + .1; step = 0; timer = setInterval(sched, 40); }
  }
  function osc(t, f, d, type, v, o = {}) {
    if (!ac) return;
    const s = ac.createOscillator(), g = ac.createGain(); s.type = type; s.frequency.setValueAtTime(f, t);
    if (o.to) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + (o.td || d));
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    s.connect(g); g.connect(o.out || fx); s.start(t); s.stop(t + d + .03);
  }
  let nb = null;
  function noise(t, d, v, f, o = {}) {
    if (!ac) return;
    if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = nb; b.type = o.type || 'highpass'; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + d); b.Q.value = o.q || .8;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .003)); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    s.connect(b); b.connect(g); g.connect(o.out || fx); s.start(t, Math.random() * .5); s.stop(t + d + .02);
  }
  /* ── 노래 9곡: 장르마다 화음, 가락, 드럼, 베이스, 악기가 다르다 ──
     가락 한 줄 = 한 마디(8분음표 8칸). 숫자 = 음계의 몇 번째 음, - 는 이어지는 음, . 은 쉼 */
  const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], HAR = [0, 2, 3, 5, 7, 8, 11];
  const SONGS = [
    { n: '통통 팝', sc: MAJ, sw: 0, ld: 'whistle', cp: 'pluck', ch: '15641545', k: 'x.....x.x.....x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.xx', p: '......c.......c.', b: '1..1..5.1..1.5.8', c: '..x...x...x...x.', m: ['3.53.5.8', '7.5.2...', '1.31.3.6', '5.4.6...', '8.8.7.5.', '5-.2.5.7', '6.6.4.6.', '7.9.5...'] },
    { n: '보사노바', sc: MAJ, sw: .06, ld: 'flute', cp: 'nylon', ch: '16251645', k: 'x..x....x..x....', s: '', h: 'x.xxx.xxx.xxx.xx', p: 'r..r..r...r..r..', b: '1..5....5..1....', c: 'x..x..x...x..x..', m: ['5--3.5-3', '6--5.3-.', '4--6.4-2', '5---..2.', '3.5.8-7.', '6-5-3-..', '4.6.9-8.', '7-5-2-..'] },
    { n: '시장 뽕짝', sc: HAR, sw: 0, ld: 'accord', cp: 'accord', ch: '14516751', k: 'x.......x.......', s: '....x.......x.x.', h: '..x...x...x...x.', p: 'w.......w.......', b: '1.......5.......', c: '....x.......x...', m: ['1.3.5-5.', '4-6-5-4-', '5.4.2-5.', '1---.5.5', '6.6.5-4.', '5.7.9-8-', '7.5.4.2.', '1---1...'] },
    { n: '펑크', sc: MIN, sw: .1, ld: 'clav', cp: 'ep', ch: '14146711', k: 'x..x..x...x..x..', s: '....x..g.g..x..g', h: 'x.xxx.xxx.xxx.xo', p: '', b: '1..1.8..7.8.5.7.', c: '...x..x....x..x.', m: ['1..1.3.4', '..6.4.3.', '1..1.5.7', '8.7.5...', '6.6.8.6.', '7.7.9.7.', '8.7.5.3.', '1.......'] },
    { n: '살금살금 첩보', sc: HAR, sw: .08, ld: 'vibes', cp: 'pizz', ch: '11456451', k: 'x.......x..x....', s: '............x...', h: '..x...x...x...xx', p: 'f...f...f...f...', b: '1...3...5...3...', c: 'x..x..x.....x...', m: ['1.2.3.5.', '..3.2.1.', '4.6.8.6.', '7-5-2-..', '8.6.3.6.', '8.6.4.6.', '9.7.5.7.', '8.5.1...'] },
    { n: '스카', sc: MAJ, sw: .05, ld: 'brass', cp: 'organ', ch: '14542515', k: 'x.......x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', p: '..............t.', b: '1...3...5...3...', c: '..x...x...x...x.', m: ['5.5.3.1.', '6.6.4.1.', '7.7.5.2.', '6.5.4...', '4.6.9.6.', '5.7.9.7.', '8.5.3.5.', '2.5.7...'] },
    { n: '로봇 테크노', sc: MIN, sw: 0, ld: 'acid', cp: 'square', ch: '11671145', k: 'x...x...x...x...', s: '....c.......c...', h: '..o...o...o...o.', p: '...t......t..t..', b: '1.11.118.11.1181', c: 'x..x..x..x..x.x.', m: ['1.8.5.8.', '3.8.5.8.', '6.8.3.8.', '7.9.4.9.', '1358.531', '1358.531', '4689.864', '5792.975'] },
    { n: '막차 디스코', sc: MIN, sw: 0, ld: 'saw', cp: 'ep', ch: '17654715', k: 'x...x...x...x...', s: '....x.......x...', h: 'x.o.x.o.x.o.x.oo', p: '......c......c..', b: '1.8.1.8.1.8.1.8.', c: '...x..x...x..x..', m: ['8..7.5.7', '9..7.5.4', '8..6.3.6', '7..5.2.5', '6.8.6.4.', '7.9.7.5.', '8-7-5-3-', '5.7.9...'] },
    { n: '느긋한 첫 화면', sc: MAJ, sw: .18, ld: 'ep', cp: 'nylon', ch: '13451645', k: 'x......xx.......', s: '....r.......r...', h: 'x.x.x.x.x.x.x.x.', p: '', b: '1.....5.1.....5.', c: 'x.....x...x.....', m: ['5-3---2-', '....3.5-', '6-5---3-', '........', '8-7-5---', '..3-5-..', '6-5-4-2-', '1-------'] },
    { n: '골목 레게', sc: MAJ, sw: .1, ld: 'whistle', cp: 'organ', ch: '14151451', k: '........x.......', s: '........x.....r.', h: '..x...x...x...x.', p: '......t.......r.', b: '1..1..5...3.5...', c: '....x.......x.x.', m: ['5..3.5..', '6..4.6..', '8.7.5.3.', '5---....', '3..5.8..', '9..8.6..', '7.5.4.2.', '1---..5.'] },
  ];
  let wv = 0, song = SONGS[8], heat = 0, rush = false;
  const deg = d => song.sc[(((d - 1) % 7) + 7) % 7] + 12 * Math.floor((d - 1) / 7);
  // 악기: [파형, 배음 파형/배수, 배음 크기, 길이, 밝기, 떨림, 크기]
  const INS = { whistle: ['sine', 'sine', 2, .12, 1, 6000, 9, .2], flute: ['triangle', 'sine', 2, .2, 1, 3500, 5, .19], nylon: ['triangle', 'sine', 3, .25, .9, 2600, 0, .13], pluck: ['triangle', 'square', 2, .16, .7, 3600, 0, .11], accord: ['sawtooth', 'sawtooth', 1.007, .8, 1, 2300, 6, .075], clav: ['square', 'sawtooth', 2, .5, .6, 2900, 0, .1], ep: ['sine', 'sine', 4, .22, 1.2, 5000, 3, .15], vibes: ['sine', 'sine', 4, .35, 1.6, 6000, 6, .19], pizz: ['triangle', 'triangle', 2, .3, .45, 2200, 0, .15], brass: ['sawtooth', 'square', 1, .5, .9, 2400, 4, .1], organ: ['square', 'sine', 2, .8, .5, 1900, 0, .06], acid: ['sawtooth', 'square', .5, .4, .8, 1500, 0, .12], square: ['square', 'square', 2, .2, .4, 2400, 0, .05], saw: ['sawtooth', 'sawtooth', 1.01, .9, 1, 3200, 4, .08] };
  function tone(t, f, d, ins, v = 1, out = bgm) {
    if (!ac) return; const I = INS[ins], L = Math.max(.07, d * I[4]), g = ac.createGain(), fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(I[5] * (ins === 'acid' ? 2.4 : 1.3), t); fl.frequency.exponentialRampToValueAtTime(I[5] * (ins === 'acid' ? .3 : .7), t + L); fl.Q.value = ins === 'acid' ? 9 : .7;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(I[7] * v, t + (ins === 'accord' || ins === 'flute' || ins === 'brass' ? .025 : .005)); g.gain.exponentialRampToValueAtTime(.0008, t + L);
    [[I[0], 1, 1], [I[1], I[2], I[3]]].forEach(q => { const o = ac.createOscillator(), a = ac.createGain(); o.type = q[0]; o.frequency.setValueAtTime(f * q[1], t); a.gain.value = q[2]; if (I[6] && L > .16) { const l = ac.createOscillator(), m = ac.createGain(); l.frequency.value = 5.6; m.gain.setValueAtTime(0, t); m.gain.linearRampToValueAtTime(f * I[6] / 1000, t + .14); l.connect(m); m.connect(o.frequency); l.start(t); l.stop(t + L + .03); } o.connect(a); a.connect(fl); o.start(t); o.stop(t + L + .03); });
    fl.connect(g); g.connect(out);
  }
  function sched() {
    if (!ac || ac.state !== 'running') { step = Math.max(step, Math.ceil((now() - t0) * bpm / 15)); return; }
    const sp = 15 / bpm;                                               // 16분음표
    while (t0 + step * sp < now() + .14) {
      const k = step % 16, t = t0 + (step + (k % 2 ? song.sw * 2 : 0)) * sp;
      if (t > now() - .03 && level > 0) play16(at(t), k, step, sp);
      step++;
    }
  }
  // level 1 = 읽는 시간(드럼 없이 잔잔하게), 2 = 전체, 3 = 리듬 판(드럼과 베이스만)
  function play16(t, k, st, sp) {
    const G = song, o = { out: bgm }, bar = Math.floor(st / 16) % 8, sect = Math.floor(st / 128) % 4, c = +G.ch[bar], calm = level === 1, fill = !calm && bar % 4 === 3 && k >= 12;
    if (!calm) {
      if (G.k[k] === 'x') osc(t, 155, .17, 'sine', .8, { to: 44, td: .1, out: bgm });
      const s = G.s[k]; if (s === 'x') { noise(t, .13, .3, 1600, { type: 'bandpass', out: bgm }); osc(t, 215, .08, 'triangle', .2, o); } else if (s === 'g') noise(t, .04, .08, 1800, { type: 'bandpass', out: bgm }); else if (s === 'c') [0, .011, .024].forEach(d => noise(t + d, .07, .26, 1300, { type: 'bandpass', out: bgm })); else if (s === 'r') osc(t, 1700, .03, 'triangle', .18, o);
      if (fill) { osc(t, [300, 250, 200, 150][k - 12], .13, 'sine', .4, { to: 80, out: bgm }); noise(t, .05, .14, 2000, { type: 'bandpass', out: bgm }); }
      if (bar % 4 === 0 && k === 0) noise(t, .9, .14, 6000, o);
    }
    const h = calm || (sect === 1 && bar % 2 === 0) || (sect === 3 && bar < 4) ? '.' : G.h[k]; if (h === 'x') noise(t, .03, calm ? .05 : .12, 8000, o); else if (h === 'o') noise(t, calm ? .05 : .13, calm ? .05 : .15, 7000, o); if (rush && level === 2 && k % 2 === 0) tone(t, mf(root + 12 + deg(c + [0, 2, 4, 7, 4, 2, 4, 7][k / 2])), sp * 1.6, 'pluck', .8);
    if (!calm && k === 14 && bar % 2) { const z = (st >> 5) % 5, f = mf(root + 24 + deg(c)); if (z === 0) bird(t, f, .14, .13); if (z === 1) osc(t, f / 2, .22, 'sine', .16, { to: f, out: bgm }); if (z === 2) [0, .06, .12].forEach((d, i) => tone(t + d, mf(root + 12 + deg(c + i * 2)), .12, 'pizz', .8)); if (z === 3) [0, .09].forEach(d => noise(t + d, .06, .2, 1300, { type: 'bandpass', out: bgm })); if (z === 4) tone(t, f, .3, 'vibes', .7); }
    const p = calm ? '.' : G.p[k]; if (p === 'c') osc(t, 640, .08, 'square', .06, { to: 560, out: bgm }); if (p === 'r') osc(t, 1900, .025, 'square', .09, o); if (p === 'w') osc(t, 820, .05, 'triangle', .22, o); if (p === 'f') [0, .008].forEach(d => noise(t + d, .035, .2, 2600, { type: 'bandpass', q: 3, out: bgm })); if (p === 't') osc(t, 420, .12, 'sine', .22, { to: 220, out: bgm });
    const b = G.b[k]; if (b && b !== '.') osc(t, mf(root - 24 + deg(c + +b - 1) - (deg(c) > 9 ? 12 : 0)), calm ? .24 : .19, G.ld === 'acid' ? 'sawtooth' : 'triangle', calm ? .3 : G.ld === 'acid' ? .16 : .52, o);
    if (G.c[k] === 'x') [0, 2, 4].forEach((d, i) => tone(t + (G.cp === 'nylon' ? i * .012 : 0), mf(root + (deg(c + d) > 11 ? deg(c + d) - 12 : deg(c + d))), G.cp === 'accord' ? .16 : .24, G.cp, calm ? .75 : .85));
    if (calm && G !== SONGS[8] && bar % 2) return;
    if (level === 3) return;
    if (k % 2 === 0) { const M = G.m[sect === 2 ? (bar + 4) % 8 : bar], q = M[k / 2]; if (q !== '.' && q !== '-') { let n = 1; while (M[k / 2 + n] === '-') n++; const f = mf(root + 12 + deg(+q)), d = sp * 2 * n * .95; const ld = sect === 1 ? G.cp : sect === 3 ? VOX[(SONGS.indexOf(G) + 3) % 7] : G.ld; tone(t, f, d, ld, (calm ? .5 : 1) * (ld === G.ld ? 1 : 1.5)); if (heat >= 2 && !calm) tone(t, mf(root + 12 + deg(+q + 2)), d, G.ld, .45); if (heat >= 4 && !calm) tone(t + sp, f * 2, sp, 'pluck', .5); } }
  }
  const T = d => ac ? ac.currentTime + (d || 0) : 0;
  const pent = i => mf(root + 12 + (song.sc === MAJ ? PMAJ : PMIN)[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5));
  // 누를 때마다 다음 음으로 넘어가는 가락. 무엇을 눌러도 화음 안이라 박자만 맞추면 노래가 된다
  const TUNES = [[0, 2, 4, 7, 5, 4, 2, 5], [4, 5, 7, 9, 7, 5, 4, 2], [0, 4, 2, 5, 4, 7, 5, 9], [7, 5, 4, 5, 2, 4, 0, 2], [2, 2, 4, 5, 9, 7, 5, 4], [0, 1, 2, 4, 7, 4, 9, 7]];
  const VOX = ['vibes', 'pluck', 'whistle', 'clav', 'nylon', 'brass', 'pizz']; let tn = 0, ti = 0, call = TUNES[0], ans = TUNES[1];
  const next = () => { if (ti >= 8) { ti = 0; tn = (tn + 1 + Math.floor(Math.random() * 4)) % TUNES.length; } return TUNES[tn][ti++]; };
  // 새소리처럼 휘어지는 짧은 목소리
  const bird = (t, f, d = .13, v = .3) => { osc(t, f, d, 'sine', v, { to: f * 1.5, td: d * .5 }); osc(t + d * .5, f * 1.5, d * .7, 'sine', v * .7, { to: f * 1.12 }); };
  const S = {
    newTune() { const a = Math.floor(Math.random() * 6); call = TUNES[a]; ans = TUNES[(a + 1 + Math.floor(Math.random() * 5)) % 6]; },
    tap() { const t = T(), n = next(), v = VOX[(tn + (ti > 4 ? 2 : 0)) % VOX.length]; tone(t, pent(n), .26, v, 1.9, fx); if (ti % 4 === 0) tone(t + .06, pent(n + 2), .2, 'pluck', 1.3, fx); osc(t, 170, .07, 'sine', .32, { to: 70 }); },
    pick() { const t = T(); osc(t, 420, .08, 'sine', .3, { to: 820 }); noise(t, .03, .12, 5000); },
    tick(i = 0) { const t = T(); tone(t, pent(2 + (i % 9)), .1, i % 3 ? 'pluck' : 'vibes', 1.2, fx); },
    snap() { const t = T(); osc(t, 230, .11, 'sine', .7, { to: 65 }); noise(t, .06, .4, 1900, { type: 'bandpass' }); osc(t + .02, pent(5), .2, 'triangle', .28); osc(t + .07, pent(7), .24, 'triangle', .24); },
    whoosh() { noise(T(), .22, 1.9, 500, { type: 'bandpass', to: 4200, q: 1.4, a: .04 }); },
    slash() { const t = T(); noise(t, .16, 1, 6800, { type: 'bandpass', to: 1300, q: 2 }); osc(t, 1900, .12, 'sawtooth', .12, { to: 260 }); },
    rip() { const t = T(); for (let i = 0; i < 9; i++) noise(t + i * .018, .035, 1.3 - i * .08, 1500 + Math.random() * 3200, { type: 'bandpass', q: 1.5 }); },
    coin(i = 0) { const t = T(); osc(t, pent(6 + i), .07, 'square', .15); osc(t + .06, pent(8 + i), .3, 'square', .14); osc(t + .06, pent(8 + i) * 2, .2, 'sine', .1); },
    stamp() { const t = T(); osc(t, 130, .17, 'sine', 1, { to: 40 }); noise(t, .09, .6, 850, { type: 'bandpass' }); noise(t, .02, .5, 4000); },
    thud() { const t = T(); osc(t, 95, .26, 'sine', 1, { to: 32 }); noise(t, .15, .5, 330, { type: 'lowpass' }); },
    boing() { const t = T(); osc(t, 170, .32, 'sine', .5, { to: 640, td: .1 }); osc(t + .1, 640, .26, 'sine', .32, { to: 260 }); },
    pop() { const t = T(); osc(t, 520, .09, 'sine', .6, { to: 120 }); noise(t, .06, .5, 2200); },
    ding(i = 0) { const t = T(); [1, 2.01, 3.02].forEach((m, k) => osc(t, pent(5 + i) * m, .7 - k * .18, 'sine', .24 / (k + 1))); },
    bell() { const t = T(); [1, 1.5, 2.4].forEach((m, k) => osc(t, 940 * m, .9, 'sine', .2 / (k + 1))); },
    no() { const t = T(); osc(t, 150, .12, 'sawtooth', .22); osc(t + .1, 118, .2, 'sawtooth', .22); },
    hit(good, i = 0) { const t = T(), n = ans[i % 8] + 2; tone(t, pent(n), .34, song.ld, good ? 2.3 : 1.7, fx); tone(t, pent(n - 2), .26, 'vibes', good ? 1.1 : .5, fx); osc(t, 150, .09, 'sine', .45, { to: 60 }); if (good) bird(t + .05, pent(n + 5), .12, .13); },
    miss() { const t = T(); osc(t, 300, .16, 'sine', .22, { to: 190 }); },
    call(t, hi, i = 0) { if (ac) { const a = at(t); if (hi) [0, 2, 4].forEach((d, k) => tone(a + k * .03, pent(5 + d), .3, song.ld, 1.2, fx)); else { tone(a, pent([0, 2, 3][i % 3] + 2), .2, 'pizz', 1.5, fx); noise(a, .05, .16, 1500, { type: 'bandpass' }); } } },
    chirp(t, i = 0) { if (ac) { const a = at(t), f = pent(call[i % 8] + 5); bird(a, f, .17, .34); tone(a, f / 2, .24, 'vibes', 1.2, fx); } },
    // 맞혔을 때 짧은 팡파르 4가지를 돌려 쓴다
    win(n = 0) { const t = T(), up = Math.min(n, 5), V = [[[0, 0], [1, 2], [2, 4], [3, 7]], [[0, 4], [1, 4], [2, 4], [4, 7]], [[0, 7], [1, 5], [2, 7], [3, 9]], [[0, 0], [.5, 1], [1, 2], [1.5, 3], [2, 4], [3, 7]]][wv++ % 4]; V.forEach((q, i) => { const L = i === V.length - 1 ? .5 : .16; tone(t + q[0] * .07, pent(5 + q[1] + up), L, song.ld, 2, fx); osc(t + q[0] * .07, pent(q[1] + up), L, 'triangle', .24); }); noise(t + .2, .6, .2, 6500); },
    lose() { const t = T(); [330, 294, 262, 196].forEach((f, i) => osc(t + i * .13, f, i === 3 ? .55 : .15, 'sawtooth', .16, { to: i === 3 ? 140 : f * .97 })); },
    cheer() { const t = T(); noise(t, 1.1, .45, 950, { type: 'bandpass', q: .6, a: .2 }); for (let i = 0; i < 14; i++) noise(t + Math.random() * .8, .03, .3, 1600 + Math.random() * 1500, { type: 'bandpass' }); },
    cmd() { const t = T(); [0, 4, 7].forEach(p => osc(t, mf(root + 12 + p), .26, 'sawtooth', .1)); noise(t, .3, .32, 900, { type: 'bandpass', to: 5000, a: .02 }); osc(t, 120, .2, 'sine', .7, { to: 45 }); },
    speed() { const t = T(); for (let i = 0; i < 12; i++) osc(t + i * .055, pent(i), .12, 'square', .14); },
  };
  const safe = {}; Object.keys(S).forEach(k => safe[k] = (...a) => { if (ac) try { S[k](...a); } catch (e) { } });

  return {
    ...safe, init,
    get on() { return !!ac && ac.state === 'running'; },
    get muted() { return muted; },
    mute(m) { muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : .85, ac.currentTime, .02); },
    vol(b, f) { vb = b; vf = f; if (ac) { bgm.gain.setTargetAtTime(.5 * b, ac.currentTime, .03); fx.gain.setTargetAtTime(.9 * f, ac.currentTime, .03); } },
    level(l) { level = l; rush = false; },
    song(i) { song = SONGS[i] || SONGS[8]; }, heat(n) { heat = n; }, rush(b) { rush = b; }, get name() { return song.n; }, get songs() { return SONGS.length; },
    key(k, s) { root = 57 + k; seed = s || 1; },
    tempo(b) { if (b === bpm) return; const n = now(); let be = Math.ceil((n - t0) * bpm / 60 + .05); const tb = t0 + be * 60 / bpm; if (be < 0) be = 0; /* 곡 시작 전에 빠르기가 바뀌어도 첫 박부터 */ bpm = b; t0 = tb - be * 60 / b; step = be * 4; },
    get bpm() { return bpm; },
    beat() { return (now() - t0) * bpm / 60; },
    timeOf(b) { return t0 + b * 60 / bpm; },
    latency() { return ac ? Math.min(.12, (ac.outputLatency || ac.baseLatency || 0)) : 0; },
    // 꾹 누르기: 차오르는 음
    riseStart() { if (!ac || riser) return; const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = .0001; g.gain.linearRampToValueAtTime(.13, ac.currentTime + .05); o.connect(f); o2.connect(f); f.connect(g); g.connect(fx); o.start(); o2.start(); riser = { o, o2, g, f }; Snd.riseSet(0); },
    riseSet(p) { if (!riser) return; const t = ac.currentTime, f = 110 * 2 ** (p * 2.2); riser.o.frequency.setTargetAtTime(f, t, .02); riser.o2.frequency.setTargetAtTime(f * 1.5, t, .02); riser.f.frequency.setTargetAtTime(500 + 3800 * p, t, .03); },
    riseEnd() { if (!riser) return; const r = riser; riser = null; r.g.gain.cancelScheduledValues(ac.currentTime); r.g.gain.setTargetAtTime(.0001, ac.currentTime, .025); r.o.stop(ac.currentTime + .2); r.o2.stop(ac.currentTime + .2); },
    pause(p) { if (ac) p ? ac.suspend() : ac.resume(); },
  };
})();
let BUZZ = true;
const buzz = ms => { if (BUZZ) try { navigator.vibrate && navigator.userActivation?.hasBeenActive && navigator.vibrate(ms); } catch (e) { } };
