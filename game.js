/* 雑草研究所 — 本体 */
(function () {
  'use strict';
  const $app = document.getElementById('app');
  // アプリ版の広告と買い切り。ウェブには window.APP_STORE が無いので、どれも何もしない。
  const INAPP = () => !!window.APP_STORE;
  const adBreak = () => window.APP_STORE ? window.APP_STORE.next() : Promise.resolve(false);
  const adShop = () => { if (window.APP_STORE) window.APP_STORE.open(); };
  // つづきから（1日の はじめで 保存）
  const LS_RUN = 'kusagusuri_run';
  const saveRun = () => { try { localStorage.setItem(LS_RUN, JSON.stringify({ day: S.day, plan: S.plan, results: S.results })); } catch (e) { } };
  const loadRun = () => { try { const r = JSON.parse(localStorage.getItem(LS_RUN) || 'null'); return r && Array.isArray(r.plan) && r.day >= 0 && r.day <= 3 ? r : null; } catch (e) { return null; } };
  const clearRun = () => { try { localStorage.removeItem(LS_RUN); } catch (e) { } };
  const W = 400, TOP = 104;
  let H = 560, BOTTOM = 546;
  const FIELD_SEC = 50, BAG_MAX = 10;
  const LS_BEST = 'kusagusuri_best', LS_ZK = 'kusagusuri_zukan';
  const KN = { souma: 'ソウマ', hina: 'ヒナ', momo: 'モモ', yoso: 'よその家の おばあちゃん' };

  const S = { day: 0, plan: [], bag: [], results: [], pi: 0, f: null, sel: null };
  let zukan = new Set();
  try { zukan = new Set(JSON.parse(localStorage.getItem(LS_ZK) || '[]')); } catch (e) { }
  const saveZukan = () => { try { localStorage.setItem(LS_ZK, JSON.stringify([...zukan])); } catch (e) { } };
  const getBest = () => { try { return JSON.parse(localStorage.getItem(LS_BEST) || 'null'); } catch (e) { return null; } };

  /* ---------- 統計（実際の カレンダーで 1〜6月 / 7〜12月 ごと） ---------- */
  const LS_ST = 'kusagusuri_stats';
  let ST = { periods: {}, awards: [] }, fakeNow = null;
  try { ST = Object.assign(ST, JSON.parse(localStorage.getItem(LS_ST) || '{}')); } catch (e) { }
  const saveST = () => { try { localStorage.setItem(LS_ST, JSON.stringify(ST)); } catch (e) { } };
  const today = () => fakeNow ? new Date(fakeNow) : new Date();
  const pKey = d => `${d.getFullYear()}-${d.getMonth() < 6 ? 1 : 2}`;
  const pLabel = k => { const [y, h] = k.split('-'); return h === '1' ? `${y}年 1月〜6月` : `${y}年 7月〜12月`; };
  const pEnd = k => { const [y, h] = k.split('-'); return h === '1' ? new Date(+y, 6, 1) : new Date(+y + 1, 0, 1); };
  function cur() { const k = pKey(today()); return ST.periods[k] || (ST.periods[k] = { plays: 0, deliv: 0, sum: 0, act: 0, A: 0, D: 0, ev: {}, healed: {}, meiwaku: {} }); }
  function stat(k, n) { const p = cur(); p.ev[k] = (p.ev[k] || 0) + (n || 1); saveST(); }
  function shogoFor(p) {
    const e = k => p.ev[k] || 0, avg = p.deliv ? p.sum / p.deliv : 0, act = p.deliv ? p.act / p.deliv : 0;
    const h = Object.values(p.healed).reduce((a, b) => a + b, 0), m = Object.values(p.meiwaku).reduce((a, b) => a + b, 0) + e('scold');
    const hits = SHOGO.filter(t => t.f(p, e, avg, act, h, m));
    return { main: hits[0] || null, all: hits, avg, act, h, m, e };
  }
  // 終わった 期間に まだ 称号が なければ つける
  function checkAwards() {
    const now = pKey(today()), got = [];
    Object.keys(ST.periods).sort().forEach(k => {
      if (k >= now || ST.awards.some(a => a.k === k)) return;
      const r = shogoFor(ST.periods[k]); if (!r.main) return;
      const a = { k, id: r.main.id, sub: r.all.slice(1).map(t => t.id) }; ST.awards.push(a); got.push(a);
    });
    if (got.length) saveST();
    return got;
  }

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const P = id => PATIENTS[id];
  const face = (id, ex) => ART.portrait(id, ex);

  function screen(html, cls) {
    stopLoop();
    $app.innerHTML = `<div class="scr ${cls || ''}">${html}</div>`;
    $app.scrollTop = 0;
    return $app.firstElementChild;
  }

  /* ================= タイトル ================= */
  function title() {
    const best = getBest();
    screen(`<div class="scroll center">
      <div class="kicker">2年3組　なつやすみの 自由研究</div>
      <h1 class="tt">${[...'雑草研究所'].map((ch, i) => `<span style="--i:${i}">${ch}</span>`).join('')}</h1>
      <p class="sub">〜なおった（と 言っている）〜</p>
      <div class="trio">
        ${['souma', 'hina', 'momo'].map(k => `<figure>${face(k, 'smile')}<figcaption>${KN[k]}</figcaption></figure>`).join('')}
      </div>
      <div class="howto">
        <ol>
          <li>町の人の なやみを きく（1日 2人）</li>
          <li>野原で 草を とる。<b>行きたい ところを タップ</b>すると 3人で あるく</li>
          <li>ひみつ基地で 草を まぜて、くすりを 作る</li>
          <li>とどけると おとなは みんな「なおった」と 言う。<b>でも ほんとうは…？</b></li>
        </ol>
        <p class="safe">ほんものの 草は 口に 入れないでね。毒の 草も あるよ。</p>
      </div>
      ${loadRun() ? `<button class="btn" data-act="resume">つづきから（${DAYS[loadRun().day].name}）</button><div><button class="btn ghost" data-act="start">さいしょから</button></div>` : '<button class="btn" data-act="start">はじめる</button>'}
      <div><button class="btn ghost" data-act="zukan">ヒナの 草ずかん（${zukan.size}/${WEED_ORDER.length}）</button></div>
      <div><button class="btn ghost" data-act="stats">📒 研究きろく と 称号${ST.awards.length ? `（${ST.awards.length}こ）` : ''}</button></div>
      ${INAPP() ? '<div><button class="btn ghost" data-act="shop">広告を消す</button></div>' : ''}
      <div><button class="btn ghost" data-act="mute">${FX.isMuted() ? '🔇 おと：なし' : '🔊 おと：あり'}</button>${FX.isMuted() ? '' : `<button class="btn ghost" data-act="bgm">${FX.isBgm() ? '🎵 BGM：あり' : '🎵 BGM：なし'}</button>`}</div>
      ${/github\.io$/.test(location.hostname) ? '<p class="best"><a href="privacy.html">プライバシーポリシー</a></p>' : ''}
      ${best ? `<p class="best">さいこう記録：ほんとに効いた度 <b>${best.score}</b>　「${best.title}」</p>` : ''}
    </div>`, 'title');
    const el = $app.querySelector('.title');
    const na = checkAwards();
    if (na.length) setTimeout(() => awardShow(na[na.length - 1]), 400);
    for (let i = 0; i < 9; i++) { const lf = document.createElement('i'); lf.className = 'fleaf'; lf.style.cssText = `left:${Math.random() * 100}%;animation-delay:${-Math.random() * 9}s;animation-duration:${7 + Math.random() * 5}s;--h:${Math.round(Math.random() * 60 + 80)}`; el.appendChild(lf); }
  }

  function awardShow(a) {
    const t = SHOGO.find(x => x.id === a.id);
    const o = document.createElement('div'); o.className = 'ovl brew';
    o.innerHTML = `<div class="bwrap"><div class="rays"></div><div class="bres award">
      <small>${pLabel(a.k)} の 称号</small><b class="mname">${t.t}</b><p>${t.d}</p>
      ${a.sub.length ? `<p class="subs">ほかにも：${a.sub.map(id => SHOGO.find(x => x.id === id).t).join('、')}</p>` : ''}
      <div class="trio">${['souma', 'hina', 'momo'].map(k => `<figure>${face(k, 'wow')}</figure>`).join('')}</div>
      <em>タップで とじる</em></div></div>`;
    document.body.appendChild(o);
    FX.sfx('drum'); setTimeout(() => { FX.sfx('cymbal'); FX.sfx('fanfare'); FX.flash('#FFF6C8', 400); FX.confetti(120); }, 1300);
    o.addEventListener('click', () => o.remove());
  }

  function statsScreen() {
    const k = pKey(today()), p = cur(), r = shogoFor(p);
    const days = Math.ceil((pEnd(k) - today()) / 864e5);
    const rank = (obj, extra) => {
      const rows = Object.entries(obj).filter(([, n]) => n > 0).map(([id, n]) => ({ who: P(id).who, name: P(id).name, n }));
      if (extra) rows.push(...extra.filter(x => x.n > 0));
      rows.sort((a, b) => b.n - a.n);
      return rows.length ? rows.map(x => `<div class="rk"><span class="rf">${face(x.who, x.ex || 'smile')}</span><b>${x.name}</b><i>${x.n}回</i></div>`).join('') : '<p class="ph">まだ いない</p>';
    };
    const EV = [['scold', 'よその家の おばあちゃんに おこられた'], ['stink', 'くさい くすりを とどけた'], ['bee', 'ハチで 草を おとしかけた'], ['poop', '犬の ふんを ふんだ'], ['shibu', 'しぶガキを かじった'], ['steal', 'だまって とった 実（あとで あやまった）'], ['given', '「ください」で もらった 実'], ['bug', 'つかまえた 虫（にがした）'], ['yotsuba', '見つけた 四つ葉'], ['poison', '毒の 草で ストップ'], ['weeds', 'とった 草・虫・実']];
    const got = new Set(ST.awards.flatMap(a => [a.id]));
    screen(`<div class="scroll stats">
      <div class="head"><button class="btn ghost back" data-act="title">← もどる</button><h2>研究きろく</h2></div>
      <div class="pbox"><small>いまの 期間</small><b>${pLabel(k)}</b><span>あと ${days}日で 称号が きまる</span></div>
      <div class="big3">
        <div><small>はっぴょう会</small><b>${p.plays}<i>回</i></b></div>
        <div><small>なおした</small><b>${r.h}<i>回</i></b></div>
        <div><small>めいわく</small><b class="bad">${r.m}<i>回</i></b></div>
      </div>
      <div class="titlebox"><small>このままだと…</small><b>${r.main ? r.main.t : '（まだ なし）'}</b><p>${r.main ? r.main.d : 'はっぴょう会を 1回 やると 称号が つくよ。'}</p></div>
      <h3>なおした 人 ランキング</h3><div class="rks">${rank(p.healed)}</div>
      <h3>めいわくを かけた 人 ランキング</h3><div class="rks bad">${rank(p.meiwaku, [{ who: 'yoso', name: 'よその家の おばあちゃん', n: r.e('scold'), ex: 'angry' }])}</div>
      <h3>できごと</h3><table class="rt ev"><tbody>${EV.map(([key, lab]) => `<tr><td>${lab}</td><td class="n">${r.e(key)}</td></tr>`).join('')}</tbody></table>
      <p class="lead small">なおした＝効いた度 50 以上。めいわく＝くさい くすりや、ぜんぜん 効かない くすりを とどけた 回数（おばあちゃんに おこられた 回数も 入る）。</p>
      <h3>称号 コレクション（${got.size}/${SHOGO.length}）</h3>
      <div class="shl">${SHOGO.map(t => { const a = ST.awards.filter(x => x.id === t.id); return a.length ? `<div class="sh on"><b>${t.t}</b><p>${t.d}</p><small>${a.map(x => pLabel(x.k)).join('・')}</small></div>` : `<div class="sh"><b>？？？</b><p>ヒント：${t.hint}</p></div>`; }).join('')}</div>
    </div>`, 'statscr');
  }

  function zukanScreen() {
    screen(`<div class="scroll">
      <div class="head"><button class="btn ghost back" data-act="title">← もどる</button><h2>ヒナの 草ずかん（${zukan.size}/${WEED_ORDER.length}）</h2></div>
      <p class="lead">野原で とった 草が のる。名前の いみや 言い伝えは ほんとうの 話。効き目は 2年生の りくつ。</p>
      <div class="zk">${WEED_ORDER.map(k => {
        const w = WEEDS[k], got = zukan.has(k);
        return `<div class="zki ${got ? '' : 'no'}"><canvas class="zkc" data-k="${k}" width="56" height="56"></canvas>
          <div><b>${got ? w.name : '？？？'}</b>${w.poison && got ? '<span class="tagp">毒</span>' : ''}${w.bug && got ? '<span class="tagp bug">虫</span>' : ''}${w.fruit && got ? '<span class="tagp fr">よその家</span>' : ''}<p>${got ? w.note : 'まだ 見つけて いない'}</p></div></div>`;
      }).join('')}</div>
    </div>`, 'zukan');
    document.querySelectorAll('.zkc').forEach(cv => {
      const c = cv.getContext('2d'); const k = cv.dataset.k;
      const dpr = window.devicePixelRatio || 1; cv.width = 56 * dpr; cv.height = 56 * dpr; cv.style.width = '56px'; cv.style.height = '56px';
      c.setTransform(dpr * 1.6, 0, 0, dpr * 1.6, 0, 0);
      if (!zukan.has(k)) { c.globalAlpha = .25; c.filter = 'grayscale(1) brightness(.4)'; }
      drawWeed(c, k, 17.5, 26, 0);
    });
  }

  /* ================= はじまり ================= */
  function start() {
    const order = shuffle(PAT_POOL);
    S.plan = [0, 1, 2, 3].map(d => [order[d * 2], order[d * 2 + 1]]);
    S.day = 0; S.bag = []; S.results = []; S.pi = 0;
    prologue();
  }

  function talkRow(who, text, ex) {
    return `<div class="talk ${who}"><div class="tf">${face(who, ex || 'n')}</div><div class="tb"><span class="tn">${KN[who] || ''}</span>${text}</div></div>`;
  }

  function prologue() {
    screen(`<div class="scroll">
      <div class="kicker center">7月25日（月）　ひみつ基地（だんボール）</div>
      <div class="talks">
        ${talkRow('hina', '自由研究、決めた。「草で くすりを 作って、町の みんなを なおす」！', 'smile')}
        ${talkRow('souma', 'いいじゃん！ 作ったら のませようぜ！', 'wow')}
        ${talkRow('hina', 'のませない！！ 草ぐすりは ぬったり かいだり する だけ。のむのは お医者さんの くすりだけ！', 'shock')}
        ${talkRow('momo', 'モモは おまじない たんとう〜', 'smile')}
        ${talkRow('hina', '月曜から 木曜まで、1日 2人。金曜に はっぴょう会だよ。', 'n')}
      </div>
      <div class="center"><button class="btn" data-act="dayintro">月曜日へ</button></div>
    </div>`);
  }

  function dayIntro() {
    const d = DAYS[S.day], ids = S.plan[S.day];
    S.bag = []; S.pi = 0; saveRun();
    screen(`<div class="scroll">
      <div class="dayhead"><span class="dn">${d.name}</span><span class="dp">きょうの 野原：${d.place}</span></div>
      <h2>きょうの おきゃくさん</h2>
      <div class="pts">${ids.map(id => `<div class="pt">${face(P(id).who, id === 'souma' ? 'cry' : 'sad')}<div><b>${P(id).name}</b><span>「${P(id).ail}」</span></div></div>`).join('')}</div>
      ${ids.includes('souma') ? talkRow('souma', 'さっき 土手で ころんだ…おれも おきゃくさん…', 'cry') : ''}
      ${talkRow('hina', `2人ぶんの 草を とってこよう。ふくろは ${BAG_MAX}本まで。夕方 5時の チャイムで おしまい。`, 'n')}
      <div class="center"><button class="btn" data-act="field">野原へ いく</button></div>
    </div>`);
    FX.sfx('whoosh'); FX.banner(`<small>${d.place}</small>${d.name}`, 'day', 900);
  }

  /* ================= 野原（アクション） ================= */
  let raf = 0, lastT = 0, canvas = null, ctx = null;
  function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

  function spawnField() {
    const d = DAYS[S.day], ids = S.plan[S.day];
    const f = {
      t: 0, dur: FIELD_SEC, theme: d.theme, over: false,
      lead: { x: 200, y: BOTTOM - 40 }, tgt: null, trail: [], keys: {},
      weeds: [], bees: [], nest: null, poops: [], stun: 0, panic: 0, panicTo: null, beeCd: 0,
      souma: { away: 0, x: 0, y: 0, tx: 0, ty: 0 }, nextSouma: rnd(9, 14),
      pops: [], nextTalk: 2.5, tufts: [], sensei: ids.includes('sensei'), walk: 0
    };
    for (let i = 0; i < 40; i++) f.trail.push({ x: 200, y: BOTTOM - 40 + i * 1.4 });
    const want = [];
    ids.forEach(id => { P(id).key.forEach(k => { want.push(k, k); }); });
    while (want.length < Math.round(26 * H / 560)) want.push(pick(COMMON));
    // よその家の 庭（カキと ミカンの 木）
    const yl = Math.random() < .5, yw = 150, yh = 122;
    f.yard = { x0: yl ? 0 : W - yw, y0: TOP - 4, w: yw, h: yh, left: yl };
    f.trees = [
      { k: 'kaki', x: f.yard.x0 + (yl ? 40 : 52), y: f.yard.y0 + 92, left: 3, cd: 0, shake: 0 },
      { k: 'mikan', x: f.yard.x0 + (yl ? 104 : 116), y: f.yard.y0 + 96, left: 3, cd: 0, shake: 0 }
    ];
    f.heat = .3; f.allowed = false; f.yosoT = 0; S.stealDay = 0;
    const occupied = [{ x: 200, y: BOTTOM - 40, r: 50 }, { x: f.yard.x0 + yw / 2, y: f.yard.y0 + yh / 2, r: 92 }];
    const place = (r) => {
      for (let n = 0; n < 200; n++) {
        const p = { x: rnd(24, W - 24), y: rnd(TOP + 18, BOTTOM - 14) };
        if (occupied.every(o => Math.hypot(o.x - p.x, o.y - p.y) > (o.r + r))) { occupied.push({ x: p.x, y: p.y, r }); return p; }
      }
      return { x: rnd(24, W - 24), y: rnd(TOP + 18, BOTTOM - 14) };
    };
    // ハチの巣（木）
    const np = place(56); f.nest = { x: np.x, y: np.y };
    f.bees = [0, 1].map(i => ({ a: i * Math.PI, r: 50, x: np.x, y: np.y, sp: rnd(1.4, 2.0) * (i ? -1 : 1) }));
    want.forEach(k => { const p = place(13); f.weeds.push({ k, x: p.x, y: p.y, got: false, warned: false, sway: rnd(0, 6) }); });
    for (let i = 0; i < 3; i++) { const p = place(16); f.weeds.push({ k: 'yamagobo', x: p.x, y: p.y, got: false, warned: false, sway: rnd(0, 6) }); }
    for (let i = 0; i < 3; i++) { const p = place(14); f.poops.push({ x: p.x, y: p.y, hit: false }); }
    BUGS.forEach(k => { for (let i = 0; i < 2; i++) { const p = place(13); f.weeds.push({ k, x: p.x, y: p.y, got: false, bug: true, sway: rnd(0, 6), a: rnd(0, 7), hops: 0, hopT: 0, flee: 0, flyT: 0, rolled: 0 }); } });
    for (let i = 0; i < Math.round(H / 5); i++) f.tufts.push({ x: rnd(0, W), y: rnd(TOP - 4, H), s: rnd(.7, 1.3) });
    return f;
  }

  function field() {
    S.f = null;
    const d = DAYS[S.day];
    const el = screen(`
      <div class="bar"><span class="day">${d.name}</span><span class="place">${d.place}</span><span class="clock" id="clock">1:00</span><span class="bagc" id="bagc">ふくろ 0/${BAG_MAX}</span></div>
      <div class="fwrap" id="fwrap"><canvas id="cv"></canvas><div class="bubble" id="bubble"></div></div>
      <div class="bagrow" id="bagrow"><span class="empty">いく方を タップ（長おしで ついてくる）。草に ふれると とれる</span></div>
      <div class="fbtm"><span class="who">${S.plan[S.day].map(id => `<i>${P(id).name}：${P(id).ail}</i>`).join('')}</span><button class="btn sm" data-act="endfield">基地へ もどる</button></div>`, 'fieldscr');
    canvas = el.querySelector('#cv'); ctx = canvas.getContext('2d');
    const wr = el.querySelector('#fwrap');
    H = clamp(Math.round(W * wr.clientHeight / Math.max(1, wr.clientWidth)), 500, 760); BOTTOM = H - 18;
    S.f = spawnField();
    fitCanvas();
    const toLocal = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
    let down = false;
    canvas.addEventListener('pointerdown', e => { down = true; S.f.tgt = toLocal(e); canvas.setPointerCapture(e.pointerId); e.preventDefault(); });
    canvas.addEventListener('pointermove', e => { if (down) S.f.tgt = toLocal(e); });
    canvas.addEventListener('pointerup', () => { down = false; });
    canvas.addEventListener('pointercancel', () => { down = false; });
    say('hina', 'あの へんの 草、見に いこう！');
    renderBag();
    FX.banner('よーい、スタート！', 'go', 700); FX.sfx('fanfare');
    lastT = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
      update(dt); draw();
      if (S.f && !S.f.over) raf = requestAnimationFrame(loop); else raf = 0;
    };
    raf = requestAnimationFrame(loop);
  }

  function fitCanvas() {
    if (!canvas) return;
    const wrap = document.getElementById('fwrap'); if (!wrap) return;
    const bw = wrap.clientWidth, bh = wrap.clientHeight;
    let w = bw, h = bw * H / W;
    if (h > bh) { h = bh; w = bh * W / H; }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', () => { fitCanvas(); if (S.f && !raf) draw(); });

  let bubbleT = 0;
  function say(who, text, dur, ex) {
    const b = document.getElementById('bubble'); if (!b) return;
    b.innerHTML = `<span class="bf">${face(who, ex || (who === 'momo' && /こわ|いた|うえ/.test(text) ? 'cry' : (/！/.test(text) ? 'wow' : 'n')))}</span><span class="bt"><b>${KN[who]}</b>${text}</span>`;
    b.classList.add('on');
    bubbleT = dur || 2.4;
  }

  // 野原の 座標 → 画面の 座標
  function scr(x, y) { const r = canvas.getBoundingClientRect(); return { x: r.left + x / W * r.width, y: r.top + y / H * r.height }; }
  const fwrap = () => document.getElementById('fwrap');

  function addBag(k, x, y, who) {
    const f = S.f;
    if (S.bag.length >= BAG_MAX) { if (!f.fullSaid) { say('hina', 'ふくろ いっぱい！ 基地へ もどろう'); f.fullSaid = true; } return false; }
    S.bag.push(k); zukan.add(k); saveZukan(); stat('weeds');
    f.pops.push({ x, y, t: 0, text: WEEDS[k].name, col: '#2F5E1E' });
    f.combo = f.t - (f.lastPick ?? -9) < 2.2 ? (f.combo || 1) + 1 : 1; f.lastPick = f.t;
    const sp = scr(x, y);
    FX.leaves(sp.x, sp.y, 12, WEEDS[k].col); FX.sfx('pick', f.combo - 1);
    if (f.combo >= 3) FX.floatText(sp.x, sp.y - 40, `${f.combo}れんぞく！`, '#E07A12', 18 + Math.min(f.combo, 8) * 2);
    renderBag();
    const chips = document.querySelectorAll('#bagrow .chip'); chips.forEach(ch => { if (ch.textContent.startsWith(WEEDS[k].name)) { ch.classList.remove('bump'); void ch.offsetWidth; ch.classList.add('bump'); } });
    const bc = document.getElementById('bagc'); if (bc) { bc.classList.remove('bump'); void bc.offsetWidth; bc.classList.add('bump'); }
    if (S.bag.length >= BAG_MAX) { say('hina', 'ふくろ いっぱい！ 基地へ もどろう'); f.fullSaid = true; document.querySelector('[data-act=endfield]')?.classList.add('pulse'); }
    return true;
  }

  function renderBag() {
    const row = document.getElementById('bagrow'); const c = document.getElementById('bagc');
    if (c) c.textContent = `ふくろ ${S.bag.length}/${BAG_MAX}`;
    if (!row || !S.bag.length) return;
    const g = {}; S.bag.forEach(k => g[k] = (g[k] || 0) + 1);
    row.innerHTML = Object.keys(g).map(k => `<span class="chip"><i style="background:${WEEDS[k].col}"></i>${WEEDS[k].name}${g[k] > 1 ? `<b>×${g[k]}</b>` : ''}</span>`).join('');
  }

  function update(dt) {
    const f = S.f; if (!f || f.over) return;
    f.t += dt;
    if (bubbleT > 0) { bubbleT -= dt; if (bubbleT <= 0) document.getElementById('bubble')?.classList.remove('on'); }
    const clock = document.getElementById('clock');
    if (clock) { const m = Math.floor(13 * 60 + f.t / f.dur * 240); clock.textContent = `${Math.floor(m / 60) - 12}:${String(m % 60).padStart(2, '0')}`; clock.classList.toggle('late', f.t > f.dur - 10); }
    if (f.t > f.dur - 10) { const sec = Math.ceil(f.dur - f.t); if (sec !== f.lastSec) { f.lastSec = sec; FX.sfx('tick'); if (sec <= 5) FX.floatText(innerWidth / 2, scr(0, H * .45).y, String(sec), '#D2412F', 54); } }
    if (f.t >= f.dur) { endField(true); return; }

    const L = f.lead;
    let moving = false;
    if (f.stun > 0) f.stun -= dt;
    else if (f.panic > 0) {
      f.panic -= dt;
      const a = Math.atan2(f.panicTo.y - L.y, f.panicTo.x - L.x);
      L.x += Math.cos(a) * 230 * dt; L.y += Math.sin(a) * 230 * dt; moving = true;
    } else {
      let vx = 0, vy = 0;
      if (f.keys.ArrowLeft) vx -= 1; if (f.keys.ArrowRight) vx += 1; if (f.keys.ArrowUp) vy -= 1; if (f.keys.ArrowDown) vy += 1;
      if (vx || vy) { f.tgt = null; const n = Math.hypot(vx, vy); L.x += vx / n * 135 * dt; L.y += vy / n * 135 * dt; moving = true; }
      else if (f.tgt) {
        const dx = f.tgt.x - L.x, dy = f.tgt.y - L.y, d = Math.hypot(dx, dy);
        if (d < 3) f.tgt = null; else { const s = Math.min(d, 135 * dt); L.x += dx / d * s; L.y += dy / d * s; moving = true; }
      }
    }
    L.x = clamp(L.x, 14, W - 14); L.y = clamp(L.y, TOP + 8, BOTTOM);
    if (moving) f.walk += dt * 10;
    const last = f.trail[0];
    if (Math.hypot(last.x - L.x, last.y - L.y) > 1.5) { f.trail.unshift({ x: L.x, y: L.y }); if (f.trail.length > 80) f.trail.pop(); }

    // 虫の うごき
    for (const w of f.weeds) {
      if (w.got || !w.bug) continue;
      const d = Math.hypot(w.x - L.x, w.y - L.y);
      if (w.k === 'dangomushi') {
        if (d < 40) w.rolled = 1.2;
        if (w.rolled > 0) w.rolled -= dt;
        else { if (Math.random() < dt * .5) w.a += rnd(-1.5, 1.5); w.x = clamp(w.x + Math.cos(w.a) * 9 * dt, 16, W - 16); w.y = clamp(w.y + Math.sin(w.a) * 9 * dt, TOP + 14, BOTTOM - 8); }
      } else if (w.k === 'tentou') {
        if (w.flyT > 0) { w.flyT -= dt; const k = 1 - w.flyT / .9; w.x = w.fx + (w.tx - w.fx) * k; w.y = w.fy + (w.ty - w.fy) * k; }
        else if (d < 32 && !w.near) { w.near = true; if (w.flee < 2 && Math.random() < .6) { w.flee++; w.flyT = .9; w.fx = w.x; w.fy = w.y; w.tx = clamp(w.x + rnd(-120, 120), 20, W - 20); w.ty = clamp(w.y + rnd(-120, 120), TOP + 16, BOTTOM - 10); say('momo', 'あっ、とんでった〜', 1.6); } }
        else if (d > 50) w.near = false;
      } else if (w.k === 'batta') {
        if (w.hopT > 0) { w.hopT -= dt; const k = 1 - w.hopT / .35; w.x = w.fx + (w.tx - w.fx) * k; w.y = w.fy + (w.ty - w.fy) * k; }
        else if (d < 46 && w.hops < 3) { w.hops++; w.hopT = .35; w.fx = w.x; w.fy = w.y; const a = Math.atan2(w.y - L.y, w.x - L.x) + rnd(-.6, .6); w.tx = clamp(w.x + Math.cos(a) * 75, 16, W - 16); w.ty = clamp(w.y + Math.sin(a) * 75, TOP + 14, BOTTOM - 8); if (w.hops === 3) setTimeout(() => say('souma', 'バッタ つかれてる！ いまだ！', 1.6), 300); }
      }
    }
    // よその家の 木
    if (f.yosoT > 0) f.yosoT -= dt;
    for (const tr of f.trees) {
      if (tr.cd > 0) tr.cd -= dt; if (tr.shake > 0) tr.shake -= dt;
      if (tr.left <= 0 || tr.cd > 0 || f.stun > 0 || S.bag.length >= BAG_MAX) continue;
      if (Math.hypot(tr.x - L.x, tr.y - 10 - L.y) < 28) pickFruit(tr);
    }
    // 草をとる・毒の草
    for (const w of f.weeds) {
      if (w.got) continue;
      const d = Math.hypot(w.x - L.x, w.y - L.y);
      if (w.bug && (w.flyT > 0 || w.hopT > 0)) continue;
      if (w.k === 'yamagobo') {
        if (d < 24 && !w.warned) {
          w.warned = true; f.stun = 1.4; stat('poison'); f.tgt = null; zukan.add('yamagobo'); saveZukan();
          const a = Math.atan2(L.y - w.y, L.x - w.x); L.x += Math.cos(a) * 16; L.y += Math.sin(a) * 16;
          say('hina', 'ストップ！！ それ ヨウシュヤマゴボウ。毒だよ、さわっちゃ ダメ！', 2.8);
          FX.flash('rgba(210,40,30,.55)', 380); FX.shake(fwrap(), 10); FX.sfx('stop'); FX.banner('✋ ストップ！！', 'red', 800);
          f.pops.push({ x: w.x, y: w.y - 16, t: 0, text: '毒！', col: '#B3261E' });
        }
        continue;
      }
      if (d < 17 && S.bag.length < BAG_MAX) {
        let k = w.k;
        if (k === 'shirotsume' && Math.random() < (f.sensei ? 0.34 : 0.2)) { k = 'yotsuba'; setTimeout(() => say('momo', 'よつば！！ 四つ葉 あった！！', 2.4), 10); const sp = scr(w.x, w.y); FX.flash('#FFF3A0', 450); FX.sparkle(sp.x, sp.y, 34); FX.confetti(40, { burst: true, x: sp.x, y: sp.y, cols: ['#3C9A4A', '#FFE27A', '#fff', '#8CC65A'] }); FX.banner('🍀 四つ葉！！', 'gold', 1100); setTimeout(() => FX.sfx('rare'), 60); }
        if (addBag(k, w.x, w.y)) { w.got = true; if (w.bug) { stat('bug'); if (k === 'dangomushi') stat('dango'); } if (k === 'yotsuba') stat('yotsuba'); if (k === 'onamomi') stat('onamomi'); }
      } else if (d < 17 && !f.fullSaid) addBag(w.k, w.x, w.y);
    }
    // ふん
    for (const p of f.poops) {
      if (!p.hit && Math.hypot(p.x - L.x, p.y - L.y) < 13) {
        p.hit = true; f.stun = 1.2; f.tgt = null; stat('poop');
        say('souma', 'あーっ！ ヒナ、犬の ふん ふんだー！', 2.4);
        { const sp = scr(p.x, p.y); FX.puffs(sp.x, sp.y, 12, '#A2825A'); FX.floatText(sp.x, sp.y - 30, 'ぐにっ', '#6B4A2A', 30); }
        FX.shake(fwrap(), 7); FX.sfx('boing');
        f.pops.push({ x: p.x, y: p.y - 14, t: 0, text: 'ぐにっ', col: '#6B4A2A' });
      }
    }
    // ハチ
    f.beeCd -= dt;
    for (const b of f.bees) {
      b.a += b.sp * dt; b.r = 46 + Math.sin(f.t * 1.3 + b.sp) * 18;
      b.x = f.nest.x + Math.cos(b.a) * b.r; b.y = f.nest.y + 8 + Math.sin(b.a) * b.r * .7;
      if (f.beeCd <= 0 && f.panic <= 0 && Math.hypot(b.x - L.x, b.y - L.y) < 18) {
        f.beeCd = 2.6; f.panic = 0.9; f.tgt = null;
        const a = Math.atan2(L.y - f.nest.y, L.x - f.nest.x);
        f.panicTo = { x: clamp(L.x + Math.cos(a) * 200, 20, W - 20), y: clamp(L.y + Math.sin(a) * 200, TOP + 10, BOTTOM) };
        let lost = '';
        stat('bee');
        if (S.bag.length) { const i = Math.floor(Math.random() * S.bag.length); lost = S.bag.splice(i, 1)[0]; renderBag(); if (!S.bag.length) document.getElementById('bagrow').innerHTML = '<span class="empty">ふくろは からっぽ</span>'; }
        say('momo', lost ? `ハチ！！ こわいー！（${WEEDS[lost].name}を おとした）` : 'ハチ！！ こわいーー！', 2.6);
        { const sp = scr(L.x, L.y); FX.shake(fwrap(), 9); FX.sfx('buzz'); FX.flash('rgba(242,194,48,.45)', 300); FX.floatText(sp.x, sp.y - 50, 'ぎゃーー！', '#C2412F', 30); if (lost) FX.leaves(sp.x, sp.y - 20, 8, WEEDS[lost].col); }
        f.fullSaid = S.bag.length >= BAG_MAX;
      }
    }
    // ソウマの脱走
    const sm = f.souma;
    if (sm.away > 0) {
      sm.away -= dt;
      const dx = sm.tx - sm.x, dy = sm.ty - sm.y, d = Math.hypot(dx, dy);
      if (d > 2) { const s = Math.min(d, 170 * dt); sm.x += dx / d * s; sm.y += dy / d * s; }
      if (sm.away <= 0) {
        if (S.bag.length < BAG_MAX) {
          if (Math.random() < 0.6) { addBag('onamomi', sm.x, sm.y); say('souma', 'ただいま！ ひっつき虫 ついた！', 2.2); }
          else { const k = pick(COMMON); addBag(k, sm.x, sm.y); say('souma', `ただいま！ ${WEEDS[k].name} ひろった！`, 2.2); }
        } else say('souma', 'ただいま！ バッタ にげた！', 2);
        f.nextSouma = rnd(12, 18);
      }
    } else {
      f.nextSouma -= dt;
      if (f.nextSouma <= 0 && f.t < f.dur - 6) {
        const tp = tail(48); sm.x = tp.x; sm.y = tp.y; sm.away = 4.2;
        sm.tx = clamp(sm.x + rnd(-150, 150), 20, W - 20); sm.ty = clamp(sm.y + rnd(-160, 60), TOP + 10, BOTTOM);
        say('souma', 'バッタだ！ まてーー！', 2);
        { const sp = scr(sm.x, sm.y); FX.puffs(sp.x, sp.y, 8, '#E8DDB8'); FX.sfx('zoom'); }
      }
    }
    // おしゃべり
    f.nextTalk -= dt;
    if (f.nextTalk <= 0) { f.nextTalk = rnd(6, 9); if (bubbleT <= 0) { const w = pick(['souma', 'hina', 'momo']); say(w, pick(TALK[w])); } }
    if (f.t > f.dur - 10 && !f.duskSaid) { f.duskSaid = true; say('momo', '空が オレンジに なってきた…', 2.4); }
    f.pops.forEach(p => p.t += dt); f.pops = f.pops.filter(p => p.t < 1.2);
  }

  function pickFruit(tr) {
    const f = S.f; tr.cd = 1; tr.shake = .5; f.tgt = null;
    const sp = scr(tr.x, tr.y - 30);
    if (f.allowed) { // あやまった あとは「ください」で もらえる
      tr.left--; const k = tr.k === 'kaki' ? 'kaki' : 'mikan';
      f.yosoT = 2.2; say('hina', 'ください！', 1.2);
      setTimeout(() => { if (!S.f || S.f.over) return; say('yoso', 'はいよ、もっていきな', 1.8, 'smile'); addBag(k, tr.x, tr.y - 20); stat('given'); }, 700);
      return;
    }
    if (Math.random() < f.heat) { // 見つかった！
      f.heat = 0; f.allowed = true; f.stun = 4.6; f.yosoT = 5.5; stat('scold');
      say('yoso', 'こらーーっ！！ だまって とったら どろぼうだよ！', 2.2, 'angry');
      FX.banner('こらーーっ！！', 'red', 900); FX.sfx('stop'); FX.shake(fwrap(), 12); FX.flash('rgba(210,40,30,.4)', 300);
      setTimeout(() => { if (S.f && !S.f.over) { say('hina', 'ご、ごめんなさい！！（3人で ぺこり）', 2, 'cry'); FX.sfx('sad'); } }, 2000);
      setTimeout(() => { if (!S.f || S.f.over) return; say('yoso', '…ちゃんと「ください」って 言えば あげるのに。ほれ、ミカン', 2.4, 'smile'); addBag('mikan', tr.x, tr.y - 20); stat('given'); }, 3900);
      return;
    }
    f.heat = Math.min(.95, f.heat + .3); tr.left--; S.stealDay++; stat('steal');
    if (tr.k === 'kaki' && Math.random() < .4) { // しぶガキ
      say('souma', 'いっただきー！ …しぶっ！！！ 口が ギューッて なる！！', 2.4, 'shibu');
      FX.banner('しぶっ！！', 'shibu', 800); FX.sfx('boing'); FX.shake(fwrap(), 6); FX.puffs(sp.x, sp.y, 8, '#B9A2D6'); stat('shibu');
      f.stun = 1; addBag('shibugaki', tr.x, tr.y - 20);
    } else {
      FX.sfx('pick', 4); say(tr.k === 'kaki' ? 'souma' : 'momo', tr.k === 'kaki' ? 'カキ とれた！ …だれも 見てないよな？' : 'ミカン とれた〜。いい におい', 1.8);
      addBag(tr.k, tr.x, tr.y - 20);
    }
  }

  function tail(dd) {
    const tr = S.f.trail; let acc = 0;
    for (let i = 1; i < tr.length; i++) { acc += dist(tr[i], tr[i - 1]); if (acc >= dd) return tr[i]; }
    return tr[tr.length - 1];
  }

  /* ---------- 野原の絵 ---------- */
  function draw() {
    const f = S.f, c = ctx; if (!f || !c) return;
    drawBg(c, f);
    // 草のかげ・草
    const items = [];
    f.weeds.forEach(w => { if (!w.got) items.push({ y: w.y, fn: () => drawWeed(c, w.k, w.x, w.y - (w.hopT > 0 ? Math.sin((1 - w.hopT / .35) * Math.PI) * 22 : 0) - (w.flyT > 0 ? Math.sin((1 - w.flyT / .9) * Math.PI) * 30 : 0), f.t + w.sway, w.warned, w) }); });
    f.poops.forEach(p => items.push({ y: p.y - 4, fn: () => drawPoop(c, p) }));
    f.trees.forEach(tr => items.push({ y: tr.y, fn: () => drawFruitTree(c, tr, f.t) }));
    if (f.yosoT > 0) { const yx = f.yard.x0 + f.yard.w / 2, yy = f.yard.y0 + 60; items.push({ y: yy, fn: () => drawYoso(c, yx, yy, f.t, f.allowed && f.yosoT > 3) }); }
    items.push({ y: f.nest.y + 10, fn: () => drawTree(c, f.nest.x, f.nest.y) });
    const L = f.lead, p1 = tail(24), p2 = tail(48);
    const sm = f.souma;
    items.push({ y: L.y, fn: () => drawKid(c, 'hina', L.x, L.y, f.walk, f.stun > 0) });
    items.push({ y: p1.y, fn: () => drawKid(c, 'momo', p1.x, p1.y, f.walk + 1.5, f.panic > 0) });
    const sx = sm.away > 0 ? sm.x : p2.x, sy = sm.away > 0 ? sm.y : p2.y;
    items.push({ y: sy, fn: () => drawKid(c, 'souma', sx, sy, f.walk * (sm.away > 0 ? 1.6 : 1) + 3, false, sm.away > 0) });
    if (sm.away > 0) items.push({ y: sm.ty, fn: () => drawGrasshopper(c, sm.tx + Math.sin(f.t * 9) * 3, sm.ty - Math.abs(Math.sin(f.t * 6)) * 10) });
    items.sort((a, b) => a.y - b.y).forEach(i => i.fn());
    // ハチ
    f.bees.forEach(b => drawBee(c, b.x, b.y, f.t));
    // あわてる・ダッシュの 線
    if (f.panic > 0) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = f.t * 30 + i * 1.26; c.beginPath(); c.moveTo(L.x + Math.cos(a) * 26, L.y - 30 + Math.sin(a) * 26); c.lineTo(L.x + Math.cos(a) * 36, L.y - 30 + Math.sin(a) * 36); c.stroke(); } c.font = '900 20px sans-serif'; c.fillStyle = '#D2412F'; c.textAlign = 'center'; c.fillText('!!', p1.x + 14, p1.y - 50); }
    if (sm.away > 0) { c.fillStyle = 'rgba(240,230,200,.7)'; for (let i = 0; i < 3; i++) { const k = (f.t * 4 + i / 3) % 1; c.beginPath(); c.arc(sx - (sm.tx - sx > 0 ? 1 : -1) * (10 + k * 20), sy - 2, 3 + k * 5, 0, 7); c.fill(); } }
    // 名前（ヒナが見える範囲）
    c.font = 'bold 11px "BIZ UDPGothic","Hiragino Sans",sans-serif'; c.textAlign = 'center';
    f.weeds.forEach(w => {
      if (w.got) return;
      const d = Math.hypot(w.x - L.x, w.y - L.y);
      if (d < 95) {
        c.globalAlpha = clamp((95 - d) / 30, 0, 1);
        const name = w.k === 'yamagobo' ? (w.warned ? '毒！ヨウシュヤマゴボウ' : 'ヨウシュヤマゴボウ') : WEEDS[w.k].name;
        c.lineWidth = 3.4; c.strokeStyle = 'rgba(255,255,255,.95)'; c.strokeText(name, w.x, w.y - 20);
        c.fillStyle = w.k === 'yamagobo' ? '#B3261E' : '#2D3A22'; c.fillText(name, w.x, w.y - 20);
        c.globalAlpha = 1;
      }
    });
    // 目的地
    if (f.tgt) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.beginPath(); c.arc(f.tgt.x, f.tgt.y, 7 + Math.sin(f.t * 8) * 1.5, 0, 7); c.stroke(); }
    // ぽっぷ
    f.pops.forEach(p => {
      c.globalAlpha = 1 - p.t / 1.2; c.font = 'bold 13px "BIZ UDPGothic",sans-serif';
      c.lineWidth = 3.5; c.strokeStyle = '#fff'; c.strokeText(p.text, p.x, p.y - 14 - p.t * 26);
      c.fillStyle = p.col; c.fillText(p.text, p.x, p.y - 14 - p.t * 26); c.globalAlpha = 1;
    });
    // 夕やけ
    const k = clamp((f.t / f.dur - .55) / .45, 0, 1);
    if (k > 0) { c.fillStyle = `rgba(255,120,40,${k * .28})`; c.fillRect(0, 0, W, H); }
  }

  function drawBg(c, f) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9CCB6B'); g.addColorStop(1, '#7DB356');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // 上の帯（場所ごと）
    if (f.theme === 'dote') {
      c.fillStyle = '#6FB6D9'; c.fillRect(0, 0, W, 72);
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2;
      for (let i = 0; i < 6; i++) { const y = 14 + i * 10, o = (f.t * 20 + i * 37) % 60; c.beginPath(); for (let x = -60 + o; x < W; x += 60) { c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 4, x + 20, y); } c.stroke(); }
      c.fillStyle = '#C9B48A'; c.fillRect(0, 72, W, 12); c.fillStyle = '#6E9E4A'; c.fillRect(0, 84, W, 20);
    } else if (f.theme === 'akichi') {
      c.fillStyle = '#B8D7EE'; c.fillRect(0, 0, W, 60);
      c.fillStyle = '#C9C2B4'; for (let x = 0; x < W; x += 60) { c.fillRect(x + 4, 20, 50, 40); } // 家
      c.fillStyle = '#A04A3A'; for (let x = 0; x < W; x += 60) { c.beginPath(); c.moveTo(x, 22); c.lineTo(x + 29, 4); c.lineTo(x + 58, 22); c.fill(); }
      c.fillStyle = '#D9D2C2'; c.fillRect(0, 60, W, 44);
      c.strokeStyle = '#8E8370'; c.lineWidth = 2; for (let x = 6; x < W; x += 14) { c.beginPath(); c.moveTo(x, 66); c.lineTo(x, 100); c.stroke(); } c.beginPath(); c.moveTo(0, 74); c.lineTo(W, 74); c.moveTo(0, 92); c.lineTo(W, 92); c.stroke();
      c.fillStyle = '#9C9C9C'; c.beginPath(); c.ellipse(340, 90, 34, 16, 0, 0, 7); c.fill(); c.fillStyle = '#6E6E6E'; c.beginPath(); c.ellipse(310, 90, 10, 14, 0, 0, 7); c.fill(); // 土管
    } else if (f.theme === 'jinja') {
      c.fillStyle = '#3E6B3A'; c.fillRect(0, 0, W, 104);
      for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#335C31' : '#2C5129'; c.beginPath(); c.arc(i * 50, 30 + (i % 3) * 14, 44, 0, 7); c.fill(); }
      c.fillStyle = '#C8C1B2'; c.fillRect(170, 60, 60, 44);
      c.fillStyle = '#D2412F'; c.fillRect(160, 18, 80, 8); c.fillRect(166, 32, 68, 6); c.fillRect(172, 18, 8, 86); c.fillRect(220, 18, 8, 86);
      c.fillStyle = '#2B211C'; c.fillRect(154, 12, 92, 7);
      c.fillStyle = 'rgba(190,182,166,.55)'; for (let y = TOP + 6; y < H; y += 26) c.fillRect(182, y, 36, 20);
    } else {
      c.fillStyle = '#8FC6E0'; c.fillRect(0, 0, W, 104);
      for (let r = 0; r < 5; r++) for (let x = 8; x < W; x += 16) { c.strokeStyle = '#4E8F3A'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 18 + r * 18); c.lineTo(x - 3, 8 + r * 18); c.moveTo(x, 18 + r * 18); c.lineTo(x + 3, 8 + r * 18); c.stroke(); }
      c.fillStyle = '#B79E72'; c.fillRect(0, 96, W, 8);
      c.fillStyle = 'rgba(200,180,140,.55)'; c.fillRect(0, 320, W, 22);
    }
    // よその家の 庭
    const y = f.yard;
    if (y) {
      c.fillStyle = '#A8C98A'; c.fillRect(y.x0, y.y0, y.w, y.h);
      c.fillStyle = '#B9A68A'; const hx = y.left ? y.x0 + 6 : y.x0 + y.w - 76; c.fillRect(hx, y.y0, 70, 26); // 家
      c.fillStyle = '#5A6E8A'; c.beginPath(); c.moveTo(hx - 6, y.y0 + 2); c.lineTo(hx + 35, y.y0 - 16); c.lineTo(hx + 76, y.y0 + 2); c.fill();
      c.fillStyle = '#E9E2CE'; c.fillRect(hx + 10, y.y0 + 8, 18, 12); c.fillRect(hx + 42, y.y0 + 8, 18, 12);
      c.fillStyle = '#8A6A44'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.fillText('よその家', hx + 35, y.y0 + 24);
      // 生けがき（入り口あり）
      c.strokeStyle = '#7A5534'; c.lineWidth = 2.4; const fy = y.y0 + y.h, gx = y.left ? y.x0 + y.w - 40 : y.x0 + 12;
      c.beginPath(); c.moveTo(y.x0, fy); c.lineTo(gx, fy); c.moveTo(gx + 28, fy); c.lineTo(y.x0 + y.w, fy);
      const sx = y.left ? y.x0 + y.w : y.x0; c.moveTo(sx, y.y0 + 26); c.lineTo(sx, fy); c.stroke();
      c.lineWidth = 1.6; for (let x = y.x0 + 4; x < y.x0 + y.w; x += 9) { if (x > gx - 2 && x < gx + 30) continue; c.beginPath(); c.moveTo(x, fy - 9); c.lineTo(x, fy + 1); c.stroke(); }
      for (let yy = y.y0 + 30; yy < fy; yy += 9) { c.beginPath(); c.moveTo(sx - 4, yy); c.lineTo(sx + 4, yy); c.stroke(); }
    }
    // 草むら
    c.strokeStyle = 'rgba(60,110,40,.45)'; c.lineWidth = 1.3;
    f.tufts.forEach(t => { if (t.y < TOP) return; c.beginPath(); c.moveTo(t.x - 4 * t.s, t.y); c.lineTo(t.x - 6 * t.s, t.y - 7 * t.s); c.moveTo(t.x, t.y); c.lineTo(t.x, t.y - 9 * t.s); c.moveTo(t.x + 4 * t.s, t.y); c.lineTo(t.x + 6 * t.s, t.y - 7 * t.s); c.stroke(); });
  }

  function leaf(c, ang, len, w, col, stroke) {
    c.save(); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(w, -len * .5, 0, -len); c.quadraticCurveTo(-w, -len * .5, 0, 0);
    c.fillStyle = col; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); } c.restore();
  }
  function heart(c, x, y, s, ang, col) {
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(-6, -4, -6, -10, 0, -8); c.bezierCurveTo(6, -10, 6, -4, 0, 0); c.fillStyle = col; c.fill(); c.restore();
  }
  function drawWeed(c, k, x, y, t, warned, st) {
    const sw = Math.sin((t || 0) * 2) * .06;
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(0, 2, 12, 4, 0, 0, 7); c.fill();
    c.rotate(sw);
    switch (k) {
      case 'yomogi':
        [-1.1, -.55, 0, .55, 1.1].forEach((a, i) => { leaf(c, a, 15 - Math.abs(a) * 3, 6, '#7C9B67', '#C6D3BC'); });
        c.strokeStyle = '#DDE5D6'; c.lineWidth = 1; [-.55, .55].forEach(a => { c.save(); c.rotate(a); for (let j = 4; j < 13; j += 3) { c.beginPath(); c.moveTo(0, -j); c.lineTo(4, -j - 2); c.moveTo(0, -j); c.lineTo(-4, -j - 2); c.stroke(); } c.restore(); });
        break;
      case 'dokudami':
        heart(c, -6, -2, 1.1, -.4, '#3D6B3A'); heart(c, 6, -2, 1.1, .4, '#3D6B3A'); heart(c, 0, -8, 1, 0, '#4C7D45');
        c.fillStyle = '#fff'; [0, 1.57, 3.14, 4.71].forEach(a => { c.save(); c.translate(0, -17); c.rotate(a); c.beginPath(); c.ellipse(0, -4, 2.6, 4, 0, 0, 7); c.fill(); c.restore(); });
        c.fillStyle = '#E8C84A'; c.fillRect(-1, -22, 2, 7);
        break;
      case 'oobako':
        for (let i = 0; i < 6; i++) leaf(c, i * 1.05, 11, 6, i % 2 ? '#5A8A3A' : '#4D7C31');
        c.strokeStyle = '#6D7A3A'; c.lineWidth = 2; c.beginPath(); c.moveTo(-2, 0); c.lineTo(-4, -22); c.moveTo(2, 0); c.lineTo(5, -19); c.stroke();
        c.fillStyle = '#8E9A50'; c.beginPath(); c.ellipse(-4, -20, 2, 5, 0, 0, 7); c.ellipse(5, -17, 2, 4.4, 0, 0, 7); c.fill();
        break;
      case 'tanpopo':
        for (let i = 0; i < 5; i++) leaf(c, -1.3 + i * .65, 12, 4.5, '#4F8A33');
        c.strokeStyle = '#6FA04A'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(1, -16); c.stroke();
        c.fillStyle = '#F2C230'; for (let i = 0; i < 12; i++) { c.save(); c.translate(1, -18); c.rotate(i * .52); c.beginPath(); c.ellipse(0, -4, 1.8, 4, 0, 0, 7); c.fill(); c.restore(); }
        c.fillStyle = '#E3A51C'; c.beginPath(); c.arc(1, -18, 2.6, 0, 7); c.fill();
        break;
      case 'shirotsume': case 'yotsuba': {
        const n = k === 'yotsuba' ? 4 : 3, col = k === 'yotsuba' ? '#3C9A4A' : '#4F9A3E';
        [[-7, -3], [6, -4]].forEach(([lx, ly]) => { for (let i = 0; i < n; i++) heart(c, lx, ly, .75, i * (6.28 / n), col); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(lx, ly, 1.4, 0, 7); c.fill(); });
        if (k === 'shirotsume') {
          c.strokeStyle = '#6FA04A'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -15); c.stroke();
          c.fillStyle = '#F4F4EA'; for (let i = 0; i < 9; i++) { const a = i * .7; c.beginPath(); c.arc(Math.cos(a) * 3.4, -19 + Math.sin(a) * 3.4, 2.1, 0, 7); c.fill(); }
          c.fillStyle = '#E2E2CF'; c.beginPath(); c.arc(0, -19, 2.4, 0, 7); c.fill();
        } else { c.fillStyle = '#FFF4A8'; c.font = '10px sans-serif'; c.fillText('✦', 8, -12); }
        break;
      }
      case 'enokoro':
        [[-6, -.35], [0, 0], [6, .35]].forEach(([dx, a], i) => {
          c.save(); c.rotate(a + Math.sin((t || 0) * 3 + i) * .08); c.strokeStyle = '#8A9A48'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(2, -14, 6, -20); c.stroke();
          c.fillStyle = '#C4C46A'; c.beginPath(); c.ellipse(7, -24, 3.4, 7, .45, 0, 7); c.fill(); c.strokeStyle = '#E6E3A0'; c.lineWidth = .8;
          for (let j = 0; j < 6; j++) { c.beginPath(); c.moveTo(5 + j * .6, -28 + j * 2); c.lineTo(1 + j * .6, -30 + j * 2); c.stroke(); } c.restore();
        });
        break;
      case 'sugina':
        [-5, 4].forEach((dx, i) => {
          c.strokeStyle = '#4F8A5B'; c.lineWidth = 2; c.beginPath(); c.moveTo(dx, 0); c.lineTo(dx, -22 + i * 3); c.stroke(); c.lineWidth = 1;
          for (let j = 3; j < 20 - i * 3; j += 3.4) { c.beginPath(); c.moveTo(dx, -j); c.lineTo(dx - 6, -j + 3); c.moveTo(dx, -j); c.lineTo(dx + 6, -j + 3); c.stroke(); }
        });
        break;
      case 'katabami':
        [[-6, -4], [5, -6], [0, -1]].forEach(([lx, ly]) => { for (let i = 0; i < 3; i++) heart(c, lx, ly, .55, i * 2.09, '#79A83F'); });
        c.fillStyle = '#F5D63D'; for (let i = 0; i < 5; i++) { c.save(); c.translate(2, -14); c.rotate(i * 1.26); c.beginPath(); c.ellipse(0, -2.4, 1.6, 2.6, 0, 0, 7); c.fill(); c.restore(); }
        break;
      case 'tsuyukusa':
        leaf(c, -.9, 13, 3.4, '#4E8C3A'); leaf(c, .8, 13, 3.4, '#4E8C3A'); c.strokeStyle = '#4E8C3A'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -12); c.stroke();
        c.fillStyle = '#3D6FD1'; c.beginPath(); c.ellipse(-3.4, -17, 4, 4.8, -.3, 0, 7); c.ellipse(3.4, -17, 4, 4.8, .3, 0, 7); c.fill();
        c.fillStyle = '#F2D14A'; c.fillRect(-1, -14, 2, 4);
        break;
      case 'hekuso':
        c.strokeStyle = '#6E8A4A'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-10, 0); c.bezierCurveTo(-14, -12, 4, -8, 0, -18); c.bezierCurveTo(-4, -26, 12, -24, 10, -14); c.stroke();
        leaf(c, -1.4, 9, 3.5, '#5E8A40'); leaf(c, 1.6, 9, 3.5, '#5E8A40');
        [[0, -18], [10, -14], [-6, -8]].forEach(([fx, fy]) => { c.fillStyle = '#FBF3F6'; c.beginPath(); c.arc(fx, fy, 3.6, 0, 7); c.fill(); c.fillStyle = '#B23A6A'; c.beginPath(); c.arc(fx, fy, 1.6, 0, 7); c.fill(); });
        break;
      case 'onamomi':
        [[-5, -6], [4, -10], [1, -2]].forEach(([bx, by]) => {
          c.fillStyle = '#7D8A3E'; c.beginPath(); c.ellipse(bx, by, 4, 5.4, 0, 0, 7); c.fill(); c.strokeStyle = '#5E6A2A'; c.lineWidth = 1;
          for (let i = 0; i < 10; i++) { const a = i * .63; c.beginPath(); c.moveTo(bx + Math.cos(a) * 4, by + Math.sin(a) * 5.2); c.lineTo(bx + Math.cos(a) * 6.6, by + Math.sin(a) * 7.8); c.stroke(); }
        });
        break;
      case 'nazuna':
        for (let i = 0; i < 5; i++) leaf(c, -1.3 + i * .65, 9, 3.4, '#6E9A44');
        c.strokeStyle = '#7FA650'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -26); c.stroke();
        for (let j = 0; j < 5; j++) { const yy = -8 - j * 3.8, s = j % 2 ? 1 : -1; c.beginPath(); c.moveTo(0, yy); c.lineTo(s * 5, yy - 1); c.stroke(); c.fillStyle = '#A9C46A'; c.save(); c.translate(s * 6.5, yy - 1); c.rotate(s * .5); c.beginPath(); c.moveTo(0, 2); c.lineTo(-2.8, -1.6); c.lineTo(0, -.6); c.lineTo(2.8, -1.6); c.fill(); c.restore(); }
        c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -27, 2, 0, 7); c.fill();
        break;
      case 'hakobe':
        for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * .78); c.fillStyle = '#7DB85A'; c.beginPath(); c.ellipse(0, -7, 3, 4.4, 0, 0, 7); c.fill(); c.restore(); }
        [[-5, -9], [5, -11], [0, -4]].forEach(([fx, fy]) => { c.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(fx + Math.cos(i * 1.26) * 2.2, fy + Math.sin(i * 1.26) * 2.2, 1.4, 0, 7); c.fill(); } c.fillStyle = '#C9D97A'; c.beginPath(); c.arc(fx, fy, 1, 0, 7); c.fill(); });
        break;
      case 'akamanma':
        leaf(c, -.9, 13, 3.4, '#5E8A3A'); leaf(c, .9, 13, 3.4, '#5E8A3A');
        [[-4, -.25], [4, .3]].forEach(([dx, a]) => { c.save(); c.rotate(a); c.strokeStyle = '#A04A5A'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -16); c.stroke(); c.fillStyle = '#D2607A'; for (let j = 0; j < 6; j++) { c.beginPath(); c.arc(j % 2 ? 1.2 : -1.2, -17 - j * 2.2, 1.7, 0, 7); c.fill(); } c.restore(); });
        break;
      case 'karasu':
        c.strokeStyle = '#5E8A3A'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-3, -12, 2, -24); c.stroke();
        for (let j = 0; j < 4; j++) { leaf(c, -1.2, 5, 1.8, '#6E9A44'); c.save(); c.translate(0, -5 - j * 5); leaf(c, -1.3, 5, 1.8, '#6E9A44'); leaf(c, 1.3, 5, 1.8, '#6E9A44'); c.restore(); }
        c.fillStyle = '#B25AA8'; c.beginPath(); c.ellipse(5, -16, 2.4, 3.6, .4, 0, 7); c.fill();
        c.fillStyle = '#3A2A3A'; c.beginPath(); c.ellipse(-6, -10, 1.8, 5.5, -.5, 0, 7); c.fill();
        break;
      case 'hebiichigo':
        for (let i = 0; i < 3; i++) { c.save(); c.rotate(-1 + i); c.translate(0, -6); for (let q = 0; q < 3; q++) leaf(c, -1 + q, 6, 3, '#4F8A3A'); c.restore(); }
        [[-6, -4], [6, -6]].forEach(([fx, fy]) => { c.fillStyle = '#E0443A'; c.beginPath(); c.arc(fx, fy, 4, 0, 7); c.fill(); c.fillStyle = '#FFD7C8'; for (let q = 0; q < 5; q++) { c.beginPath(); c.arc(fx + Math.cos(q * 1.3) * 2.2, fy + Math.sin(q * 1.3) * 2.2, .6, 0, 7); c.fill(); } });
        c.fillStyle = '#F2D14A'; for (let i = 0; i < 5; i++) { c.save(); c.translate(1, -15); c.rotate(i * 1.26); c.beginPath(); c.arc(0, -2.4, 1.8, 0, 7); c.fill(); c.restore(); }
        break;
      case 'fuguri':
        for (let i = 0; i < 6; i++) leaf(c, -1.5 + i * .6, 7, 3.6, '#5E9A40');
        [[-6, -8], [5, -10], [0, -3]].forEach(([fx, fy]) => { c.fillStyle = '#5B8BE0'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(fx + Math.cos(i * 1.57) * 2.2, fy + Math.sin(i * 1.57) * 2.2, 2.2, 0, 7); c.fill(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(fx, fy, 1.1, 0, 7); c.fill(); });
        break;
      case 'dangomushi': {
        const rolled = st && st.rolled > 0;
        c.fillStyle = '#5E5E68';
        if (rolled) { c.beginPath(); c.arc(0, -5, 6, 0, 7); c.fill(); c.strokeStyle = '#8A8A96'; c.lineWidth = 1; for (let i = -3; i <= 3; i += 2) { c.beginPath(); c.arc(0, -5, 6, -1.2 + i * .25, -1 + i * .25); c.stroke(); } c.beginPath(); c.moveTo(-5, -8); c.quadraticCurveTo(0, -2, 5, -8); c.stroke(); }
        else { c.save(); if (st) c.rotate(st.a + Math.PI / 2); c.beginPath(); c.ellipse(0, -4, 5, 8, 0, 0, 7); c.fill(); c.strokeStyle = '#8A8A96'; c.lineWidth = 1; for (let j = -2; j <= 3; j++) { c.beginPath(); c.moveTo(-5, -4 + j * 2.4); c.quadraticCurveTo(0, -2.6 + j * 2.4, 5, -4 + j * 2.4); c.stroke(); } c.strokeStyle = '#3A3A42'; c.beginPath(); c.moveTo(-2, -12); c.lineTo(-4, -15); c.moveTo(2, -12); c.lineTo(4, -15); c.stroke(); c.restore(); }
        break;
      }
      case 'tentou': {
        const fly = st && st.flyT > 0;
        if (fly) { c.fillStyle = 'rgba(255,255,255,.7)'; const fl = Math.sin((t || 0) * 50) * 2; c.beginPath(); c.ellipse(-6, -8 - fl, 5, 2.6, -.4, 0, 7); c.ellipse(6, -8 - fl, 5, 2.6, .4, 0, 7); c.fill(); }
        else { leaf(c, -.4, 12, 5, '#5E9A40'); }
        c.fillStyle = '#D93A2E'; c.beginPath(); c.arc(0, -8, 5, 0, 7); c.fill();
        c.fillStyle = '#1E1A1A'; c.beginPath(); c.arc(0, -13, 2.4, 0, 7); c.fill(); c.fillRect(-.5, -12, 1, 9);
        [[-2.5, -9], [2.5, -9], [-2, -5.5], [2, -5.5]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 1.1, 0, 7); c.fill(); });
        break;
      }
      case 'batta':
        c.fillStyle = '#78B03A'; c.beginPath(); c.ellipse(0, -5, 9, 3.2, -.15, 0, 7); c.fill();
        c.fillStyle = '#5E9A2A'; c.beginPath(); c.ellipse(7, -6, 3, 2.6, 0, 0, 7); c.fill();
        c.fillStyle = '#1E1A1A'; c.beginPath(); c.arc(8.4, -6.6, .9, 0, 7); c.fill();
        c.strokeStyle = '#4E8A28'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-2, -4); c.lineTo(-8, -12); c.lineTo(-12, -2); c.moveTo(8, -8); c.lineTo(13, -14); c.moveTo(3, -3); c.lineTo(4, 0); c.stroke();
        break;
      case 'nukegara':
        c.fillStyle = '#B8823A'; c.beginPath(); c.ellipse(0, -8, 5.4, 8, 0, 0, 7); c.fill();
        c.strokeStyle = '#8A5A22'; c.lineWidth = 1; for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(-5, -4 + j * 2.4 - 4); c.lineTo(5, -4 + j * 2.4 - 4); c.stroke(); }
        c.fillStyle = '#E8C98A'; c.beginPath(); c.ellipse(0, -12, 2, 3.4, 0, 0, 7); c.fill(); // せなかの われめ
        c.strokeStyle = '#8A5A22'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-4, -12); c.lineTo(-9, -16); c.moveTo(4, -12); c.lineTo(9, -16); c.moveTo(-5, -6); c.lineTo(-9, -2); c.moveTo(5, -6); c.lineTo(9, -2); c.stroke();
        c.fillStyle = '#5A3A1A'; c.beginPath(); c.arc(-2.5, -15, 1.2, 0, 7); c.arc(2.5, -15, 1.2, 0, 7); c.fill();
        break;
      case 'kaki': case 'shibugaki':
        c.fillStyle = '#E8812A'; c.beginPath(); c.ellipse(0, -8, 8, 7, 0, 0, 7); c.fill();
        c.fillStyle = '#4E7A3A'; for (let i = 0; i < 4; i++) { c.save(); c.translate(0, -14); c.rotate(i * 1.57 + .78); c.beginPath(); c.ellipse(0, -2.4, 1.8, 3.4, 0, 0, 7); c.fill(); c.restore(); }
        if (k === 'shibugaki') { c.fillStyle = '#F6E7C8'; c.beginPath(); c.arc(7, -6, 4, 0, 7); c.fill(); c.fillStyle = '#7A6A9A'; c.font = 'bold 9px sans-serif'; c.fillText('しぶ', -6, -20); }
        break;
      case 'mikan':
        c.fillStyle = '#F2A21E'; c.beginPath(); c.arc(0, -8, 7.5, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(-2.5, -10.5, 2.2, 0, 7); c.fill();
        c.fillStyle = '#4E7A3A'; c.beginPath(); c.ellipse(3, -16, 4, 1.8, -.5, 0, 7); c.fill();
        break;
      case 'yamagobo':
        leaf(c, -1, 16, 7, '#4E7A3A'); leaf(c, 1, 16, 7, '#4E7A3A');
        c.strokeStyle = '#C2306A'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -24); c.moveTo(0, -18); c.lineTo(8, -20); c.stroke();
        c.strokeStyle = '#C2306A'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(8, -20); c.lineTo(9, -6); c.stroke();
        for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#3A1440' : '#4A1F4F'; c.beginPath(); c.arc(9 + (i % 2 ? 2 : -2), -17 + i * 2.4, 2.4, 0, 7); c.fill(); }
        if (warned) { c.strokeStyle = '#D2271E'; c.lineWidth = 3; c.beginPath(); c.moveTo(-10, -26); c.lineTo(14, 2); c.moveTo(14, -26); c.lineTo(-10, 2); c.stroke(); }
        break;
    }
    c.restore();
  }
  function drawFruitTree(c, tr, t) {
    const sh = tr.shake > 0 ? Math.sin(t * 60) * 2.5 : 0, x = tr.x + sh, y = tr.y;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(tr.x, y + 4, 26, 7, 0, 0, 7); c.fill();
    c.fillStyle = '#6E4E30'; c.fillRect(tr.x - 4, y - 26, 8, 30);
    const g = tr.k === 'kaki' ? ['#5E8A3A', '#4E7A30'] : ['#3F7A35', '#356A2C'];
    c.fillStyle = g[0]; c.beginPath(); c.arc(x, y - 40, 24, 0, 7); c.fill(); c.fillStyle = g[1]; c.beginPath(); c.arc(x + 10, y - 34, 14, 0, 7); c.arc(x - 12, y - 32, 13, 0, 7); c.fill();
    const spots = [[-10, -44], [8, -48], [12, -30], [-4, -30], [0, -56]];
    for (let i = 0; i < tr.left; i++) { const [dx, dy] = spots[i]; c.fillStyle = tr.k === 'kaki' ? '#E8812A' : '#F2A21E'; c.beginPath(); c.arc(x + dx, y + dy, 5.2, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x + dx - 1.5, y + dy - 1.5, 1.6, 0, 7); c.fill(); }
  }
  function drawYoso(c, x, y, t, calm) {
    c.save(); c.translate(x, y); c.scale(1.3, 1.3);
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 1, 9, 3.4, 0, 0, 7); c.fill();
    const j = calm ? 0 : Math.abs(Math.sin(t * 14)) * 3;
    c.translate(0, -j);
    c.fillStyle = '#F4F1E8'; c.fillRect(-8, -20, 16, 20); c.strokeStyle = '#C9C2AE'; c.strokeRect(-8, -20, 16, 20);
    c.fillStyle = '#EBC3A2'; c.beginPath(); c.arc(0, -27, 8, 0, 7); c.fill();
    c.fillStyle = '#3E6FB0'; c.beginPath(); c.arc(0, -29, 8.6, Math.PI, 0); c.fill();
    c.fillStyle = '#2B211C'; c.fillRect(-3.4, -27, 1.8, 2); c.fillRect(1.6, -27, 1.8, 2);
    if (!calm) { c.strokeStyle = '#D2412F'; c.lineWidth = 2; c.beginPath(); c.moveTo(9, -34); c.lineTo(14, -30); c.moveTo(13, -36); c.lineTo(12, -30); c.stroke(); c.font = '900 13px sans-serif'; c.fillStyle = '#D2412F'; c.textAlign = 'center'; c.fillText('こらー！', 0, -42); c.strokeStyle = '#8A6A44'; c.lineWidth = 2; c.beginPath(); c.moveTo(-9, -14); c.lineTo(-16, -34 + Math.sin(t * 20) * 4); c.stroke(); }
    c.restore();
  }
  function drawPoop(c, p) {
    c.save(); c.translate(p.x, p.y); c.fillStyle = p.hit ? '#7A5A3A' : '#6B4A2A';
    if (p.hit) { c.beginPath(); c.ellipse(0, 0, 9, 3.4, 0, 0, 7); c.fill(); }
    else { c.beginPath(); c.ellipse(0, 0, 7, 3.4, 0, 0, 7); c.ellipse(0, -3.4, 5, 3, 0, 0, 7); c.ellipse(.5, -6.4, 3, 2.4, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,140,60,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-4, -10); c.quadraticCurveTo(-6, -14, -3, -16); c.moveTo(4, -10); c.quadraticCurveTo(6, -14, 3, -17); c.stroke(); }
    c.restore();
  }
  function drawTree(c, x, y) {
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x, y + 12, 26, 7, 0, 0, 7); c.fill();
    c.fillStyle = '#7A5534'; c.fillRect(x - 5, y - 18, 10, 30);
    c.fillStyle = '#3F7A35'; c.beginPath(); c.arc(x, y - 30, 26, 0, 7); c.fill(); c.fillStyle = '#4E8F40'; c.beginPath(); c.arc(x - 9, y - 36, 15, 0, 7); c.fill();
    c.fillStyle = '#B88A4A'; c.beginPath(); c.ellipse(x + 12, y - 12, 9, 11, 0, 0, 7); c.fill(); c.strokeStyle = '#8A6230'; c.lineWidth = 1.2;
    for (let i = -6; i < 9; i += 4) { c.beginPath(); c.moveTo(x + 4, y - 12 + i); c.quadraticCurveTo(x + 12, y - 14 + i, x + 20, y - 12 + i); c.stroke(); }
    c.fillStyle = '#4A3420'; c.beginPath(); c.arc(x + 12, y - 6, 2.4, 0, 7); c.fill();
  }
  function drawBee(c, x, y, t) {
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(255,255,255,.75)'; const fl = Math.sin(t * 40) * 2;
    c.beginPath(); c.ellipse(-3, -5 - fl * .5, 4, 2.6 + fl * .3, -.5, 0, 7); c.ellipse(3, -5 - fl * .5, 4, 2.6 + fl * .3, .5, 0, 7); c.fill();
    c.fillStyle = '#F2C230'; c.beginPath(); c.ellipse(0, 0, 6.4, 4.4, 0, 0, 7); c.fill();
    c.fillStyle = '#2B211C'; c.fillRect(-2.6, -4, 1.8, 8); c.fillRect(1, -4, 1.8, 8); c.beginPath(); c.moveTo(6, 0); c.lineTo(9, 0); c.lineWidth = 1.2; c.strokeStyle = '#2B211C'; c.stroke();
    c.restore();
  }
  function drawGrasshopper(c, x, y) {
    c.save(); c.translate(x, y); c.fillStyle = '#6FAE3A'; c.beginPath(); c.ellipse(0, 0, 7, 2.6, -.2, 0, 7); c.fill();
    c.strokeStyle = '#4E8A28'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-2, 1); c.lineTo(-7, -5); c.lineTo(-10, 3); c.moveTo(5, -1); c.lineTo(10, -6); c.stroke(); c.restore();
  }
  function drawKid(c, id, x, y, walk, dizzy, running) {
    const bob = Math.abs(Math.sin(walk)) * 2;
    c.save(); c.translate(x, y); c.scale(1.3, 1.3);
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 1, 9, 3.4, 0, 0, 7); c.fill();
    const legs = Math.sin(walk) * 3;
    const skin = id === 'souma' ? '#E0A06C' : '#F7D3B4';
    c.fillStyle = skin; c.fillRect(-4 + legs * .3, -8, 3, 8); c.fillRect(1 - legs * .3, -8, 3, 8);
    const shirt = { souma: '#F7F4EC', hina: '#8FC9E8', momo: '#F4A6BE' }[id];
    c.translate(0, -bob);
    c.fillStyle = shirt; c.beginPath(); c.roundRect ? c.roundRect(-7, -20, 14, 13, 4) : c.rect(-7, -20, 14, 13); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = skin; c.beginPath(); c.arc(0, -27, 8, 0, 7); c.fill();
    if (id === 'souma') {
      c.fillStyle = '#F0CE68'; c.beginPath(); c.ellipse(0, -31, 13, 4, 0, 0, 7); c.fill(); c.beginPath(); c.arc(0, -32, 7.5, Math.PI, 0); c.fill(); c.fillStyle = '#D2412F'; c.fillRect(-7.5, -33, 15, 2);
      if (running) { c.strokeStyle = '#8A6A3A'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(6, -16); c.lineTo(14, -34); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(15, -38, 5, 0, 7); c.stroke(); }
    } else if (id === 'hina') {
      c.fillStyle = '#1E1A1A'; c.beginPath(); c.arc(0, -29, 8.6, Math.PI * .95, Math.PI * 2.05); c.fill(); c.fillRect(-8.6, -29, 3, 8); c.fillRect(5.6, -29, 3, 8);
      c.strokeStyle = '#7A4A2A'; c.lineWidth = 1; c.beginPath(); c.arc(-3, -26, 2.4, 0, 7); c.arc(3, -26, 2.4, 0, 7); c.stroke();
      c.fillStyle = '#3B7A3A'; c.fillRect(5, -19, 6, 8); // 図鑑
    } else {
      c.fillStyle = '#5A3826'; c.beginPath(); c.arc(-8, -24, 3, 0, 7); c.arc(8, -24, 3, 0, 7); c.fill();
      c.fillStyle = '#F5D24A'; c.beginPath(); c.arc(0, -30, 8.4, Math.PI, 0); c.fill(); c.fillRect(-10, -31, 20, 2.6);
    }
    if (id !== 'hina' || true) { c.fillStyle = '#2B211C'; c.fillRect(-3.4, -27, 1.8, 2.2); c.fillRect(1.6, -27, 1.8, 2.2); }
    if (dizzy) { c.font = '12px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#2B211C'; c.fillText('💦', 10, -36); }
    c.restore();
  }

  function endField(timeUp) {
    const f = S.f; if (!f || f.over) return;
    f.over = true; stopLoop();
    const wrap = document.getElementById('fwrap');
    if (wrap) {
      const o = document.createElement('div'); o.className = 'dusk';
      o.innerHTML = `<div><p>${timeUp ? '<span class="kc">キーンコーン</span><span class="kc">カーンコーン…</span><br>5時の チャイム！' : 'ひみつ基地へ もどろう'}</p><b>とった草 <em>${S.bag.length}</em>本</b></div>`;
      wrap.appendChild(o);
    }
    if (timeUp) FX.sfx('chime'); else FX.sfx('ok');
    if (S.bag.length >= 8) setTimeout(() => { FX.confetti(30, { burst: true, x: innerWidth / 2, y: innerHeight / 2 }); FX.sfx('sparkle'); }, 400);
    setTimeout(() => { S.pi = 0; lab(); }, timeUp ? 2400 : 1100);
  }

  /* ================= ひみつ基地（調合） ================= */
  function newSel() { return { weeds: [], water: 'suidou', fin: 'mazeru', use: 'nuru', oma: false }; }

  function lab(keep) {
    const pid = S.plan[S.day][S.pi], pt = P(pid);
    const prevScroll = keep ? (document.querySelector('.labscroll')?.scrollTop || 0) : 0;
    if (!keep) S.sel = newSel();
    const sel = S.sel;
    const avail = {}; S.bag.forEach(k => avail[k] = (avail[k] || 0) + 1);
    sel.weeds.forEach(k => avail[k]--);
    const kinds = Object.keys(avail);
    const med = medInfo(sel);
    const optRow = (list, key) => list.map(o => `<button class="opt ${sel[key] === o.id ? 'on' : ''}" data-act="opt" data-k="${key}" data-v="${o.id}">${o.name}</button>`).join('');
    screen(`
      <div class="labhead"><span>ひみつ基地（だんボール）</span><span>${DAYS[S.day].name}　${S.pi + 1}/2人め</span></div>
      <div class="scroll labscroll">
        <div class="pt big">${face(pt.who, 'sad')}<div><b>${pt.name}</b><span>「${pt.ail}」</span></div></div>
        ${talkRow('hina', pt.hint, 'n')}
        <section><h3>① 草を 入れる <small>3つまで（おなじ草も 入れられる）</small></h3>
          <div class="pot">${sel.weeds.length ? sel.weeds.map((k, i) => `<button class="pw" data-act="unw" data-i="${i}" style="--c:${WEEDS[k].col}">${WEEDS[k].name}<i>×</i></button>`).join('') : '<span class="ph">下の 草を タップして 入れる</span>'}</div>
          <div class="chips">${kinds.length ? kinds.map(k => `<button class="chip btnchip" data-act="addw" data-k="${k}" ${avail[k] <= 0 || sel.weeds.length >= 3 ? 'disabled' : ''}><i style="background:${WEEDS[k].col}"></i>${WEEDS[k].name}<b>×${Math.max(0, avail[k])}</b></button>`).join('') : '<span class="ph">ふくろが からっぽ…（ただの水に なる）</span>'}</div>
        </section>
        <section><h3>② 水</h3><div class="opts">${optRow(WATERS, 'water')}</div></section>
        <section><h3>③ しあげ</h3><div class="opts">${optRow(FINISHES, 'fin')}</div></section>
        <section><h3>④ つかいかた</h3><div class="opts">${optRow(USES, 'use')}<button class="opt ng" data-act="nomaseru">のませる</button></div></section>
        <section><button class="oma ${sel.oma ? 'on' : ''}" data-act="oma"><span class="of">${face('momo', sel.oma ? 'smile' : 'n')}</span><span><b>モモの おまじない</b>${sel.oma ? '「ちちんぷいぷい なおれ〜」 入れる' : '入れない（タップで 入れる）'}</span><i>${sel.oma ? 'ON' : 'OFF'}</i></button></section>
      </div>
      <div class="labfoot"><div class="bt">${ART.bottle(med.col)}</div><div class="mn"><small>くすりの 名前</small><b>${med.name}</b></div><button class="btn" data-act="brew">とどける</button></div>`, 'labscr');
    if (prevScroll) document.querySelector('.labscroll').scrollTop = prevScroll;
  }

  function labBottle() {
    const bt = document.querySelector('.labfoot .bt'); if (!bt) return;
    bt.classList.remove('wob'); void bt.offsetWidth; bt.classList.add('wob');
  }

  /* 調合の 見せ場（ぐつぐつ → ボンッ → かんせい） */
  function brewScene(done) {
    const sel = S.sel, med = medInfo(sel), stinky = sel.weeds.includes('hekuso') || sel.water === 'tamari';
    const o = document.createElement('div'); o.className = 'ovl brew';
    o.innerHTML = `<div class="bwrap">
      <div class="pot2" style="--c:${med.col}"><svg viewBox="0 0 200 150"><ellipse cx="100" cy="132" rx="70" ry="10" fill="rgba(0,0,0,.25)"/><path d="M28 50 L172 50 L160 128 Q100 142 40 128Z" fill="#C9A86A" stroke="#8A6A3A" stroke-width="4"/><path d="M40 62 L160 62" stroke="#8A6A3A" stroke-width="2" stroke-dasharray="6 5"/><text x="100" y="104" text-anchor="middle" font-size="20" font-weight="700" fill="#8A6A3A">ひみつ</text><ellipse cx="100" cy="50" rx="74" ry="14" fill="var(--c)" stroke="#8A6A3A" stroke-width="4"/></svg>
        ${[0, 1, 2, 3, 4, 5, 6].map(i => `<i class="bb" style="--x:${18 + i * 11}%;--d:${(i * .17) % .9}s"></i>`).join('')}</div>
      <p class="bmsg">${sel.weeds.length ? sel.weeds.map(k => WEEDS[k].name).join('＋') : 'ただの 水'}<br><span>ぐつぐつ…</span></p>
    </div>`;
    document.body.appendChild(o);
    FX.sfx('bubble');
    let fin = false, step2 = 0;
    const timers = [];
    const reveal = () => {
      if (step2) return; step2 = 1;
      FX.sfx('boom'); FX.flash('#fff', 450); FX.shake(document.body, 10);
      const pc = FX.center(o.querySelector('.pot2'));
      FX.puffs(pc.x, pc.y - 30, 22, stinky ? '#A8C27A' : '#ffffff');
      o.querySelector('.bwrap').innerHTML = `<div class="rays"></div>
        <div class="bres"><div class="bbig">${ART.bottle(med.col)}</div>
        <small>かんせい！</small><b class="mname">${med.name}</b>
        ${sel.oma ? `<p class="omaline"><span>${face('momo', 'smile')}</span>ちちんぷいぷい なおれ〜</p>` : ''}
        ${stinky ? '<p class="kusa">くっさ！！</p>' : ''}
        <em>タップで とどける</em></div>`;
      setTimeout(() => {
        FX.sfx(stinky ? 'stink' : 'fanfare');
        const bc = FX.center(o.querySelector('.bbig'));
        if (stinky) FX.puffs(bc.x, bc.y, 14, '#9BB86A');
        else { FX.sparkle(bc.x, bc.y, 26); FX.confetti(36, { burst: true, x: bc.x, y: bc.y }); }
        if (sel.oma) setTimeout(() => { FX.sfx('sparkle'); FX.sparkle(bc.x, bc.y + 60, 20, '#F4A6BE'); }, 300);
      }, 120);
      timers.push(setTimeout(close, 3200));
    };
    const close = () => { if (fin) return; fin = true; timers.forEach(clearTimeout); o.remove(); done(); };
    timers.push(setTimeout(() => FX.sfx('bubble'), 600));
    timers.push(setTimeout(reveal, 1300));
    o.addEventListener('click', () => { if (!step2) reveal(); else close(); });
    S._brewSkip = () => { reveal(); close(); };
  }

  function medInfo(sel) {
    const ws = sel.weeds;
    let col = '#D6ECF5';
    const cols = ws.map(k => WEEDS[k].col);
    if (sel.water === 'tamari') cols.push('#8A6E4A');
    if (sel.water === 'mugicha') cols.push('#B9813A');
    if (cols.length) col = mix(cols);
    if (!ws.length) return { name: sel.water === 'mugicha' ? 'ただの 麦茶' : 'ただの 水', col };
    if (ws.includes('hekuso')) return { name: 'ヘ…（名前は ふせる）', col };
    const main = WEEDS[ws[0]].name.replace('のクローバー', '');
    const pats = [`スーパー${main}Z`, `${main}エース`, `なおるくん ${main}号`, `ミラクル${main}`, `${main}DX`, `ハイパー${main}EX`];
    let h = 0; (ws.join('') + sel.fin + sel.use).split('').forEach(ch => h = (h * 31 + ch.charCodeAt(0)) >>> 0);
    return { name: pats[h % pats.length], col };
  }
  function mix(cols) {
    let r = 0, g = 0, b = 0; cols.forEach(c => { r += parseInt(c.substr(1, 2), 16); g += parseInt(c.substr(3, 2), 16); b += parseInt(c.substr(5, 2), 16); });
    const n = cols.length; const h = v => Math.round(v / n).toString(16).padStart(2, '0'); return `#${h(r)}${h(g)}${h(b)}`;
  }

  function judge(pid, sel, grind) {
    const pt = P(pid), tag = {}; let smell = 0;
    const add = (tags, m) => { for (const k in tags) tag[k] = (tag[k] || 0) + tags[k] * (m || 1); };
    sel.weeds.forEach(k => { add(WEEDS[k].tags, grind || 1); smell += WEEDS[k].smell; });
    if (grind && sel.weeds.length) smell += 1;
    const wa = WATERS.find(o => o.id === sel.water); add(wa.tags); smell += wa.smell;
    add(FINISHES.find(o => o.id === sel.fin).tags); add(USES.find(o => o.id === sel.use).tags);
    if (sel.oma) add({ kimochi: 3 });
    let pos = 0, max = 0, neg = 0;
    for (const k in pt.need) {
      const v = pt.need[k], f = Math.min(1, Math.max(0, tag[k] || 0) / 3);
      if (v > 0) { max += v; pos += v * f; } else neg += -v * f;
    }
    let eff = clamp((pos - neg) / max * 100, 0, 100);
    if (!sel.weeds.length) eff *= .4;
    const excess = Math.max(0, smell - pt.tol);
    const score = Math.round(clamp(eff - excess * 15, 0, 100));
    const acting = Math.round(clamp(100 - eff + excess * 18, 0, 100));
    const tier = excess >= 2 ? 'D' : eff >= 75 ? 'A' : eff >= 50 ? 'B' : eff >= 25 ? 'C' : 'D';
    return { eff: Math.round(eff), score, acting, tier, excess, smell };
  }

  /* すりつぶし（れんだ） */
  function grindGame(done) {
    const o = document.createElement('div'); o.className = 'ovl';
    o.innerHTML = `<div class="card center"><h2>石で ゴリゴリ！</h2><p class="lead">ボタンを れんだ！ 3びょう</p>
      <div class="mortar"><svg viewBox="0 0 160 90"><path d="M10 30 Q80 110 150 30Z" fill="#9C9284" stroke="#6E655A" stroke-width="3"/><ellipse cx="80" cy="30" rx="70" ry="12" fill="#B9AFA0" stroke="#6E655A" stroke-width="3"/><ellipse cx="80" cy="32" rx="56" ry="8" fill="${medInfo(S.sel).col}"/><g id="pestle"><ellipse cx="96" cy="18" rx="16" ry="11" fill="#7D776E" stroke="#56514A" stroke-width="2"/></g></svg></div>
      <div class="gbar"><i id="gfill"></i></div><p class="gt" id="gt">タップで スタート</p>
      <button class="btn big" id="gbtn">ゴリッ</button></div>`;
    document.body.appendChild(o);
    let n = 0, t0 = 0, fin = false;
    const btn = o.querySelector('#gbtn'), fill = o.querySelector('#gfill'), gt = o.querySelector('#gt'), pe = o.querySelector('#pestle');
    const hit = () => {
      if (fin) return;
      if (!t0) { t0 = performance.now(); tick(); }
      n++; fill.style.width = Math.min(100, n / 30 * 100) + '%';
      FX.sfx('pick', Math.min(8, Math.floor(n / 4))); if (n % 3 === 0) { const pc = FX.center(pe); FX.puffs(pc.x, pc.y, 2, '#D8CFBF'); } FX.shake(o.querySelector('.mortar'), 3);
      pe.setAttribute('transform', `translate(${n % 2 ? -24 : 0},${n % 2 ? 6 : 0})`);
    };
    const tick = () => {
      const left = 3 - (performance.now() - t0) / 1000;
      if (left <= 0) {
        fin = true; const m = 1 + Math.min(n, 30) / 30 * .5;
        const gp = Math.round(Math.min(n, 30) / 30 * 100);
        gt.textContent = `ゴリゴリ度 ${gp}！`; btn.disabled = true;
        FX.banner(`ゴリゴリ度 <b>${gp}</b>${gp >= 100 ? '<small>パーフェクト！</small>' : ''}`, gp >= 80 ? 'gold' : 'go', 900); FX.sfx(gp >= 80 ? 'fanfare' : 'ok');
        if (gp >= 80) FX.confetti(30, { burst: true, x: innerWidth / 2, y: innerHeight / 2 });
        setTimeout(() => { o.remove(); document.removeEventListener('keydown', kd); done(m); }, 1200); return;
      }
      gt.textContent = `のこり ${left.toFixed(1)}びょう　${n}回`; requestAnimationFrame(tick);
    };
    const kd = e => { if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); hit(); } };
    btn.addEventListener('pointerdown', e => { e.preventDefault(); hit(); });
    document.addEventListener('keydown', kd);
    S._grindHit = hit;
  }

  /* ================= とどける ================= */
  let dTimers = [];
  function deliver(grind) {
    const pid = S.plan[S.day][S.pi], pt = P(pid), sel = S.sel;
    const r = judge(pid, sel, grind);
    const med = medInfo(sel);
    sel.weeds.forEach(k => { const i = S.bag.indexOf(k); if (i >= 0) S.bag.splice(i, 1); });
    const rec = { pid, name: med.name, col: med.col, ...r };
    S.results.push(rec);
    { const p = cur(); p.deliv++; p.sum += r.score; p.act += r.acting; if (r.tier === 'A') p.A++; if (r.tier === 'D') p.D++;
      if (r.score >= 50) p.healed[pid] = (p.healed[pid] || 0) + 1;
      if (r.excess >= 1 || r.score < 25) p.meiwaku[pid] = (p.meiwaku[pid] || 0) + 1;
      p.ev.stink = (p.ev.stink || 0) + (r.excess >= 1 ? 1 : 0); if (sel.oma) p.ev.oma = (p.ev.oma || 0) + 1; if (grind > 1) p.ev.grind = (p.ev.grind || 0) + 1;
      if (sel.weeds.includes('mikan')) p.ev.mikanuse = (p.ev.mikanuse || 0) + 1; saveST(); }
    const bugsUsed = [...new Set(sel.weeds.filter(k => WEEDS[k].bug))];
    const exFor = { A: 'wow', B: 'smile', C: 'force', D: 'force' }[r.tier];
    const useTxt = pt.use[sel.use];
    const thought = r.excess >= 1 ? pt.smell : pt.hon[r.tier];
    const kidLine = r.tier === 'A' ? ['hina', 'ほんとに 効いてる…？ 図鑑、すごい', 'wow'] : r.tier === 'D' ? ['hina', '…ほんとかな', 'n'] : ['souma', 'やったー！ なおったって！', 'smile'];
    screen(`<div class="deliver">
      <div class="dtop"><b>${pt.name}</b>　「${pt.ail}」</div>
      <div class="dstage" id="dstage">
        <div class="dpt" id="dpt">${face(pt.who, 'sad')}</div>
        <div class="dsay" id="dsay"></div>
        <div class="dthink" id="dthink"></div>
      </div>
      <div class="dmed">${ART.bottle(med.col)}<div><small>モモ「どうぞ！」</small><b>${med.name}</b><span>${[sel.weeds.map(k => WEEDS[k].name).join('＋') || '草なし', WATERS.find(o => o.id === sel.water).name, FINISHES.find(o => o.id === sel.fin).name, USES.find(o => o.id === sel.use).name, sel.oma ? 'おまじない' : ''].filter(Boolean).join('・')}</span></div></div>
      <div class="meter" id="meter"><span>おとなの 演技力</span><div class="mbar"><i id="mfill"></i></div><b id="mval">?</b></div>
      <div class="dres" id="dres"><span>ほんとうに 効いた度</span><b id="dscore">0</b><small>/100</small>${r.excess >= 1 ? `<em>におい −${Math.round(r.excess * 15)}</em>` : ''}</div>
      <div class="dkids" id="dkids"></div>
      <div class="center"><button class="btn hidden" id="dnext" data-act="next">${S.pi === 0 ? 'つぎの 人へ' : 'きょうは おしまい'}</button></div>
    </div>`, 'delscr');
    const q = (fn, ms) => dTimers.push(setTimeout(fn, ms));
    const $ = id => document.getElementById(id);
    let fast = false; // とばした ときは 音と 紙ふぶきを 最後だけに する
    const loud = fn => { if (!fast) fn(); };
    const STAMP = { A: ['はなまる', 'hanamaru'], B: ['よく<br>できました', 'b'], C: ['がんばり<br>ました', 'c'], D: ['もう<br>すこし', 'd'] }[r.tier];
    const steps = [
      () => { $('dsay').innerHTML = `<span class="use">（${useTxt}）</span>`; $('dsay').classList.add('on'); loud(() => FX.sfx('whoosh')); },
      () => {
        $('dpt').innerHTML = face(pt.who, r.excess >= 2 ? 'shock' : exFor); $('dpt').classList.add('pop');
        if (r.excess >= 1) { $('dstage').classList.add('stinky'); loud(() => { FX.sfx('stink'); FX.shake($('dstage'), 8); const pc = FX.center($('dpt')); FX.puffs(pc.x, pc.y, 12, '#A8C27A'); FX.floatText(pc.x + 60, pc.y - 50, 'くさっ', '#5E7A2A', 30); }); }
        else if (r.tier === 'A') { $('dstage').classList.add('glow'); loud(() => { FX.sfx('sparkle'); const pc = FX.center($('dpt')); FX.sparkle(pc.x, pc.y, 20); }); }
      },
      () => {
        $('dpt').innerHTML = face(pt.who, exFor); $('dsay').innerHTML = `<span class="naot">「${pt.say[r.tier]}」</span>`; $('dsay').classList.add('t' + r.tier);
        loud(() => { FX.sfx(r.tier === 'A' ? 'fanfare' : 'ok'); if (r.tier === 'A') { const pc = FX.center($('dsay')); FX.confetti(40, { burst: true, x: pc.x, y: pc.y }); } else FX.shake($('dsay'), 4); });
      },
      () => {
        $('mfill').style.width = r.acting + '%'; $('mfill').className = r.acting >= 70 ? 'hi' : r.acting >= 40 ? 'mid' : 'lo'; countUp($('mval'), r.acting, '%', !fast);
        if (r.acting >= 70) dTimers.push(setTimeout(() => { if (!document.getElementById('mstamp')) { const s = FX.stamp($('meter'), '名演技！', 'act'); s.id = 'mstamp'; } }, fast ? 0 : 1150));
      },
      () => { $('dthink').innerHTML = `<span>ほんね</span>${thought}`; $('dthink').classList.add('on'); loud(() => { FX.sfx(r.tier === 'D' ? 'sad' : 'whoosh'); FX.shake($('dthink'), 5); }); },
      () => {
        $('dres').classList.add('on'); countUp($('dscore'), r.score, '', true);
        $('dkids').innerHTML = talkRow(kidLine[0], kidLine[1], kidLine[2]) + (pt.after ? `<p class="after">${pt.after}</p>` : '') + (bugsUsed.length ? `<p class="after bugs">${bugsUsed.map(k => WEEDS[k].name).join('と ')}は、くすりの あとで 野原に にがしたよ。</p>` : ''); $('dnext').classList.remove('hidden');
        dTimers.push(setTimeout(() => {
          FX.stamp($('dres'), STAMP[0], STAMP[1]);
          if (r.tier === 'A') { FX.confetti(90); FX.sfx('fanfare'); FX.flash('#FFF6C8', 300); }
          else if (r.tier === 'D') FX.sfx('sad');
        }, 1150));
      }
    ];
    let si = 0;
    const run = () => { if (si < steps.length) steps[si++](); };
    [400, 1300, 2100, 2900, 4300, 5300].forEach(ms => q(run, ms));
    S._skip = () => { if (si >= steps.length) return; dTimers.forEach(clearTimeout); dTimers = []; fast = true; while (si < steps.length) run(); };
    document.querySelector('.deliver').addEventListener('click', e => { if (!e.target.closest('#dnext')) S._skip(); });
  }
  function countUp(el, v, suf, sound) {
    const t0 = performance.now(); let lastN = -1;
    const st = () => {
      if (!el.isConnected) return;
      const k = Math.min(1, (performance.now() - t0) / 1100), n = Math.round(v * (1 - Math.pow(1 - k, 3)));
      if (sound && n !== lastN && n % 3 === 0) FX.sfx('count'); lastN = n;
      el.textContent = n + suf; if (k < 1) requestAnimationFrame(st);
    };
    st();
  }

  function nextAfterDeliver() {
    dTimers.forEach(clearTimeout); dTimers = [];
    if (S.pi === 0) { S.pi = 1; lab(); return; }
    nightScreen();
  }

  function nightScreen() {
    const today = S.results.slice(-2);
    const left = S.bag.length;
    screen(`<div class="scroll night">
      <div class="dayhead"><span class="dn">${DAYS[S.day].name}の 夜</span><span class="dp">自由研究ノート</span></div>
      <div class="note">
        ${today.map(r => `<div class="nr"><span class="nf">${face(P(r.pid).who, r.tier === 'A' ? 'wow' : 'force')}</span><div><b>${P(r.pid).name}</b><span>${r.name}</span></div><div class="ns"><small>なおった？</small><b class="ok">なおった！</b><small>ほんとうは ${r.score}</small></div></div>`).join('')}
        <p class="nl">きょうの けっか：<b>2人とも なおった</b>（と 言っていた）</p>
        ${left ? `<p class="nl small">あまった 草 ${left}本は しおしおに なった。</p>` : ''}
        ${S.stealDay ? `<p class="nl small">だまって とった 実の ことは、ヒナが 3人を つれて よその家に あやまりに いった。</p>` : ''}
      </div>
      ${talkRow('souma', 'おれたち てんさいじゃね？', 'smile')}
      ${talkRow('hina', today.some(r => r.tier !== 'A') ? 'ねえ…みんな、ほんとうに なおったのかな…' : 'あした も がんばろう', today.some(r => r.tier !== 'A') ? 'sad' : 'smile')}
      <div class="center"><button class="btn" data-act="nextday">${S.day < 3 ? DAYS[S.day + 1].name + 'へ' : '金曜日 はっぴょう会へ'}</button></div>
    </div>`);
    document.querySelectorAll('.ns .ok').forEach((el, i) => { el.style.visibility = 'hidden'; setTimeout(() => { if (!el.isConnected) return; el.style.visibility = ''; el.classList.add('slam'); FX.sfx('stamp'); }, 500 + i * 450); });
    const nt = $app.querySelector('.night');
    for (let i = 0; i < 14; i++) { const st = document.createElement('i'); st.className = 'nstar'; st.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 30}%;animation-delay:${Math.random() * 2}s`; nt.appendChild(st); }
  }

  /* ================= 金曜日 はっぴょう会 ================= */
  function finale() {
    const rs = S.results;
    const avg = Math.round(rs.reduce((a, r) => a + r.score, 0) / rs.length);
    const act = Math.round(rs.reduce((a, r) => a + r.acting, 0) / rs.length);
    const T = TITLES.find(t => avg >= t.min);
    const best = getBest();
    const isBest = !best || avg > best.score;
    if (isBest) try { localStorage.setItem(LS_BEST, JSON.stringify({ score: avg, title: T.t })); } catch (e) { }
    { const p = cur(); p.plays++; saveST(); } clearRun();
    const sg = shogoFor(cur());
    const top = rs.slice().sort((a, b) => b.score - a.score)[0];
    screen(`<div class="scroll finale">
      <div class="kicker center">金曜日　2年3組　自由研究 はっぴょう会</div>
      <h2 class="center">「草で くすりを 作って 町の みんなを なおす」</h2>
      <div class="big3">
        <div><small>なおった 人</small><b>${rs.length}<i>/${rs.length}人</i></b><span>（みんな やさしい）</span></div>
        <div><small>ほんとうに 効いた度</small><b>${avg}</b><span>へいきん</span></div>
        <div><small>おとなの 演技力</small><b>${act}<i>%</i></b><span>へいきん</span></div>
      </div>
      <div class="titlebox" id="tbox"><small>はっぴょうの しょうごう</small><b>${T.t}</b><p>${T.d}</p>${isBest ? '<em>さいこう記録！</em>' : `<em class="sub">さいこう記録 ${best.score}</em>`}</div>
      <p class="lead center">${pLabel(pKey(today()))}の 称号 見こみ：<b>${sg.main ? sg.main.t : '-'}</b><br><small>（期間が おわると 正式に きまる。タイトルの「研究きろく」で 見られるよ）</small></p>
      <table class="rt"><thead><tr><th>おきゃくさん</th><th>くすり</th><th>効いた</th><th>演技</th></tr></thead><tbody>
        ${rs.map(r => `<tr><td>${P(r.pid).name}</td><td><i class="dot" style="background:${r.col}"></i>${r.name}</td><td class="n">${r.score}</td><td class="n ${r.acting >= 70 ? 'hi' : ''}">${r.acting}%</td></tr>`).join('')}
      </tbody></table>
      <div class="talks">
        <div class="talk sensei"><div class="tf">${face('sensei', 'smile')}</div><div class="tb"><span class="tn">森先生</span>みんな、ほんとうに なおったって 言ってたね。…先生も なおったよ。${top ? `とくに「${top.name}」は すごかった。` : ''}</div></div>
        ${talkRow('souma', 'つぎは のませようぜ！', 'wow')}
        ${talkRow('hina', 'のませない！！', 'shock')}
        ${talkRow('momo', '（おまじない…）', 'smile')}
      </div>
      <p class="safe">ほんものの 草は、おとなと いっしょに。口に 入れない・のまない。ヨウシュヤマゴボウみたいな 毒の 草も あるよ。</p>
      <div class="center"><button class="btn" data-act="again">もういちど</button><div><button class="btn ghost" data-act="totitle">タイトルへ</button></div></div>
    </div>`);
    const nums = $app.querySelectorAll('.big3 b');
    [rs.length, avg, act].forEach((v, i) => { const el = nums[i]; const tail = el.querySelector('i')?.outerHTML || ''; el.innerHTML = `<span class="cn">0</span>${tail}`; setTimeout(() => countUp(el.querySelector('.cn'), v, '', i === 1), 300 + i * 250); });
    const tb = document.getElementById('tbox');
    tb.classList.add('wait'); const dr = document.createElement('div'); dr.className = 'drum'; dr.textContent = 'ドルルルル…'; tb.parentNode.insertBefore(dr, tb);
    FX.sfx('drum');
    setTimeout(() => {
      if (!tb.isConnected) return;
      dr.remove(); tb.classList.remove('wait'); tb.classList.add('reveal');
      FX.sfx('cymbal'); FX.sfx('fanfare'); FX.flash('#FFF6C8', 400);
      const pc = FX.center(tb); FX.confetti(70, { burst: true, x: pc.x, y: pc.y }); FX.confetti(110);
      if (isBest) setTimeout(() => FX.banner('さいこう記録！', 'gold', 1000), 600);
    }, 1500);
  }

  /* ================= 操作 ================= */
  $app.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const act = b.dataset.act;
    if (act === 'start') { clearRun(); start(); }
    else if (act === 'resume') { const r = loadRun(); if (r) { Object.assign(S, { day: r.day, plan: r.plan, results: r.results || [], bag: [], pi: 0 }); dayIntro(); } else start(); }
    else if (act === 'shop') adShop();
    else if (act === 'title') title();
    else if (act === 'again') adBreak().then(start);
    else if (act === 'totitle') adBreak().then(title);
    else if (act === 'zukan') zukanScreen();
    else if (act === 'stats') statsScreen();
    else if (act === 'dayintro') dayIntro();
    else if (act === 'field') field();
    else if (act === 'endfield') endField(false);
    else if (act === 'addw') { if (S.sel.weeds.length < 3) { const k = b.dataset.k; S.sel.weeds.push(k); lab(true); FX.sfx('drop'); const pot = document.querySelector('.pot'), pc = FX.center(pot); FX.leaves(pc.x, pc.y, 10, WEEDS[k].col); FX.shake(pot, 4); labBottle(); } }
    else if (act === 'unw') { S.sel.weeds.splice(+b.dataset.i, 1); lab(true); FX.sfx('tap'); labBottle(); }
    else if (act === 'opt') { S.sel[b.dataset.k] = b.dataset.v; lab(true); FX.sfx('tap'); labBottle(); }
    else if (act === 'oma') { S.sel.oma = !S.sel.oma; lab(true); if (S.sel.oma) { const pc = FX.center(document.querySelector('.oma')); FX.sparkle(pc.x, pc.y, 22, '#F4A6BE'); FX.sfx('sparkle'); } else FX.sfx('tap'); }
    else if (act === 'mute') { FX.setMute(!FX.isMuted()); title(); if (!FX.isMuted()) FX.sfx('ok'); }
    else if (act === 'bgm') { FX.setBgm(!FX.isBgm()); title(); }
    else if (act === 'nomaseru') { FX.sfx('stop'); FX.shake($app.firstElementChild, 6); toast(talkRow('hina', 'ダメ！！ 草ぐすりは のまないの。のむのは お医者さんの くすり だけ！', 'shock') + talkRow('souma', 'ちぇー', 'sad')); }
    else if (act === 'brew') { if (S.sel.fin === 'suri' && S.sel.weeds.length) grindGame(m => brewScene(() => deliver(m))); else brewScene(() => deliver(1)); }
    else if (act === 'next') nextAfterDeliver();
    else if (act === 'nextday') { adBreak().then(() => { if (S.day < 3) { S.day++; dayIntro(); } else finale(); }); }
  });
  function toast(html) {
    const o = document.createElement('div'); o.className = 'toast'; o.innerHTML = html; document.body.appendChild(o);
    setTimeout(() => o.classList.add('out'), 2600); setTimeout(() => o.remove(), 3000);
    o.addEventListener('click', () => o.remove());
  }
  document.addEventListener('keydown', e => { if (S.f && !S.f.over && e.key.startsWith('Arrow')) { S.f.keys[e.key] = true; e.preventDefault(); } });
  document.addEventListener('keyup', e => { if (S.f) S.f.keys[e.key] = false; });

  // Android の 戻るボタン。タイトルなら アプリを とじる、それ以外は 重なりを とじるか タイトルへ（1日の はじめから つづけられる）
  window.appBack = () => {
    const ov = document.querySelector('.ovl.brew'); if (ov) { ov.click(); return true; }
    if (document.querySelector('.ovl')) return true; // すりつぶし中は とじない
    if ($app.querySelector('.title')) return false;
    if (S.f && !S.f.over) { S.f.over = true; stopLoop(); }
    dTimers.forEach(clearTimeout); dTimers = []; title(); return true;
  };

  /* 自動確認用 */
  window.__KG = {
    S, judge, start, dayIntro, field, title, lab, finale, medInfo,
    ff(sec) { for (let i = 0; i < sec * 30; i++) update(1 / 30); draw(); },
    walkTo(x, y) { S.f.tgt = { x, y }; },
    endField: () => endField(false),
    setBag(arr) { S.bag = arr.slice(); },
    brew(sel, grind) { S.sel = Object.assign(newSel(), sel); deliver(grind || 1); },
    skip: () => S._skip && S._skip(),
    brewSkip: () => S._brewSkip && S._brewSkip(),
    next: nextAfterDeliver,
    ST: () => ST, stat, checkAwards, statsScreen, awardShow, setDate(d) { fakeNow = d; },
    best(pid) { // 総当たりで いちばん良い組み合わせ（草3つまで）
      let b = null; const ks = COMMON.concat(['yotsuba'], BUGS, FRUITS);
      for (let i = 0; i < ks.length; i++) for (let j = i; j <= ks.length; j++) for (let l = j; l <= ks.length; l++) for (const w of WATERS) for (const fi of FINISHES) for (const u of USES) for (const om of [false, true]) {
        const sel = { weeds: [ks[i], ks[j], ks[l]].filter(Boolean), water: w.id, fin: fi.id, use: u.id, oma: om };
        const r = judge(pid, sel, fi.grind ? 1.5 : 1); if (!b || r.score > b.r.score) b = { sel, r };
      }
      return b;
    }
  };

  title();
})();
