/* 雑草研究所 — 演出（音・紙ふぶき・ゆれ・ハンコ） */
(function () {
  'use strict';
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LS_MUTE = 'kusagusuri_mute';
  let muted = false;
  try { muted = localStorage.getItem(LS_MUTE) === '1'; } catch (e) { }

  /* ---------- 音（WebAudio で その場で 作る） ---------- */
  let AC = null, OUT = null;
  // スマホは「さわった直後」でないと 音を 出させて くれないので、さわるたびに 音の口を あける
  function unlock() {
    try {
      if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
      if (!AC) {
        const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
        AC = new A();
        const comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
        OUT = AC.createGain(); OUT.gain.value = 3; OUT.connect(comp).connect(AC.destination);
        const b = AC.createBuffer(1, 1, 22050), s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.start(0);
      }
      if (AC.state !== 'running') AC.resume();
      bgmStart();
    } catch (e) { /* 音が出なくても 遊べる */ }
  }
  ['pointerdown', 'touchend', 'mousedown', 'keydown'].forEach(ev => document.addEventListener(ev, unlock, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden && AC && AC.state !== 'running') AC.resume().catch(() => { }); });

  /* ---------- BGM（ほっこり。オルゴールみたいな メロディ＋やさしい ベース。16小節で くりかえす） ---------- */
  const LS_BGM = 'kusagusuri_bgm';
  let bgmOn = true;
  try { bgmOn = localStorage.getItem(LS_BGM) !== '0'; } catch (e) { }
  let BG = null, bStep = 0, bNext = 0, bTimer = null;
  const E8 = 60 / 88 / 2; // 88 BPM の 8分音符
  // メロディ（MIDI番号、0=やすみ）。ヘ長調
  const MEL = [
    [69,0,72,0,69,67,65,0], [74,0,72,0,69,0,0,0], [70,0,74,0,72,70,69,0], [67,0,0,0,64,0,67,0],
    [69,0,72,0,77,0,76,74], [72,0,69,0,76,0,72,0], [74,72,70,69,67,0,64,0], [65,0,0,0,0,0,0,0],
    [77,0,74,0,70,0,74,0], [76,0,72,0,67,0,72,0], [72,0,69,0,64,0,69,0], [74,0,0,0,77,0,76,0],
    [74,0,70,0,67,0,70,0], [72,0,76,0,79,0,76,0], [77,0,72,0,69,0,72,0], [64,65,67,0,0,0,0,0]];
  const C_ = { F: [53, [57, 60]], Dm: [50, [53, 57]], Bb: [46, [50, 53]], C: [48, [52, 55]], Am: [45, [48, 52]], Gm: [43, [46, 50]] };
  const CHD = [['F'], ['Dm'], ['Bb'], ['C'], ['F'], ['Am'], ['Bb', 'C'], ['F'], ['Bb'], ['C'], ['Am'], ['Dm'], ['Gm'], ['C'], ['F'], ['C']];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function bv(f, t, d, type, v, atk) {
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (atk || .01)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(BG); o.start(t); o.stop(t + d + .05);
  }
  function bStepPlay(s, t) {
    const bar = s >> 3, i = s & 7, ch = C_[CHD[bar][CHD[bar].length > 1 && i >= 4 ? 1 : 0]];
    const m = MEL[bar][i];
    if (m) { bv(hz(m), t, 1.1, 'triangle', .05); bv(hz(m) * 2, t, .55, 'sine', .014); } // オルゴールの「ぽろん」
    if (i === 0 || i === 4) bv(hz(i === 0 || CHD[bar].length > 1 ? ch[0] : ch[0] + 7), t, .7, 'sine', .07, .02); // ベース
    if (i === 2 || i === 6) ch[1].forEach(n => bv(hz(n), t, .22, 'sine', .016)); // うらで「ぽん」
    if (i % 2 === 1) { // ちいさな シェイカー
      const n = Math.floor(AC.sampleRate * .05), b = AC.createBuffer(1, n, AC.sampleRate), a = b.getChannelData(0);
      for (let k = 0; k < n; k++) a[k] = (Math.random() * 2 - 1) * (1 - k / n);
      const src = AC.createBufferSource(), g = AC.createGain(), fl = AC.createBiquadFilter();
      fl.type = 'highpass'; fl.frequency.value = 6000; g.gain.value = .012; src.buffer = b; src.connect(fl).connect(g).connect(BG); src.start(t);
    }
  }
  function bgmTick() {
    try {
      if (!AC || muted || !bgmOn || document.hidden || AC.state !== 'running') { bNext = 0; return; }
      if (!BG) { BG = AC.createGain(); BG.gain.value = .55; BG.connect(OUT); }
      if (bNext < AC.currentTime) bNext = AC.currentTime + .1;
      while (bNext < AC.currentTime + .4) { bStepPlay(bStep, bNext); bStep = (bStep + 1) % (MEL.length * 8); bNext += E8; }
    } catch (e) { }
  }
  function bgmStart() { if (!bTimer) bTimer = setInterval(bgmTick, 100); }
  function setBgm(v) { bgmOn = v; try { localStorage.setItem(LS_BGM, v ? '1' : '0'); } catch (e) { } if (v) { bStep = 0; bNext = 0; } }
  // アプリを うらに まわしたら 音を とめる
  document.addEventListener('visibilitychange', () => { if (document.hidden && AC && AC.state === 'running') AC.suspend().catch(() => { }); });

  function tone(f, d, type, v, when, slide) {
    if (muted || !AC) return;
    try {
      if (AC.state !== 'running') AC.resume().catch(() => { });
      const t = AC.currentTime + (when || 0), o = AC.createOscillator(), g = AC.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
      g.gain.setValueAtTime(v || .06, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g).connect(OUT); o.start(t); o.stop(t + d + .02);
    } catch (e) { }
  }
  function noise(d, v, when, hp) {
    if (muted || !AC) return;
    try {
      const t = AC.currentTime + (when || 0);
      const n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), a = b.getChannelData(0);
      for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = AC.createBufferSource(), g = AC.createGain(), fl = AC.createBiquadFilter();
      fl.type = 'bandpass'; fl.frequency.value = hp || 1200; s.buffer = b; g.gain.value = v || .1;
      s.connect(fl).connect(g).connect(OUT); s.start(t);
    } catch (e) { }
  }
  const SFX = {
    tap: () => tone(700, .05, 'triangle', .04),
    pick: n => { const f = 520 * Math.pow(1.122, Math.min(n || 0, 8)); tone(f, .08, 'triangle', .07); tone(f * 1.5, .1, 'sine', .04, .05); },
    rare: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => { tone(f, .35, 'sine', .06, i * .07); tone(f * 2, .2, 'triangle', .02, i * .07 + .03); }),
    stop: () => { tone(880, .12, 'square', .06); tone(880, .12, 'square', .06, .16); tone(660, .3, 'square', .05, .32); },
    boing: () => { tone(220, .35, 'sine', .1, 0, 2.4); tone(140, .25, 'triangle', .06, .05, .5); },
    buzz: () => { tone(180, .5, 'sawtooth', .035, 0, 1.15); tone(190, .5, 'sawtooth', .03, 0, .9); },
    zoom: () => tone(300, .3, 'triangle', .05, 0, 2.5),
    chime: () => [659, 523, 587, 392, 392, 587, 659, 523].forEach((f, i) => tone(f, .55, 'sine', .07, i * .32)),
    tick: () => tone(1500, .03, 'square', .025),
    drop: () => { tone(500, .1, 'sine', .07, 0, .5); tone(1200, .06, 'triangle', .03, .02); },
    bubble: () => { for (let i = 0; i < 6; i++) tone(300 + Math.random() * 500, .07, 'sine', .05, i * .09, 1.6); },
    boom: () => { noise(.6, .35, 0, 300); tone(90, .6, 'sawtooth', .08, 0, .3); tone(60, .7, 'sine', .12, .02, .5); },
    sparkle: () => [1319, 1568, 2093, 2637].forEach((f, i) => tone(f, .25, 'sine', .035, i * .05)),
    whoosh: () => noise(.35, .12, 0, 2200),
    stamp: () => { noise(.12, .3, 0, 500); tone(110, .18, 'sine', .14, 0, .5); },
    fanfare: () => { [523, 659, 784].forEach((f, i) => tone(f, .14, 'square', .045, i * .1)); tone(1047, .6, 'square', .05, .3); tone(784, .6, 'triangle', .04, .3); },
    sad: () => [392, 370, 349, 330].forEach((f, i) => tone(f, .35, 'triangle', .05, i * .28, .98)),
    stink: () => { tone(110, .6, 'sawtooth', .04, 0, .8); noise(.5, .1, .1, 400); },
    count: () => tone(900 + Math.random() * 300, .03, 'square', .02),
    drum: () => { for (let i = 0; i < 18; i++) noise(.06, .12 + i * .006, i * .07, 220); },
    cymbal: () => noise(1.2, .2, 0, 6000),
    ding: () => { tone(1568, .5, 'sine', .06); tone(2093, .7, 'sine', .04, .05); },
    ok: () => { tone(660, .1, 'triangle', .06); tone(990, .2, 'triangle', .06, .1); },
  };
  function sfx(name, a) { if (SFX[name]) SFX[name](a); }
  function setMute(v) { muted = v; try { localStorage.setItem(LS_MUTE, v ? '1' : '0'); } catch (e) { } }

  /* ---------- 紙ふぶき・キラキラ（画面ぜんたいの canvas） ---------- */
  let cv = null, c = null, parts = [], raf = 0, last = 0;
  function ensure() {
    if (cv) return;
    cv = document.createElement('canvas'); cv.className = 'fxcv'; document.body.appendChild(cv);
    c = cv.getContext('2d'); size(); window.addEventListener('resize', size);
  }
  function size() { if (!cv) return; const d = Math.min(2, window.devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; c.setTransform(d, 0, 0, d, 0, 0); }
  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    c.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => (p.t += dt) < p.life);
    for (const p of parts) {
      p.vy += p.g * dt; p.vx *= p.drag; p.vy *= p.drag; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      const a = Math.min(1, (p.life - p.t) / .4);
      c.save(); c.globalAlpha = a; c.translate(p.x, p.y); c.rotate(p.r);
      if (p.k === 'paper') { c.fillStyle = p.col; c.scale(1, Math.cos(p.t * p.flip)); c.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); }
      else if (p.k === 'star') { star(c, p.s, p.col); }
      else if (p.k === 'leaf') { c.fillStyle = p.col; c.beginPath(); c.moveTo(0, -p.s); c.quadraticCurveTo(p.s * .6, 0, 0, p.s); c.quadraticCurveTo(-p.s * .6, 0, 0, -p.s); c.fill(); }
      else if (p.k === 'puff') { c.fillStyle = p.col; c.globalAlpha = a * .6; c.beginPath(); c.arc(0, 0, p.s * (1 + p.t * 1.6), 0, 7); c.fill(); }
      else if (p.k === 'text') { c.font = `900 ${p.s}px "BIZ UDPGothic",sans-serif`; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#fff'; c.strokeText(p.txt, 0, 0); c.fillStyle = p.col; c.fillText(p.txt, 0, 0); }
      c.restore();
    }
    if (parts.length) raf = requestAnimationFrame(loop); else { raf = 0; c.clearRect(0, 0, innerWidth, innerHeight); }
  }
  function star(c, s, col) {
    c.fillStyle = col; c.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? s * .42 : s, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.closePath(); c.fill();
  }
  function add(p) {
    ensure();
    parts.push(Object.assign({ t: 0, life: 2, vx: 0, vy: 0, g: 0, drag: 1, r: 0, vr: 0, s: 8, col: '#fff', flip: 8 }, p));
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  const COLS = ['#E9A92A', '#D2412F', '#3F8A3A', '#2F6DB3', '#F4A6BE', '#F2D14A', '#8FC9E8'];
  function confetti(n, o) {
    o = o || {};
    if (RM) n = Math.round(n / 4);
    const W = innerWidth;
    for (let i = 0; i < n; i++) {
      if (o.burst) {
        const a = Math.random() * Math.PI * 2, sp = 200 + Math.random() * 520;
        add({ k: Math.random() < .25 ? 'star' : 'paper', x: o.x, y: o.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 200, g: 700, drag: .985, vr: (Math.random() - .5) * 12, s: 6 + Math.random() * 7, col: (o.cols || COLS)[i % (o.cols || COLS).length], life: 1.8 + Math.random() * 1.4, flip: 6 + Math.random() * 8 });
      } else {
        add({ k: 'paper', x: Math.random() * W, y: -20 - Math.random() * 200, vx: (Math.random() - .5) * 80, vy: 80 + Math.random() * 160, g: 60, drag: .995, vr: (Math.random() - .5) * 8, s: 7 + Math.random() * 7, col: (o.cols || COLS)[i % (o.cols || COLS).length], life: 3.5 + Math.random() * 2, flip: 5 + Math.random() * 7 });
      }
    }
  }
  function sparkle(x, y, n, col) {
    n = RM ? 4 : (n || 16);
    for (let i = 0; i < n; i++) { const a = Math.random() * 7, sp = 80 + Math.random() * 260; add({ k: 'star', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 120, drag: .95, vr: 4, s: 4 + Math.random() * 7, col: col || (i % 2 ? '#FFE27A' : '#fff'), life: .8 + Math.random() * .7 }); }
  }
  function leaves(x, y, n, col) {
    for (let i = 0; i < (RM ? 3 : n || 14); i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, sp = 120 + Math.random() * 260; add({ k: 'leaf', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 500, drag: .97, vr: (Math.random() - .5) * 14, s: 5 + Math.random() * 5, col: col || (i % 2 ? '#5FA040' : '#8CC65A'), life: 1.2 + Math.random() * .6 }); }
  }
  function puffs(x, y, n, col) {
    for (let i = 0; i < (RM ? 3 : n || 10); i++) { const a = Math.random() * 7, sp = 40 + Math.random() * 140; add({ k: 'puff', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, drag: .93, s: 10 + Math.random() * 14, col: col || '#fff', life: .9 + Math.random() * .6 }); }
  }
  function floatText(x, y, txt, col, size) { add({ k: 'text', x, y, vy: -90, drag: .97, txt, col: col || '#D2412F', s: size || 26, life: 1.2 }); }
  function center(el) { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }

  /* ---------- 画面の ゆれ・フラッシュ・ハンコ・大文字 ---------- */
  function shake(el, power) {
    if (RM || !el) return;
    el.style.setProperty('--sh', (power || 8) + 'px');
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    setTimeout(() => el.classList.remove('shake'), 500);
  }
  function flash(col, ms) {
    if (RM) return;
    const o = document.createElement('div'); o.className = 'fxflash'; o.style.background = col || '#fff';
    o.style.animationDuration = (ms || 350) + 'ms'; document.body.appendChild(o); setTimeout(() => o.remove(), (ms || 350) + 50);
  }
  // 大きな文字が バーンと 出る（ms 後に 消える）
  function banner(html, cls, ms) {
    const o = document.createElement('div'); o.className = 'fxbanner ' + (cls || ''); o.innerHTML = `<div>${html}</div>`;
    document.body.appendChild(o); setTimeout(() => o.classList.add('out'), ms || 1100); setTimeout(() => o.remove(), (ms || 1100) + 400);
    return o;
  }
  // 先生の ハンコ（要素の 上に おす）
  function stamp(host, html, cls) {
    if (!host) return;
    const s = document.createElement('div'); s.className = 'fxstamp ' + (cls || ''); s.innerHTML = html;
    host.appendChild(s); sfx('stamp'); shake(host, 5); return s;
  }

  window.FX = { sfx, setMute, isMuted: () => muted, setBgm, isBgm: () => bgmOn, confetti, sparkle, leaves, puffs, floatText, center, shake, flash, banner, stamp, RM };
})();
