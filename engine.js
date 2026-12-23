/* 엔진: 그리기, 효과, 손동작(드래그·밀기·연타·꾹·돌리기·박자), 한 판의 흐름 */
const W = 400, H = 600;
const C = { ink: '#141a3a', cream: '#fff6e6', paper: '#fffdf6', peri: '#8b9be0', periD: '#5a69b8', coral: '#ff6b6b', yel: '#ffc91f', mint: '#5fcf9f', sky: '#7cc4ff', pink: '#ffa3b3', gray: '#c9cde0' };
const GEST = { drag: '끌어다 놓기', swipe: '밀기', mash: '연타', hold: '꾹 누르기', rotate: '돌리기', on: '쿵에 맞춰 톡', off: '짝에 맞춰 톡' };
const REDUCED = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const EASE = { lin: t => t, out: t => 1 - (1 - t) ** 3, in: t => t * t * t, io: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, bounce: t => { const n = 7.56, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984; } };

/* ── 그림 ── */
const IMG = {};
const loadAll = onp => { const L = ['props', 'birdA', 'birdB', 'birdC', 'birdD', 'birdE', 'groove']; let n = 0; return Promise.all(L.map(k => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => { n++; onp && onp(n / L.length); r(); }; i.src = `img/${k}.webp`; IMG[k] = i; }))); };
// 뱁새 동작: [시트, 칸들]
const ANIM = {
  look: ['birdA', [0, 1, 2, 3]], save: ['birdA', [4, 5, 6, 7]], umb: ['birdA', [8, 9, 10, 11]], plant: ['birdA', [12, 13, 14, 15]],
  type: ['birdB', [0, 1, 2]], sleep: ['birdB', [3]], strap: ['birdB', [4, 5, 6, 7]], tear: ['birdB', [8, 9, 10, 11]], rush: ['birdB', [12, 13]], coin: ['birdB', [14]], run: ['birdB', [15, 12]],
  roll: ['birdC', [4, 5, 6, 7]], rollIdle: ['birdC', [0, 1, 2, 3]], cash: ['birdC', [10, 11]], empty: ['birdC', [14, 15]],
  shock: ['birdD', [1, 2]], report: ['birdD', [0]], shake: ['birdD', [3]], happy: ['birdD', [4, 5, 6, 7]], idle: ['birdD', [4, 5]], sigh: ['birdD', [8, 9, 10, 11]], fall: ['birdD', [12, 13]], cry: ['birdD', [14]], calm: ['birdD', [15]],
  bell: ['birdE', [0, 1, 2, 3]], ride: ['birdE', [4, 5, 6, 7]], seat: ['birdE', [8, 9, 10, 11]], drive: ['birdE', [12, 13, 14, 15]],
  ...Object.fromEntries(['bounce', 'sway', 'conf', 'hop', 'step', 'miss', 'blue', 'stomp', 'stun', 'relief', 'surge', 'whip'].map((n, i) => ['g_' + n, ['groove', [0, 1, 2, 3, 4, 5, 6, 7].map(k => i * 8 + k)]]))
};
function drawAnim(c, name, f, w) {
  const A = ANIM[name], im = IMG[A[0]], gr = A[0] === 'groove', cell = gr ? 150 : 250, col = gr ? 8 : 4, k = A[1][((Math.floor(f) % A[1].length) + A[1].length) % A[1].length];
  if (im && im.naturalWidth) c.drawImage(im, (k % col) * cell, Math.floor(k / col) * cell, cell, cell, -w / 2, -w / 2, w, w);
}
function drawSpr(c, name, w, h) { const a = ATLAS[name]; if (a && IMG.props.naturalWidth) c.drawImage(IMG.props, a[0], a[1], a[2], a[3], -w / 2, -h / 2, w, h); }
let FXK = .4, JUDGE = 1;                                               // 화면 효과 세기, 박자 너그러움(조절 화면에서 바꾼다)
const FONT = '"Galmuri11","Noto Sans KR",sans-serif';
function pbox(c, x, y, w, h, fill, o = {}) {                         // 모서리가 각진 도트 상자
  const n = o.n ?? 5, b = o.b ?? 3, P = (d, col) => { const X = x + d, Y = y + d, A = w - 2 * d, B = h - 2 * d, m = Math.max(0, n - d * .6); c.fillStyle = col; c.beginPath(); c.moveTo(X + m, Y); c.lineTo(X + A - m, Y); c.lineTo(X + A - m, Y + m); c.lineTo(X + A, Y + m); c.lineTo(X + A, Y + B - m); c.lineTo(X + A - m, Y + B - m); c.lineTo(X + A - m, Y + B); c.lineTo(X + m, Y + B); c.lineTo(X + m, Y + B - m); c.lineTo(X, Y + B - m); c.lineTo(X, Y + m); c.lineTo(X + m, Y + m); c.fill(); };
  if (o.sh !== 0) { c.save(); c.translate(0, o.sh ?? 5); P(0, o.shc || C.ink); c.restore(); }
  P(0, o.line || C.ink); P(b, fill);
}
function text(c, str, x, y, fs, col = C.ink, o = {}) {
  c.font = `${o.w || 700} ${fs}px ${FONT}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle';
  const L = String(str).split('\n'), lh = fs * (o.lh || 1.28);
  L.forEach((s, i) => { const Y = y + (i - (L.length - 1) / 2) * lh; if (o.st) { c.lineJoin = 'miter'; c.miterLimit = 2; c.lineWidth = o.sw || Math.max(5, fs * .24); c.strokeStyle = o.st; c.strokeText(s, x, Y); } c.fillStyle = col; c.fillText(s, x, Y); });
}
function fitText(c, str, x, y, fs, max, col, o) { c.font = `700 ${fs}px ${FONT}`; const m = Math.max(...String(str).split('\n').map(s => c.measureText(s).width)); text(c, str, x, y, m > max ? fs * max / m : fs, col, o); }
function finger(c, x, y, press, ring = 0) {                           // 손가락 안내
  c.save(); c.translate(x, y); const s = press ? .88 : 1; c.globalAlpha *= .95;
  if (press) { c.strokeStyle = C.coral; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 15 + ring * 14, 0, 7); c.globalAlpha *= 1 - ring * .8; c.stroke(); c.globalAlpha /= 1 - ring * .8; }
  c.scale(s, s); c.rotate(-.25);
  c.fillStyle = C.ink; c.fillRect(-9, -7, 18, 44); c.fillRect(-14, 16, 42, 30); c.fillStyle = '#fff'; c.fillRect(-5, -3, 10, 38); c.fillRect(-10, 20, 34, 22); c.fillStyle = C.ink; c.fillRect(7, 18, 3, 12); c.fillRect(16, 18, 3, 12);
  c.restore();
}

/* ── 물체 ── */
class Ent {
  constructor(k, o) { Object.assign(this, { k, x: 0, y: 0, w: 50, h: 50, r: 0, s: 1, sx: 1, sy: 1, a: 1, z: 0, sq: 0, sv: 0 }, o); }
  punch(v = .25) { this.sv += v * 14; return this; }
  has(x, y, p = 0) { const s = this.s; return Math.abs(x - this.x) <= this.w * s / 2 + p && Math.abs(y - this.y) <= this.h * s / 2 + p; }
}

class Scene {
  constructor(g, o = {}) {
    Object.assign(this, { g, ents: [], tws: [], parts: [], pops: [], tms: [], prims: [], t: 0, state: 'cmd', shakeP: 0, fl: 0, flc: '#fff', zoomP: 0, freeze: 0, rays: 0, ptr: { x: 0, y: 0, d: false, vx: 0, vy: 0, trail: [] }, touched: false, goalT: '', bg: o.bg || C.peri, bpm: o.bpm || 112, res: null, o });
  }
  /* 만들기 */
  add(e) { this.ents.push(e); return e; }
  img(n, x, y, w, o = {}) { const a = ATLAS[n]; return this.add(new Ent('img', { n, x, y, w, h: w * a[3] / a[2], ...o })); }
  card(x, y, w, h, txt, o = {}) { return this.add(new Ent('card', { x, y, w, h, txt, fill: C.paper, fs: 20, ...o })); }
  txt(txt, x, y, fs, o = {}) { return this.add(new Ent('txt', { txt, x, y, fs, w: 10, h: fs, col: C.ink, z: 5, ...o })); }
  led(x, y, w, txt, o = {}) { return this.add(new Ent('led', { x, y, w, h: 46, txt, fs: 22, col: C.yel, z: 1, ...o })); }
  bird(anim, x, y, w, o = {}) { return this.add(new Ent('bird', { anim, x, y, w, h: w * .7, fps: 2, z: 3, ...o })); }
  fn(f, z = 0) { return this.add(new Ent('fn', { f, z })); }
  del(e) { const i = this.ents.indexOf(e); if (i >= 0) this.ents.splice(i, 1); }
  goal(t) { this.goalT = t; }
  main(anim, x = 82, y = 500, w = 150) { return this.hero = this.bird(anim, x, y, w); }
  /* 움직이기 */
  tw(e, to, ms, ease = 'out', cb) { const f = {}; for (const k in to) f[k] = e[k]; this.tws.push({ e, f, to, ms, t: 0, ease: EASE[ease], cb }); return e; }
  in(ms, f) { this.tms.push({ at: this.t + ms, f }); }
  num(e, a, b, ms, fmt) { const o = { v: a }; e.txt = fmt(a); this.tw(o, { v: b }, ms, 'out'); const up = () => { e.txt = fmt(o.v); if (o.v !== b) this.in(16, up); else e.punch(.15); }; up(); }
  /* 손맛 */
  shake(p) { p *= FXK; if (!REDUCED) this.shakeP = Math.max(this.shakeP, p); buzz(p * 3); }
  flash(col = '#fff', a = .55) { this.fl = (REDUCED ? .3 : 1) * a * (FXK < 1 ? .5 : 1); this.flc = col; }
  stop(ms) { this.freeze = Math.max(this.freeze, ms); }
  zoom(p) { if (!REDUCED) this.zoomP = p * FXK; }
  pop(t, x, y, col = C.yel, fs = 30) { this.pops.push({ t, x, y, col, fs, a: 0 }); }
  ring(x, y, col = '#fff', r = 60) { this.parts.push({ k: 'ring', x, y, col, r, a: 0, l: .35, vx: 0, vy: 0, g: 0 }); }
  burst(x, y, kind = 'star', n = 14, p = 1) { n = Math.ceil(n * (FXK < 1 ? .5 : 1)); if (FXK < 1) p *= .8;
    const K = { star: ['fx-glints', 'fx-impact-flash'], coin: ['coin'], conf: null, dust: ['fx-dust-puff'], note: ['fx-music-notes'], heart: ['fx-sparkling-heart'], bill: null, shred: null, drop: ['fx-single-tear'], leaf: null }[kind];
    for (let i = 0; i < n && this.parts.length < 380; i++) {
      const an = rnd(0, 6.28), v = rnd(90, 380) * p, sp = K && pick(K);
      this.parts.push({ k: sp ? 'spr' : 'rect', n: sp, x: x + rnd(-8, 8), y: y + rnd(-8, 8), vx: Math.cos(an) * v, vy: Math.sin(an) * v - 160 * p, g: kind === 'star' || kind === 'dust' ? 160 : 820, r: rnd(0, 6), vr: rnd(-9, 9), s: kind === 'coin' ? rnd(16, 26) : sp ? rnd(16, 32) : rnd(5, 11), h: kind === 'shred' ? rnd(12, 22) : 0, a: 0, l: rnd(.45, 1), col: kind === 'bill' ? pick(['#8fd694', '#5fb874', '#c8f0c0']) : kind === 'shred' ? pick([C.paper, '#e6dfcf', '#8fd6b0']) : pick([C.yel, C.coral, C.mint, C.sky, C.pink, '#fff']) });
    }
  }
  /* 끝 */
  win(msg, o = {}) { if (this.state !== 'play') return; this.finish(true, msg, o); }
  lose(msg, o = {}) { if (this.state !== 'play') return; this.finish(false, msg, o); }
  finish(ok, msg, o) {
    this.state = 'after'; this.endT = this.t; this.left = clamp(1 - (this.t - this.playT) / this.T, 0, 1); Snd.riseEnd(); this.rolling = null;
    const gr = o.grade || (ok ? this.left > .5 ? '번개!' : this.left > .2 ? '좋아!' : '아슬아슬!' : o.time ? '땡!' : '앗!');
    this.res = { ok, msg, grade: gr, left: this.left }; this.stampT = gr; this.stampOk = ok; this.stampA = 0;
    this.in(o.wait || 0, () => {
      this.stampOn = true;
      if (ok) { Snd.win(this.o.combo || 0); this.rays = FXK < 1 ? 0 : 1; this.stop(70); this.zoom(.07); this.shake(6); this.flash('#fff', .5); this.burst(W / 2, 300, 'conf', 46, 1.25); this.burst(W / 2, 300, 'star', 10); if (this.hero) this.hero.anim = 'happy', this.hero.fps = 2, this.hero.punch(.4); }
      else { Snd.lose(); this.shake(11); this.flash(C.coral, .45); if (this.hero) this.hero.anim = o.time ? 'sigh' : 'cry', this.hero.fps = 2, this.hero.punch(-.3); }
      this.in(o.after || (ok ? 1500 : 1500), () => this.state = 'end');
    });
  }
  /* ── 손동작 ── */
  touch() { this.touched = true; }
  near(list, x, y, pad = 16, far = 0) { let b = null, bd = 1e9; for (const e of list) { if (e.off) continue; const d = Math.hypot(x - e.x, y - e.y); if ((e.has(x, y, pad) || d < far) && d < bd) { b = e; bd = d; } } return b; }
  drag(ents, { to, ok, done, back = true }) {
    to.forEach(z => { if (!ok || ents.every(e => ok(e, z)) || (ents.length === 1 && ok(ents[0], z))) z.mark = to.length < 4; }); if (ok && ents.length > 1) ents.forEach(e => e.mark = to.some(z => ok(e, z)));
    let cur = null, hov = null, ox, oy, z0; const P = { k: 'drag', ents, to, ok }; this.prims.push(P);
    to.forEach(z => z.zone = true); ents.forEach(e => { e.hx = e.x; e.hy = e.y; e.grab = true; });
    const release = z => { const e = cur; cur = null; this.held = null; e.z = z0; this.tw(e, { s: 1, r: 0 }, 120); if (hov) hov.glow = 0; hov = null; if (z) { e.off = true; this.tw(e, { x: z.ax ?? z.x, y: z.ay ?? z.y }, 90, 'out', () => { const g = !ok || ok(e, z); if (g) { Snd.snap(); this.ring(e.x, e.y, '#fff', 80); this.burst(e.x, e.y, 'star', 8, .8); z.punch(.3); this.shake(4); this.stop(40); } else Snd.no(); done(e, z, g); }); } else if (back) { Snd.boing(); this.tw(e, { x: e.hx, y: e.hy }, 320, 'back'); } };
    P.down = (x, y) => { cur = this.near(ents, x, y, 18, 70); if (!cur) return; ox = cur.x - x; oy = cur.y - y; z0 = cur.z; cur.z = 20; this.held = cur; this.touch(); Snd.pick(); buzz(8); this.tw(cur, { s: 1.14 }, 90); cur.punch(.2); };
    P.move = (x, y) => { if (!cur) return; cur.x = x + ox * .4; cur.y = y + oy * .4; cur.r = clamp(this.ptr.vx * .0009, -.4, .4); const z = this.near(to.filter(q => q !== cur), x, y, 12) || this.near(to.filter(q => q !== cur), cur.x, cur.y, 6); if (z !== hov) { if (hov) hov.glow = 0; hov = z; if (z) { z.glow = 1; Snd.tick(4); buzz(5); } } };
    P.up = () => cur && release(hov);
    P.key = k => { const n = +k - 1; if (cur || !(n >= 0)) return; if (ents.length === 1 && to[n]) { cur = ents[0]; } else if (to.length === 1 && ents[n] && !ents[n].off) { cur = ents[n]; } if (cur) { z0 = cur.z; this.touch(); release(ents.length === 1 ? to[n] : to[0]); } };
    P.hint = t => { const L = ents.filter(q => !q.off), e = L.length && { x: L.reduce((a, q) => a + q.x, 0) / L.length, y: L.reduce((a, q) => a + q.y, 0) / L.length }, m = { x: to.reduce((a, z) => a + z.x, 0) / to.length, y: to.reduce((a, z) => a + z.y, 0) / to.length }; if (!e) return; const p = clamp((t % 1.3) / .9, 0, 1); return [lerp(e.x, m.x, EASE.io(p) * .8), lerp(e.y, m.y, EASE.io(p) * .8) + 10, true]; };
  }
  swipe(o) {                                                            // o.dirs, o.ents, o.cb(dir, ent)
    let st = null; const P = { k: 'swipe', ...o }; this.prims.push(P); const list = o.ents;
    const fire = (d, e) => { if (o.dirs && !o.dirs.includes(d)) { Snd.tick(); return; } this.touch(); Snd.whoosh(); buzz(10); o.cb(d, e); };
    P.down = (x, y) => { const e = list ? this.near(list, x, y, 16, 60) : null; if (list && !e) return; st = { x, y, e }; e && e.punch(.12); this.trailOn = true; };
    P.move = (x, y) => { if (!st) return; const dx = x - st.x, dy = y - st.y, d = Math.hypot(dx, dy); if (st.e && !o.stay) { st.e.ox = dx * .5; st.e.oy = dy * .5; } if (d > (o.min || 46)) { const e = st.e; if (e) e.ox = e.oy = 0; st = null; fire(Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up', e); } };
    P.up = () => { if (st && st.e) { st.e.ox = st.e.oy = 0; st.e.punch(.2); } st = null; };
    P.key = k => { const d = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[k]; if (d && (!list || list.filter(e => !e.off).length === 1)) fire(d, list && list.find(e => !e.off)); else if (list && list[+k - 1] && !list[+k - 1].off) fire((o.dirs || ['up'])[0], list[+k - 1]); };
    P.hint = t => { if (o.when && !o.when()) return; const D = o.hdirs || o.dirs || ['up'], d = D[Math.floor(t / 1.1) % D.length], v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[d], p = EASE.io(clamp((t % 1.1) / .7, 0, 1)), e = list ? list.filter(q => !q.off)[0] : null, b = o.at || e || { x: W / 2, y: 330 }; return [b.x + v[0] * (p * 90 - 30), b.y + v[1] * (p * 90 - 30), true]; };
  }
  fling(ents, cb) {
    let cur, ox, oy, sx, sy; const P = { k: 'fling', ents }; this.prims.push(P);
    const go = (e, vx, vy) => { e.off = true; const v = Math.max(700, Math.hypot(vx, vy)), a = Math.atan2(vy, vx); e.fly = { vx: Math.cos(a) * v, vy: Math.sin(a) * v, vr: rnd(-12, 12) }; e.z = 20; Snd.whoosh(); buzz(12); this.burst(e.x, e.y, 'dust', 4, .5); cb(e); };
    P.down = (x, y) => { cur = this.near(ents, x, y, 12, 46); if (!cur) return; this.touch(); Snd.pick(); ox = cur.x - x; oy = cur.y - y; sx = x; sy = y; cur.punch(.2); };
    P.move = (x, y) => { if (!cur) return; cur.x = x + ox; cur.y = y + oy; if (Math.hypot(x - sx, y - sy) > 62) { const e = cur; cur = null; go(e, this.ptr.vx, this.ptr.vy); } };
    P.up = () => { if (cur) { cur.punch(.25); cur = null; } };
    P.key = k => { const e = ents[+k - 1]; if (e && !e.off) { this.touch(); go(e, rnd(-300, 300), -900); } };
    P.hint = t => { const e = ents.filter(q => !q.off); if (!e.length) return; const q = e[Math.floor(t / 1.1) % e.length], p = EASE.io(clamp((t % 1.1) / .6, 0, 1)); return [q.x + p * 60, q.y - p * 50, true]; };
  }
  wiggle(e, n, on, done) {                                              // 좌우로 흔들기
    let held = false, dir = 0, ext = 0, c = 0; const P = { k: 'wiggle', ent: e, n }; this.prims.push(P); e.hx = e.x;
    const hit = () => { c++; Snd.tap(c); buzz(12); this.shake(3); e.punch(.15); on(c); if (c >= n) { held = false; this.tw(e, { x: e.hx, r: 0 }, 200, 'back'); done(); P.off = true; } };
    P.down = x => { held = true; ext = x; dir = 0; this.touch(); Snd.pick(); };
    P.move = x => { if (!held) return; e.x = clamp(e.hx + (x - W / 2) * .5, 90, 310); e.r = clamp(this.ptr.vx * .0004, -.25, .25); if (dir >= 0 && x < ext - 34) { dir = -1; ext = x; hit(); } else if (dir <= 0 && x > ext + 34) { dir = 1; ext = x; hit(); } else if ((dir > 0 && x > ext) || (dir < 0 && x < ext)) ext = x; };
    P.up = () => { held = false; if (!P.off) this.tw(e, { x: e.hx, r: 0 }, 160); };
    let lk = ''; P.key = k => { if ((k === 'ArrowLeft' || k === 'ArrowRight') && k !== lk) { lk = k; this.touch(); e.x = e.hx + (k === 'ArrowLeft' ? -40 : 40); hit(); } };
    P.hint = t => [e.x + Math.sin(t * 9) * 60, e.y + 20, true];
  }
  slash(ents, cb) {
    let last = null; const P = { k: 'slash', ents }; this.prims.push(P); this.trailOn = 'slash';
    const cut = (e, a) => { e.off = true; e.hide = true; Snd.slash(); buzz(16); this.stop(55); this.shake(6); this.flash('#fff', .25); this.burst(e.x, e.y, 'conf', 12, .9); [-1, 1].forEach(s => this.add(new Ent(e.k, { ...e, hide: false, off: true, half: s, ca: a, z: 12, bob: 0, fly: { vx: -Math.sin(a) * s * 230, vy: Math.cos(a) * s * 230 - 260, vr: s * 5 } }))); cb(e); };
    P.down = (x, y) => { last = { x, y }; this.touch(); };
    P.move = (x, y) => { if (!last) return; const dx = x - last.x, dy = y - last.y, L = Math.hypot(dx, dy); if (L < 9) return; const a = Math.atan2(dy, dx); for (const e of ents) if (!e.off) for (let i = 0; i <= 4; i++) if (e.has(last.x + dx * i / 4, last.y + dy * i / 4, -4)) { cut(e, a); break; } last = { x, y }; };
    P.up = () => last = null;
    P.key = k => { const e = ents[+k - 1]; if (e && !e.off) { this.touch(); cut(e, -.6); } };
    P.hint = t => { const e = { x: 200, y: 262 }; const p = EASE.io(clamp((t % 1) / .5, 0, 1)); return [e.x - 60 + p * 120, e.y + 40 - p * 70, true]; };
  }
  mash(cb, { ents, at } = {}) {
    let c = 0; const P = { k: 'mash', ents, at }; this.prims.push(P);
    const hit = (e, x, y) => { this.touch(); c++; Snd.tap(Math.min(c - 1, 14)); buzz(10); this.ring(x, y, '#fff', 42); this.shake(2 + Math.min(4, c * .3)); if (e) e.punch(.22); cb(c, e, x, y); };
    P.down = (x, y) => { if (ents) { const e = this.near(ents, x, y, 10, 30); if (e) hit(e, x, y); } else hit(null, x, y); };
    P.key = k => { if (k === ' ') { const e = ents && ents.find(q => !q.off); hit(ents ? e : null, e ? e.x : at?.x || W / 2, e ? e.y : at?.y || 330); } else if (ents && ents[+k - 1]) hit(ents[+k - 1], ents[+k - 1].x, ents[+k - 1].y); };
    P.hint = t => { const e = ents ? ents.filter(q => !q.off && q.v !== false)[0] : at || { x: W / 2, y: 330 }; if (!e) return; const p = (t % .36) / .36; return [e.x + 14, e.y + 18, p < .5, p]; };
  }
  hold(o) {                                                             // o.sec, o.fall, o.ents, o.on(p, ent), o.up(p, ent), o.full(ent)
    let on = false, ent = null; const P = { k: 'hold', p: 0, ...o }; this.prims.push(P); this.holdP = P;
    P.down = (x, y) => { if (P.off) return; if (o.ents) { ent = this.near(o.ents, x, y, 14, 40); if (!ent) return; if (o.start && o.start(ent) === false) return; } on = true; this.touch(); Snd.riseStart(); Snd.pick(); P.x = x; P.y = y; };
    P.up = () => { if (!on) return; on = false; Snd.riseEnd(); o.up && o.up(P.p, ent); };
    P.tick = dt => { if (P.off) { if (on) { on = false; Snd.riseEnd(); } return; } if (on) { P.p = Math.min(1, P.p + dt / o.sec); Snd.riseSet(P.p); this.shakeP = Math.max(this.shakeP, REDUCED ? 0 : P.p * 3.2 * FXK); if (Math.random() < .35) this.parts.push({ k: 'rect', x: P.x + rnd(-46, 46), y: P.y + rnd(-46, 46), vx: 0, vy: -60 - 160 * P.p, g: 0, r: 0, vr: 0, s: rnd(4, 8), a: 0, l: .35, col: pick([C.yel, '#fff']) }); o.on && o.on(P.p, ent, dt); if (P.p >= 1 && o.full) { P.off = true; on = false; Snd.riseEnd(); o.full(ent); } } else if (o.fall && P.p > 0) { P.p = Math.max(0, P.p - dt * o.fall); o.on && o.on(P.p, ent, 0); } };
    P.key = (k, down) => { if (k === ' ' || (o.ents && +k)) { if (down) { const e = o.ents ? o.ents[k === ' ' ? 0 : +k - 1] : null; if (!o.ents || e) P.down(e ? e.x : W / 2, e ? e.y : 330); } else P.up(); } };
    P.hint = t => { const e = o.ents ? { x: o.ents.reduce((a, q) => a + q.x, 0) / o.ents.length, y: o.ents.reduce((a, q) => a + q.y, 0) / o.ents.length } : o.at || { x: W / 2, y: 330 }; return [e.x + 16, e.y + 18, (t % 1.4) < 1.1, clamp((t % 1.4) / 1.1, 0, 1)]; };
  }
  rotate(cx, cy, o) {                                                   // o.on(total, d), o.dir(+1 시계방향)
    let la = null, tot = 0, tk = 0; const P = { k: 'rotate', cx, cy, need: o.need, dir: o.dir || 1 }; this.prims.push(P); this.wheel = { x: cx, y: cy, r: o.r || 88, dir: P.dir };
    const mv = d => { tot = Math.max(0, tot + d * P.dir); const k = Math.floor(tot / .42); if (k !== tk) { Snd.tick(Math.min(24, k)); buzz(4); tk = k; } this.shakeP = Math.max(this.shakeP, REDUCED ? 0 : 1.4 * FXK); o.on(tot, d); if (tot >= o.need && !P.off) { P.off = true; this.wheel = null; o.done(); } };
    P.down = (x, y) => { la = Math.atan2(y - cy, x - cx); this.touch(); Snd.pick(); };
    P.move = (x, y) => { if (la == null || P.off) return; if (Math.hypot(x - cx, y - cy) < 14) return; const a = Math.atan2(y - cy, x - cx); let d = a - la; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; la = a; mv(d); };
    P.up = () => la = null;
    P.key = k => { if (P.off) return; if (k === 'ArrowRight') { this.touch(); mv(.55); } if (k === 'ArrowLeft') { this.touch(); mv(-.55); } };
    P.hint = t => { const a = -1.57 + P.dir * t * 4.2; return [cx + Math.cos(a) * (o.r || 88), cy + Math.sin(a) * (o.r || 88), true]; };
  }
  pull(ents, o) {                                                       // 아래로 잡아당기기
    let cur, sy, k0 = 0; const P = { k: 'pull', ents, ok: o.ok, dist: o.dist }; this.prims.push(P);
    P.down = (x, y) => { cur = this.near(ents, x, y, 18, 60); if (!cur) return; sy = y; this.touch(); Snd.pick(); };
    const set = (e, d) => { const g = o.ok(e); const v = g ? clamp(d, 0, o.dist) : clamp(d * .15, 0, 12); e.pull = v; const k = Math.floor(v / 14); if (k !== k0 && g) { Snd.tick(k); buzz(4); k0 = k; } if (g && v >= o.dist) { cur = null; e.off = true; o.done(e, true); } if (!g && d > 60) { cur = null; Snd.no(); this.shake(4); this.pop('꿈쩍!', e.x, e.y - 50, '#fff', 24); this.tw(e, { pull: 0 }, 150, 'back'); } };
    P.move = (x, y) => cur && set(cur, y - sy);
    P.up = () => { if (cur) { this.tw(cur, { pull: 0 }, 200, 'back'); Snd.boing(); } cur = null; };
    P.key = k => { const e = ents[+k - 1]; if (e && !e.off) { this.touch(); set(e, o.ok(e) ? o.dist : 99); } };
    P.hint = t => { const p = EASE.io(clamp((t % 1.2) / .8, 0, 1)); return [(ents[0].x + ents[ents.length - 1].x) / 2, ents[0].y + p * 100, true]; };
  }
  tearX(o) {                                                            // 좌우로 쫙
    let sx = null; const P = { k: 'tear', dist: o.dist }; this.prims.push(P); let k0 = 0;
    P.down = x => { sx = x; this.touch(); Snd.pick(); };
    const set = p => { const k = Math.floor(p * 7); if (k !== k0) { k0 = k; Snd.tick(k * 2); } o.on(p); if (p >= 1) { P.off = true; sx = null; o.done(); } };
    P.move = x => { if (sx != null && !P.off) set(clamp(Math.abs(x - sx) / o.dist, 0, 1)); };
    P.up = () => { if (sx != null && !P.off) { o.on(0); Snd.boing(); } sx = null; };
    P.key = k => { if (!P.off && (k === 'ArrowLeft' || k === 'ArrowRight')) { this.touch(); set(1); } };
    P.hint = t => { const p = EASE.io(clamp((t % 1.1) / .7, 0, 1)); return [W / 2 - 20 + p * 120, 330, true]; };
  }
  rhythm(pat, o) { if (Array.isArray(pat[0])) pat = pat[Math.floor(Math.random() * pat.length)];                                                      // pat: 한 마디 안 박자 위치들 (정수=정박, .5=엇박)
    const notes = pat.map(b => b + 4);
    const b0 = Math.ceil(Snd.beat() + .25), L = 8.2;
    const N = notes.map(b => ({ b, t: Snd.timeOf(b0 + b), s: null })); const P = { k: 'rhythm', N, b0, L, y: o.y || 128 }; this.prims.push(P); this.rh = P;
    this.T = (Snd.timeOf(b0 + L) - now()) * 1000; Snd.level(3);
    pat.forEach((b, i) => Snd.chirp(Snd.timeOf(b0 + b), i)); let dm = 0;
    const beat = 60 / Snd.bpm, W1 = Math.min(.1, beat * .2) * JUDGE, W2 = Math.min(.21 * JUDGE, beat * .42);
    const hit = () => {
      if (now() < Snd.timeOf(b0 + 3.6)) return; const t = now() - Snd.latency(); let q = null, bd = 9; N.forEach(n => { if (n.s == null) { const d = Math.abs(t - n.t); if (d < bd) { bd = d; q = n; } } });
      if (!q || bd > W2) { Snd.hit(false); this.pop('헛손질', W / 2, P.y + 76, '#fff', 18); return; }
      this.touch(); q.s = bd <= W1 ? 2 : 1; const i = N.indexOf(q); Snd.hit(q.s === 2, i); buzz(14); this.ring(this.noteX(q.b), P.y, q.s === 2 ? C.yel : '#fff', 50); this.shake(q.s === 2 ? 6 : 3); if (q.s === 2) this.stop(28); this.pop(q.s === 2 ? '딱!' : t < q.t ? '빨라!' : '늦어!', this.noteX(q.b), P.y + 72, q.s === 2 ? C.yel : '#fff', q.s === 2 ? 28 : 19); o.each(i, q.s);
    };
    P.down = hit; P.key = (k, d) => (k === ' ' || k === 'Enter') && hit();
    P.pat = pat; P.tick = () => { if (this.state !== 'play') return; const t = now() - Snd.latency(); while (dm < pat.length && t > Snd.timeOf(b0 + pat[dm])) { this.ring(this.noteX(pat[dm]), P.y, C.sky, 40); if (this.hero) this.hero.punch(.2); o.demo && o.demo(dm); dm++; } N.forEach((n, i) => { if (n.s == null && t > n.t + W2) { n.s = 0; Snd.miss(); this.pop('놓침', this.noteX(n.b), P.y + 72, C.coral, 20); o.miss && o.miss(i); } }); if (N.every(n => n.s != null) && now() > N[N.length - 1].t + .1) { const g = N.filter(n => n.s).length, pf = N.filter(n => n.s === 2).length; o.end(g, N.length, pf === N.length ? '완벽!' : g === N.length ? '착착!' : g >= Math.ceil(N.length * .5) ? '아슬아슬!' : '박자 놓침!'); } };
  }
  noteX(b) { return 50 + 300 * (b / this.rh.L); }

  /* ── 매 프레임 ── */
  update(dt) {
    if (this.freeze > 0) { this.freeze -= dt * 1000; dt *= .05; }
    this.t += dt * 1000; const S = this; if (S.state === 'cmd' && S.begin && S.t >= S.wait) S.begin(); if (S.state === 'play' && !S.rh && !S.hot && S.t - S.playT > S.T * .6) { S.hot = true; Snd.rush(true); }
    if (S.state === 'play') { S.prims.forEach(p => p.tick && p.tick(dt)); if (!S.rh && S.t - S.playT > S.T) { const r = S.onTime && S.onTime(); if (S.state === 'play') r === true ? S.win(S.timeMsg || '') : S.lose(S.lateMsg || '시간 끝! 다음엔 더 빨리', { time: true }); } else if (S.rh && now() > Snd.timeOf(S.rh.b0 + S.rh.L) + .6) S.lose('박자를 놓쳤다', { time: true }); }
    for (let i = S.tms.length - 1; i >= 0; i--) if (S.t >= S.tms[i].at) { const f = S.tms[i].f; S.tms.splice(i, 1); f(); }
    for (const w of S.tws.slice()) { w.t += dt * 1000; const p = clamp(w.t / w.ms, 0, 1), k = w.ease(p); for (const q in w.to) w.e[q] = lerp(w.f[q], w.to[q], k); if (p >= 1) { S.tws.splice(S.tws.indexOf(w), 1); w.cb && w.cb(); } }
    for (const e of S.ents) { e.sv += (-e.sq * 420 - e.sv * 17) * dt; e.sq = clamp(e.sq + e.sv * dt, -.45, .45); if (e.fly) { e.fly.vy += 1500 * dt; e.x += e.fly.vx * dt; e.y += e.fly.vy * dt; e.r += e.fly.vr * dt; } }
    for (let i = S.parts.length - 1; i >= 0; i--) { const p = S.parts[i]; p.a += dt; if (p.a >= p.l) { S.parts.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.r += p.vr * dt; }
    for (let i = S.pops.length - 1; i >= 0; i--) if ((S.pops[i].a += dt) > .75) S.pops.splice(i, 1);
    S.shakeP *= Math.exp(-9 * dt); S.fl *= Math.exp(-10 * dt); S.zoomP *= Math.exp(-7 * dt); if (S.stampOn) S.stampA += dt;
    const tr = S.ptr.trail; while (tr.length && now() - tr[0].t > .16) tr.shift();
    if (S.tick) S.tick(dt);
  }
  drawEnt(c, e) {
    if (e.hide || e.a <= 0) return; c.save(); c.globalAlpha *= clamp(e.a, 0, 1);
    if (e.k === 'fn') { e.f(c, this); c.restore(); return; }
    c.translate(e.x + (e.ox || 0), e.y + (e.oy || 0) + (e.bob ? Math.sin(this.t / 260 + e.bob) * 7 : 0)); c.rotate(e.r);
    if (e.half) { c.rotate(e.ca); c.beginPath(); e.half > 0 ? c.rect(-200, 1, 400, 200) : c.rect(-200, -201, 400, 200); c.clip(); c.rotate(-e.ca); }
    c.scale(e.s * e.sx * (1 + e.sq), e.s * e.sy * (1 - e.sq));
    if (e.glow) { c.save(); c.globalAlpha *= .5 + .3 * Math.sin(this.t / 60); c.fillStyle = C.yel; c.fillRect(-e.w / 2 - 12, -e.h / 2 - 12, e.w + 24, e.h + 24); c.restore(); }
    if (e.k === 'img') { drawSpr(c, e.n, e.w, e.h); if (e.txt) fitText(c, e.txt, e.tx || 0, e.ty || 0, e.fs || 18, e.tw || e.w * .8, e.col, e.to); }
    else if (e.k === 'card') {
      const h = e.h + (e.pull || 0); c.translate(0, (e.pull || 0) / 2); pbox(c, -e.w / 2, -h / 2, e.w, h, e.fill, e.box); if (e.head) { c.fillStyle = e.head; c.fillRect(-e.w / 2 + 3, -h / 2 + 5, e.w - 6, 16); }
      if (e.ic) { c.save(); const a = ATLAS[e.ic], iw = e.iw || e.w * .6, ih = iw * a[3] / a[2]; c.translate(e.ix || 0, e.iy ?? (e.txt ? -12 : 0)); drawSpr(c, e.ic, iw, ih); c.restore(); }
      if (e.txt) fitText(c, e.txt, 0, (e.ty || 0) - (e.pull || 0) / 2, e.fs, e.w - 14, e.col || C.ink); if (e.sub) fitText(c, e.sub, 0, (e.ty || 0) - (e.pull || 0) / 2 + e.fs * 1.15, e.subfs || 14, e.w - 12, e.subc || C.periD);
    }
    else if (e.k === 'txt') text(c, e.txt, 0, 0, e.fs, e.col, { st: e.st, al: e.al, sw: e.sw });
    else if (e.k === 'led') { pbox(c, -e.w / 2, -e.h / 2, e.w, e.h, C.ink, { line: '#3a447d', sh: 4 }); if (e.lab) { text(c, e.lab, -e.w / 2 + 12, 0, 14, '#c5cdf5', { al: 'left' }); c.font = `700 14px ${FONT}`; const lw = c.measureText(e.lab).width + 18; fitText(c, e.txt, lw / 2, 1, e.fs, e.w - lw - 20, e.col); } else fitText(c, e.txt, 0, 1, e.fs, e.w - 20, e.col); }
    else if (e.k === 'bird') { if (e.flip) c.scale(-1, 1); const f = e.f != null ? e.f : Snd.beat() * e.fps + (e.ph || 0); drawAnim(c, e.anim, f, e.w); }
    c.restore();
    if (e.mark && !this.o.term && !e.off && this.state !== 'after') { const y = e.y - e.h * e.s / 2 - 20 - Math.abs(Math.sin(this.t / 170)) * 12; c.save(); c.translate(e.x, y); [[17, C.ink], [11, C.yel]].forEach(q => { c.fillStyle = q[1]; c.beginPath(); c.moveTo(-q[0], -q[0] * .7); c.lineTo(q[0], -q[0] * .7); c.lineTo(0, q[0] * .9); c.fill(); }); c.restore(); }
  }
  draw(c) {
    const S = this, bt = Snd.beat(), pulse = Math.max(0, 1 - (bt - Math.floor(bt)) * 2.4);
    c.fillStyle = S.bg; c.fillRect(-60, -60, W + 120, H + 120);
    c.save(); if (S.rays > 0) { c.translate(W / 2, 300); c.rotate(S.t / 900); c.fillStyle = 'rgba(255,255,255,.28)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, 0); const a = i * Math.PI / 6; c.lineTo(Math.cos(a) * 600, Math.sin(a) * 600); c.lineTo(Math.cos(a + .26) * 600, Math.sin(a + .26) * 600); c.fill(); } } else { c.fillStyle = 'rgba(255,255,255,.13)'; const o = (S.t / 36) % 50; for (let y = -50; y < H + 60; y += 50) for (let x = -50; x < W + 60; x += 50) { const q = 9 + pulse * 6; c.fillRect(x + o + (Math.round(y / 50) % 2) * 25 - q / 2, y + o - q / 2, q, q); } } c.restore();
    c.save(); const sh = S.shakeP; c.translate(W / 2 + rnd(-sh, sh), H / 2 + rnd(-sh, sh)); const z = 1 + S.zoomP + (REDUCED ? 0 : pulse * .006); c.scale(z, z); c.translate(-W / 2, -H / 2);
    c.fillStyle = 'rgba(20,26,58,.14)'; c.fillRect(-40, 556, W + 80, 90);
    S.ents.map((e, i) => [e, i]).sort((a, b) => a[0].z - b[0].z || a[1] - b[1]).forEach(q => S.drawEnt(c, q[0]));
    if (S.rh) S.drawRh(c);
    if (S.wheel && S.state !== 'after') { const w = S.wheel; c.save(); c.translate(w.x, w.y); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 7; c.setLineDash([16, 12]); c.lineDashOffset = -w.dir * S.t / 14; c.beginPath(); c.arc(0, 0, w.r, 0, 7); c.stroke(); c.restore(); }
    if (S.holdP && !S.holdP.off && S.holdP.gauge !== false) { const p = S.holdP.p; if (p > 0 && S.holdP.x) { c.lineWidth = 9; c.strokeStyle = C.ink; c.beginPath(); c.arc(S.holdP.x, S.holdP.y, 44, -1.57, -1.57 + 6.28); c.stroke(); c.lineWidth = 5; c.strokeStyle = C.yel; c.beginPath(); c.arc(S.holdP.x, S.holdP.y, 44, -1.57, -1.57 + 6.28 * p); c.stroke(); } }
    for (const p of S.parts) { const k = p.a / p.l; c.save(); c.translate(p.x, p.y); if (p.k === 'ring') { c.globalAlpha = 1 - k; c.strokeStyle = p.col; c.lineWidth = 8 * (1 - k) + 1; c.beginPath(); c.arc(0, 0, 10 + p.r * EASE.out(k), 0, 7); c.stroke(); } else { c.globalAlpha = k > .7 ? (1 - k) / .3 : 1; c.rotate(p.r); if (p.k === 'spr') { const a = ATLAS[p.n]; drawSpr(c, p.n, p.s, p.s * a[3] / a[2]); } else { c.fillStyle = C.ink; c.fillRect(-p.s / 2 - 1.5, -(p.h || p.s) / 2 - 1.5, p.s + 3, (p.h || p.s) + 3); c.fillStyle = p.col; c.fillRect(-p.s / 2, -(p.h || p.s) / 2, p.s, p.h || p.s); } } c.restore(); }
    const tr = S.ptr.trail; if (S.trailOn && tr.length > 2) for (let i = 1; i < tr.length; i++) { const k = i / tr.length; c.lineCap = 'round'; c.strokeStyle = S.trailOn === 'slash' ? '#fff' : 'rgba(255,255,255,.75)'; c.lineWidth = k * (S.trailOn === 'slash' ? 15 : 10); c.beginPath(); c.moveTo(tr[i - 1].x, tr[i - 1].y); c.lineTo(tr[i].x, tr[i].y); c.stroke(); }
    for (const p of S.pops) { const k = p.a / .75; c.save(); c.globalAlpha = k > .7 ? (1 - k) / .3 : 1; c.translate(clamp(p.x, 50, W - 50), p.y - 34 * EASE.out(k)); const q = k < .15 ? 1.5 - k * 3.3 : 1; c.scale(q, q); text(c, p.t, 0, 0, p.fs, p.col, { st: C.ink }); c.restore(); }
    c.restore();
    if (S.fl > .01) { c.save(); c.globalAlpha = S.fl; c.fillStyle = S.flc; c.fillRect(0, 0, W, H); c.restore(); }
    S.drawHud(c, bt);
  }
  drawRh(c) {
    const P = this.rh, y = P.y, b = Snd.beat() - P.b0 - Snd.latency() * Snd.bpm / 60; pbox(c, 24, y - 27, 352, 54, C.ink, { line: '#3a447d', sh: 4 });
    c.fillStyle = b < 4 ? '#2c4a7a' : '#232b57'; c.fillRect(30, y - 21, this.noteX(3.75) - 30, 42); c.fillStyle = b >= 3.7 ? '#6a5510' : '#232b57'; c.fillRect(this.noteX(3.75), y - 21, 370 - this.noteX(3.75), 42);
    for (let i = 0; i < 8; i++) { c.fillStyle = '#5a67ad'; c.fillRect(this.noteX(i) - 1, y - 12, 2, 24); }
    P.pat.forEach(q => { const x = this.noteX(q), d = Math.abs(b - q); c.fillStyle = C.sky; c.beginPath(); c.arc(x, y, 8 + Math.max(0, .3 - d) * 16, 0, 7); c.fill(); });
    text(c, b < 3.7 ? '잘 들어 봐' : '똑같이 톡!', b < 3.7 ? this.noteX(1.7) : this.noteX(5.7), y + 44, 20, b < 3.7 ? '#fff' : C.yel, { st: C.ink });
    P.N.forEach(n => { const x = this.noteX(n.b); c.save(); c.translate(x, y); const d = Math.abs(b - n.b), s = n.s == null ? 1 + Math.max(0, .3 - d) : 1; c.scale(s, s); if (n.s === 0) c.globalAlpha = .35; if (n.s > 0) drawSpr(c, 'fx-mint-check', 24, 19); else { c.fillStyle = C.yel; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); } c.restore(); });
    const x = 50 + 300 * clamp(b / P.L, -.06, 1.02); c.fillStyle = C.coral; c.fillRect(x - 2.5, y - 25, 5, 50); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 8, y - 33); c.lineTo(x + 8, y - 33); c.lineTo(x, y - 22); c.fill();
  }
  drawHud(c, bt) {
    const S = this, cmd = S.state === 'cmd', term = S.o.term;
    if (!S.stampOn) {
      const k = cmd ? EASE.back(clamp(S.t / 260, 0, 1)) : 1; c.save(); c.translate(W / 2, 36); c.scale(k, k); fitText(c, term ? S.g.term : S.g.cmd, 0, 0, 37, 380, term ? C.yel : '#fff', { st: C.ink, sw: 11 }); c.restore();
      const sub = term && !S.g.keep ? S.g.cmd : S.goalT; if (sub) fitText(c, sub, W / 2, 76, 20, 384, term ? '#fff' : C.yel, { st: C.ink, sw: 6 });
    }
    const demo = (t0) => { if (S.o.hint === false) return; const P = S.prims.find(p => p.hint && !p.off); const h = P && P.hint(t0); if (h) finger(c, h[0], h[1], h[2], h[3] || 0); };
    if (S.state === 'play') {
      if (!S.rh && S.T < 1e8) { const p = clamp(1 - (S.t - S.playT) / S.T, 0, 1), hot = p < .3; c.fillStyle = C.ink; c.fillRect(0, 582, W, 18); c.fillStyle = hot ? (Math.floor(S.t / 90) % 2 ? C.coral : C.yel) : C.mint; c.fillRect(3, 585, (W - 6) * p, 12); c.save(); c.translate(clamp(W * p, 20, W - 24), 578 - Math.abs(Math.sin(bt * Math.PI)) * 5); drawAnim(c, hot ? 'rush' : 'run', bt * 2, 54); c.restore(); }
      if (!S.touched && !S.rh && S.t - S.playT > 250) demo((S.t - S.playT - 250) / 1000);
    }
    if (cmd) {
      if (S.t > 350) { if (S.g.gest === 'on' || S.g.gest === 'off') { const f = (Snd.beat() + (S.g.gest === 'off' ? .5 : 0)) % 1; if (S.o.hint !== false) finger(c, 200, 420, f < .4, f); } else demo((S.t - 350) / 1000); }
      const p = clamp(1 - S.t / S.wait, 0, 1), y = 508 + 100 * (1 - EASE.out(clamp(S.t / 200, 0, 1))); pbox(c, 20, y, 360, 74, C.yel, {}); S.miniG(c, 58, y + 32); fitText(c, S.g.gname || GEST[S.g.gest], 218, y + 25, 25, 250, C.ink); text(c, S.wait === Infinity ? '천천히 봐. 준비되면 화면을 톡!' : S.wait > 2000 ? '봤으면 화면을 톡! 바로 시작' : '바로 간다!', 214, y + 51, 14); c.fillStyle = C.ink; if (S.wait < 1e8) c.fillRect(28, y + 63, 344 * p, 5);
    }
    if (S.stampOn) { const k = clamp(S.stampA / .13, 0, 1); c.save(); c.translate(W / 2, 52); c.rotate(-.05); const s = lerp(3, 1, EASE.out(k)); c.scale(s, s); c.globalAlpha = k; text(c, S.stampT, 0, 0, 54, S.stampOk ? C.yel : '#fff', { st: S.stampOk ? C.ink : '#8c2338', sw: 15 }); c.restore(); }
  }
  miniG(c, x, y) { const t = this.t / 1000, g = this.g.gest; c.save(); c.translate(x, y - 6); c.scale(.55, .55); let a = [0, 0, true, 0]; if (g === 'drag') a = [Math.sin(t * 5) * 16, 0, true]; if (g === 'swipe') a = [((t * 60) % 50) - 25, 0, true]; if (g === 'mash') a = [0, 0, (t * 7) % 1 < .5, .3]; if (g === 'hold') a = [0, 0, true, (t * 1.4) % 1]; if (g === 'rotate') a = [Math.cos(t * 7) * 16, Math.sin(t * 7) * 16, true]; if (g === 'on') a = [0, 0, (Snd.beat() % 1) < .4, .2]; if (g === 'off') a = [0, 0, ((Snd.beat() + .5) % 1) < .4, .2]; finger(c, ...a); c.restore(); }
}

/* ── 무대: 캔버스 하나, 장면 하나 ── */
const Stage = {
  sc: null, idle: null, spd: 1,
  init(cv) {
    this.cv = cv; this.c = cv.getContext('2d'); const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); if (r.width) { cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); } }; new ResizeObserver(fit).observe(cv); fit();
    const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    const live = () => this.sc && this.sc.state === 'play' ? this.sc : null; let id = null, lt = 0;
    cv.addEventListener('pointerdown', e => { e.preventDefault(); if (id !== null && id !== e.pointerId && live()?.g.gest !== 'mash') return; id = e.pointerId; try { cv.setPointerCapture(id); } catch (_) { } const s0 = this.sc; if (s0 && s0.state === 'cmd') { if (s0.t > 450 && s0.begin) { Snd.pick(); s0.begin(); } return; } const s = live(); if (!s) return; const [x, y] = pt(e); Object.assign(s.ptr, { x, y, vx: 0, vy: 0, d: true, trail: [{ x, y, t: now() }] }); lt = now(); s.prims.slice().forEach(p => !p.off && s.state === 'play' && p.down && p.down(x, y)); });
    cv.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const s = live(); if (!s || !s.ptr.d) return; const [x, y] = pt(e), t = now(), dt = Math.max(.004, t - lt); s.ptr.vx = lerp(s.ptr.vx, (x - s.ptr.x) / dt, .5); s.ptr.vy = lerp(s.ptr.vy, (y - s.ptr.y) / dt, .5); s.ptr.x = x; s.ptr.y = y; lt = t; s.ptr.trail.push({ x, y, t }); s.prims.slice().forEach(p => !p.off && s.state === 'play' && p.move && p.move(x, y)); });
    const up = e => { if (e.pointerId !== id) return; id = null; const s = this.sc; if (!s) return; s.ptr.d = false; if (s.state === 'play') s.prims.slice().forEach(p => p.up && p.up()); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('keydown', e => { const s0 = this.sc; if (s0 && s0.state === 'cmd' && s0.begin && s0.t > 450 && !e.repeat && (e.key === ' ' || e.key === 'Enter') && !e.target.closest?.('button,a')) { e.preventDefault(); return s0.begin(); } const s = live(); if (!s || e.repeat || e.target.closest?.('button,a')) return; if (/^(Arrow|[1-9]$| $|Enter)/.test(e.key)) { e.preventDefault(); s.prims.slice().forEach(p => !p.off && s.state === 'play' && p.key && p.key(e.key, true)); } });
    addEventListener('keyup', e => { const s = live(); if (s) s.prims.forEach(p => p.k === 'hold' && p.key(e.key, false)); });
    let last = now(); const loop = () => { const t = now(), dt = Math.min(.05, t - last) * this.spd; last = t; this.frame(dt); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  },
  frame(dt) {
    const c = this.c, cv = this.cv; if (!cv.width) return; c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    if (this.sc) { try { this.sc.update(dt); this.sc.draw(c); } catch (e) { console.error('장면 오류', this.sc.g.id, e); this.sc.state = 'end'; this.sc.res = this.sc.res || { ok: false, msg: '', grade: '', left: 0, err: String(e) }; } if (this.sc.state === 'end' && this.done) { const d = this.done, r = this.sc.res; this.done = null; d(r); } }
    else if (this.idle) this.idle(c, dt);
  },
  play(g, o) {
    return new Promise(res => {
      Snd.tempo(o.bpm); Snd.level(2); const s = this.sc = new Scene(g, o); this.done = res; const beat = 60000 / o.bpm; s.T = 7500 * (110 / o.bpm) ** .6 * (o.pace || 1);
      g.make(s); if (g.goal) s.goalT = g.goal; Snd.cmd(); Snd.level(o.read > 2000 ? 1 : 2); s.wait = o.read || 1500; Snd.newTune();
      s.begin = () => { s.begin = null; s.state = 'play'; s.playT = s.t; Snd.level(2); if (o.read > 2000) { Snd.ding(2); s.flash('#fff', .3); } s.go && s.go(); };
    });
  },
  abort() { Snd.riseEnd(); this.sc = null; const d = this.done; this.done = null; d && d(null); }
};
