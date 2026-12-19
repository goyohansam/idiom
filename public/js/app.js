// 관용 표현 v2.1 — 앱 동작
// 기록은 문제를 풀 때마다 이 기기에 바로 적고(localStorage), 서버(파이어베이스)에는 틈틈이 보냅니다.
// 서버가 느리거나 끊겨도 앱은 기다리지 않고 그대로 돌아갑니다.
(function () {
  'use strict';
  var ITEMS = window.ITEMS, MISSIONS = window.MISSIONS, SAY = window.SAY, Art = window.Art, Snd = window.Snd, Pics = window.Pics;
  var BY_ID = {};
  ITEMS.forEach(function (it) { BY_ID[it.id] = it; });
  var $ = function (id) { return document.getElementById(id); };
  var now = function () { return Date.now(); };

  function missionOf(id) { return Math.ceil(id / 10); }
  function idsOf(n) { var a = []; for (var i = (n - 1) * 10 + 1; i <= n * 10; i++) a.push(i); return a; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // ═══════════ 기록(상태) ═══════════
  // S = { v, nick, key, m:{미션:{best,done,ok:[맞힌 표현 번호]}}, w:{표현 번호: ±시각}, miss:{표현 번호: 틀린 횟수},
  //       prog:{미션:{at,ids,opts,ans,kinds} 또는 {at,end:true}}, cel:{rainbow,sun}, seen:[만난 표현 번호], fav:{표현 번호: ±시각}, at }
  //   w 의 값이 +이면 "틀려서 다시 만날 표현", -이면 "다시 만나 맞힘". 기기끼리 합칠 때 더 나중 것을 따릅니다.
  var LS_CUR = 'idiom2_cur', LS_USER = 'idiom2_u_', LS_FS = 'idiom2_fs';
  var S = null;        // 지금 들어온 사람
  var play = null;     // 지금 푸는 판
  var rev = 0;         // 바뀔 때마다 +1 (서버에 보낸 뒤 또 바뀌었는지 알려고)

  function newState(nick, key) {
    return { v: 2, nick: nick, key: key, m: {}, w: {}, miss: {}, prog: {}, cel: {}, seen: [], fav: {}, at: now(), dirty: true };
  }

  // 어디서 온 자료든(이 기기·서버) 모양을 바로잡아 돌려줍니다. 알 수 없는 값은 버립니다.
  function clean(x, nick, key) {
    var o = newState(nick || '', key || '');
    if (!x || typeof x !== 'object') return o;
    if (typeof x.nick === 'string' && !nick) o.nick = x.nick.slice(0, 10);
    if (typeof x.key === 'string' && !key) o.key = x.key;
    o.at = +x.at || 0;
    o.dirty = !!x.dirty;
    var n, k;
    for (n = 1; n <= 10; n++) {
      var m = x.m && x.m[n];
      if (m && typeof m === 'object') {
        var ok = (Array.isArray(m.ok) ? m.ok : []).map(Number).filter(function (id, i, a) { return missionOf(id) === n && BY_ID[id] && a.indexOf(id) === i; });
        o.m[n] = { best: Math.max(0, Math.min(10, +m.best || 0)), done: !!m.done, ok: ok.sort(function (a, b) { return a - b; }) };
      }
      var p = x.prog && x.prog[n];
      if (p && typeof p === 'object' && +p.at) {
        if (p.end) o.prog[n] = { at: +p.at, end: true };
        else if (validProg(p, n)) o.prog[n] = { at: +p.at, ids: p.ids.map(Number), opts: p.opts, ans: p.ans || {}, kinds: (p.kinds && typeof p.kinds === 'object') ? p.kinds : {} };
      }
    }
    if (x.w && typeof x.w === 'object') for (k in x.w) if (BY_ID[k] && +x.w[k]) o.w[k] = +x.w[k];
    if (x.miss && typeof x.miss === 'object') for (k in x.miss) if (BY_ID[k] && +x.miss[k] > 0) o.miss[k] = Math.floor(+x.miss[k]);
    if (x.cel && typeof x.cel === 'object') { if (x.cel.rainbow) o.cel.rainbow = 1; if (x.cel.sun) o.cel.sun = 1; }
    if (Array.isArray(x.seen)) o.seen = x.seen.map(Number).filter(function (id, i, a) { return BY_ID[id] && a.indexOf(id) === i; });
    if (x.fav && typeof x.fav === 'object') for (k in x.fav) if (BY_ID[k] && +x.fav[k]) o.fav[k] = +x.fav[k];
    return o;
  }

  // 풀던 판이 지금 자료와 맞는지(표현 번호 10개가 그 미션 것인지, 보기가 3개씩인지)
  function validProg(p, n) {
    if (!Array.isArray(p.ids) || p.ids.length !== 10 || !p.opts || typeof p.opts !== 'object') return false;
    var want = idsOf(n).join(','), got = p.ids.map(Number).sort(function (a, b) { return a - b; }).join(',');
    if (want !== got) return false;
    return p.ids.every(function (id) {
      var o = p.opts[id];
      return Array.isArray(o) && o.length === 3 && o.indexOf(+id) >= 0 && o.every(function (x) { return BY_ID[x]; });
    });
  }

  // 두 기록 합치기(이 기기 a + 서버 b). 순서를 바꿔 합쳐도, 여러 번 합쳐도 결과가 같습니다.
  function merge(a, b) {
    if (!b) return a;
    var o = newState(a.nick, a.key), n, k;
    o.at = Math.max(a.at || 0, b.at || 0);
    o.dirty = !!a.dirty;
    for (n = 1; n <= 10; n++) {
      var ma = a.m[n], mb = b.m[n];
      if (ma || mb) {
        ma = ma || { best: 0, done: false, ok: [] }; mb = mb || { best: 0, done: false, ok: [] };
        var ok = ma.ok.slice();
        mb.ok.forEach(function (id) { if (ok.indexOf(id) < 0) ok.push(id); });
        o.m[n] = { best: Math.max(ma.best, mb.best), done: ma.done || mb.done, ok: ok.sort(function (x, y) { return x - y; }) };
      }
      var pa = a.prog[n], pb = b.prog[n];
      if (pa || pb) o.prog[n] = (!pb || (pa && pa.at >= pb.at)) ? pa : pb;
    }
    [a.w, b.w].forEach(function (w) { for (k in w) if (!o.w[k] || Math.abs(w[k]) > Math.abs(o.w[k])) o.w[k] = w[k]; });
    [a.miss, b.miss].forEach(function (ms) { for (k in ms) o.miss[k] = Math.max(o.miss[k] || 0, ms[k]); });
    [a.fav, b.fav].forEach(function (f) { for (k in f) if (!o.fav[k] || Math.abs(f[k]) > Math.abs(o.fav[k])) o.fav[k] = f[k]; });
    o.seen = a.seen.slice();
    b.seen.forEach(function (id) { if (o.seen.indexOf(id) < 0) o.seen.push(id); });
    if (a.cel.rainbow || b.cel.rainbow) o.cel.rainbow = 1;
    if (a.cel.sun || b.cel.sun) o.cel.sun = 1;
    return o;
  }

  function loadUser(key) {
    try {
      var raw = localStorage.getItem(LS_USER + key);
      if (!raw) return null;
      var st = clean(JSON.parse(raw));
      return st.key === key && st.nick ? st : null;
    } catch (e) { return null; }
  }
  function saveLocal() {
    if (!S) return;
    try { localStorage.setItem(LS_USER + S.key, JSON.stringify(S)); } catch (e) {}
  }
  // 기록이 바뀔 때마다 부릅니다: 이 기기에 바로 적고, 조금 뒤 서버로 보냅니다.
  function touch() {
    S.at = now(); S.dirty = true; rev++;
    saveLocal();
    scheduleSync(20000);
  }

  // ═══════════ 꽃 규칙 ═══════════
  function answered(p) { return p && p.ans ? Object.keys(p.ans).length : 0; }
  function inProgress(n) { var p = S.prog[n]; return !!(p && !p.end && answered(p) > 0); }
  // 0 씨앗 · 1 새싹(풀기 시작) · 2 꽃(끝까지 풂) · 3 나비꽃(10개를 모두 한 번씩 맞힘)
  function stepOf(n) {
    var m = S.m[n];
    if (m && m.done) return m.ok.length >= 10 ? 3 : 2;
    if (inProgress(n) || (m && m.ok.length)) return 1;
    return 0;
  }
  function counts() {
    var f = 0, b = 0;
    for (var n = 1; n <= 10; n++) { var s = stepOf(n); if (s >= 2) f++; if (s === 3) b++; }
    return { flowers: f, flies: b };
  }
  function wrongIds() {
    return Object.keys(S.w).filter(function (k) { return S.w[k] > 0 && BY_ID[k]; }).map(Number);
  }
  // 보기 3개: 정답 + 같은 갈래의 다른 표현 2개. 뜻이 같은 표현(sim)은 오답으로 나오지 않습니다.
  function makeOpts(id) {
    var it = BY_ID[id];
    var pool = ITEMS.filter(function (x) { return x.c === it.c && x.id !== id && !(it.sim && x.sim === it.sim); });
    return shuffle([id].concat(shuffle(pool).slice(0, 2).map(function (x) { return x.id; })));
  }

  // 문제 모양: 1 뜻 보고 표현 · 2 상황 보고 표현 · 3 표현 보고 뜻. 한 판에 같은 비율로 섞습니다.
  function makeKinds(ids) {
    var base = window.USE_SITUATION ? [1, 2, 3] : [1, 3], list = [], kinds = {};
    for (var i = 0; i < ids.length; i++) list.push(base[i % base.length]);
    list = shuffle(list);
    ids.forEach(function (id, j) { kinds[id] = list[j]; });
    return kinds;
  }
  function kindOf(p, id) {
    var k = +(p.kinds && p.kinds[id]) || 1;
    if (k === 2 && !(window.USE_SITUATION && BY_ID[id].s)) k = 1;
    return k === 2 || k === 3 ? k : 1;
  }
  // 만난 표현: 만나기 카드에서 봤거나 한 번이라도 풀어 본 표현
  function isMet(id) {
    var m = S.m[missionOf(id)];
    return S.seen.indexOf(id) >= 0 || !!S.w[id] || !!(m && m.ok.indexOf(id) >= 0);
  }
  function metCount() { return ITEMS.filter(function (it) { return isMet(it.id); }).length; }
  function markSeen(id) { if (S.seen.indexOf(id) < 0) { S.seen.push(id); return true; } return false; }
  // 표현 그림. 아직 그림이 없는 표현은 그 미션의 꽃 친구가 대신 나옵니다.
  function picOf(id) {
    var svg = Pics && Pics.svg(id);
    if (svg) return svg;
    var ms = MISSIONS[missionOf(id) - 1];
    return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="120" height="120" rx="24" fill="' + ms.fill + '"/>'
      + '<g transform="translate(12 10) scale(.8)">' + Art.headInner(ms.key, 'open') + '</g></svg>';
  }
  function setListen(btn, text) {
    btn.classList.toggle('hidden', !Snd.canSay);
    btn.innerHTML = Art.ICON.sound + '듣기';
    btn.onclick = function () { Snd.say(text); };
  }

  // ═══════════ 화면 바꾸기 ═══════════
  var VIEWS = ['login', 'garden', 'meet', 'quiz', 'result', 'book'];
  var view = '';
  function show(name) {
    view = name;
    VIEWS.forEach(function (v) { $('view-' + v).classList.toggle('on', v === name); });
    $('app').className = (name === 'garden' || name === 'book') ? 'wide' : name === 'quiz' ? 'mid' : '';
    if (name !== 'quiz') hideSheet();
    clearTimeout(toastT); $('toast').classList.add('hidden');
    window.scrollTo(0, 0);
  }

  var toastT = 0;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.add('hidden'); }, 2200);
  }

  // 알림 창. yes/no 글자를 주고, 누른 쪽(true/false)을 돌려줍니다. no 가 없으면 단추 하나.
  function ask(o) {
    return new Promise(function (res) {
      var art = $('modal-art');
      art.className = 'modal-art' + (o.art ? '' : ' hidden') + (o.wide ? ' wide' : '');
      art.innerHTML = o.art || '';
      $('modal-title').textContent = o.title || '';
      $('modal-msg').textContent = o.msg || '';
      $('modal-yes').textContent = o.yes || '좋아요';
      $('modal-no').textContent = o.no || '';
      $('modal-no').classList.toggle('hidden', !o.no);
      $('modal').classList.remove('hidden');
      function done(v) { $('modal').classList.add('hidden'); $('modal-yes').onclick = $('modal-no').onclick = null; res(v); }
      $('modal-yes').onclick = function () { done(true); };
      $('modal-no').onclick = function () { done(false); };
    });
  }

  // ═══════════ 첫 화면 ═══════════
  var pending = null;   // 이 기기에 남아 있는 지난번 사람
  function showLogin(formOnly) {
    var cur = null;
    try { cur = localStorage.getItem(LS_CUR); } catch (e) {}
    pending = !formOnly && cur ? loadUser(cur) : null;
    $('login-back').classList.toggle('hidden', !pending);
    $('login-form').classList.toggle('hidden', !!pending);
    if (pending) $('back-name').textContent = pending.nick + ' 님, 반가워요!';
    $('login-msg').textContent = '';
    $('in-pin').value = '';
    show('login');
  }

  async function sha256(text) {
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.prototype.map.call(new Uint8Array(buf), function (b) { return (b < 16 ? '0' : '') + b.toString(16); }).join('');
  }

  var busy = false;
  function setBusy(on, msg) {
    busy = on;
    $('btn-enter').disabled = on;
    $('login-msg').textContent = msg || '';
  }

  async function submitLogin() {
    if (busy) return;
    var nick = $('in-nick').value.replace(/\s+/g, ' ').trim();
    var pin = $('in-pin').value.trim();
    if (!nick) { $('login-msg').textContent = '별명을 써 주세요.'; $('in-nick').focus(); return; }
    if (!/^\d{4}$/.test(pin)) { $('login-msg').textContent = '비밀 숫자 4자리를 써 주세요.'; $('in-pin').focus(); return; }
    if (!(window.crypto && crypto.subtle)) { $('login-msg').textContent = '이 주소에서는 들어갈 수 없어요. https:// 로 시작하는 주소로 열어 주세요.'; return; }
    setBusy(true, '정원을 찾고 있어요…');
    try {
      // 비밀 숫자는 어디에도 그대로 두지 않습니다. 별명과 섞어 알아볼 수 없는 글자(열쇠)로 바꿔서만 씁니다.
      var key = await sha256('idiom|' + nick + '|' + pin);
      var local = loadUser(key);
      if (local) { enter(local); return; }             // 이 기기에서 하던 사람
      for (;;) {
        var r = await remoteGet(key);
        if (r.state === 'ok' && r.data) { var st = merge(newState(nick, key), clean(r.data, nick, key)); st.dirty = false; enter(st); return; }
        if (r.state === 'ok' || r.state === 'off') {
          var yes = await ask({
            art: Art.friendSVG('tulip', 1), title: '처음 오셨나요?',
            msg: '‘' + nick + '’ 님의 새 정원을 만들어요.\n이 별명과 숫자를 꼭 기억해 주세요.\n\n전에 하던 분이면 별명과 숫자를 다시 확인해 주세요.',
            yes: '새로 시작', no: '다시 쓰기'
          });
          if (yes) enter(newState(nick, key));
          return;
        }
        var go = await ask({
          title: '인터넷 연결이 약해요',
          msg: '지금은 서버에서 정원을 찾지 못했어요.\n이 기기에서 먼저 시작해도 돼요. 전에 하던 기록은 연결되면 저절로 합쳐져요.',
          yes: '이 기기에서 시작', no: '다시 찾아보기'
        });
        if (go) { enter(newState(nick, key)); return; }
      }
    } catch (e) {
      $('login-msg').textContent = '잠깐 문제가 생겼어요. 다시 눌러 주세요.';
    } finally {
      setBusy(false, $('login-msg').textContent === '정원을 찾고 있어요…' ? '' : $('login-msg').textContent);
    }
  }

  function enter(st) {
    S = st; play = null; rev++;
    try { localStorage.setItem(LS_CUR, S.key); } catch (e) {}
    saveLocal();
    showGarden();
    syncNow();
  }

  // ═══════════ 정원 ═══════════
  function showGarden() {
    play = null;
    renderGarden();
    $('tiles').classList.add('enter');
    show('garden');
    celebrate();
  }

  function renderGarden() {
    $('g-nick').textContent = S.nick + ' 님';
    var c = counts();
    $('g-count').textContent = c.flowers ? ('꽃 ' + c.flowers + '송이' + (c.flies ? ' · 나비 ' + c.flies + '마리' : '')) : '씨앗을 눌러 시작해요';
    $('g-rainbow').classList.toggle('hidden', c.flowers < 10);
    $('g-sun').classList.toggle('hidden', c.flies < 10);
    var box = $('tiles');
    box.innerHTML = '';
    box.classList.remove('enter');
    MISSIONS.forEach(function (ms, i) {
      var n = ms.n, step = stepOf(n), m = S.m[n], live = inProgress(n);
      var b = document.createElement('button');
      b.className = 'tile' + (live ? ' live' : '');
      b.style.setProperty('--i', i);
      if (step >= 2) { b.style.setProperty('--fill', ms.fill); b.style.setProperty('--deep', ms.deep); }
      var st = live ? '이어 하기 ' + answered(S.prog[n]) + '/10' : (m && m.done) ? m.best + '/10' : '시작';
      b.innerHTML = '<span class="t-no">' + n + ' <small>' + ITEMS[(n - 1) * 10].c + '</small></span>'
        + Art.friendSVG(ms.key, step) + '<span class="t-name"></span><span class="t-st"></span>';
      b.querySelector('.t-name').textContent = ms.name;
      b.querySelector('.t-st').textContent = st;
      b.setAttribute('aria-label', '미션 ' + n + ' ' + ms.name + ', ' + ['씨앗', '새싹', '꽃', '나비꽃'][step] + ', ' + st);
      b.onclick = function () { openMission(n); };
      box.appendChild(b);
    });
    var w = wrongIds().length;
    $('btn-review').classList.toggle('hidden', !w);
    $('review-n').textContent = w + '개';
    $('book-count').textContent = metCount() + '/100';
  }

  // 꽃 10송이 → 무지개, 나비 10마리 → 해. 한 번씩만 알려 줍니다.
  function celebrate() {
    var c = counts();
    if (c.flies >= 10 && !S.cel.sun) {
      S.cel.sun = 1; S.cel.rainbow = 1; touch();
      ask({ art: Art.sunSVG(), title: '나비 10마리가 모두 왔어요!', msg: '표현 100개를 모두 맞혔어요.\n정원에 해가 떴어요.', yes: '좋아요' });
    } else if (c.flowers >= 10 && !S.cel.rainbow) {
      S.cel.rainbow = 1; touch();
      ask({ art: Art.rainbowSVG(), wide: true, title: '꽃 10송이가 모두 피었어요!', msg: '정원에 무지개가 떴어요.\n틀린 표현을 다시 만나 맞히면 나비도 와요.', yes: '좋아요' });
    }
  }

  // ═══════════ 만나기(풀기 전에 표현 카드 10장) ═══════════
  var meet = null;
  function openMission(n) {
    var m = S.m[n];
    if (!(m && m.done) && !inProgress(n)) showMeet(n); else startMission(n);
  }
  function showMeet(n) {
    meet = { n: n, ids: idsOf(n), pos: 0 };
    show('meet');
    renderMeet();
  }
  function renderMeet() {
    var id = meet.ids[meet.pos], it = BY_ID[id], last = meet.pos === meet.ids.length - 1;
    $('meet-title').textContent = MISSIONS[meet.n - 1].name + ' · 만나기';
    $('meet-prev').classList.toggle('invisible', meet.pos === 0);
    $('m-pic').innerHTML = picOf(id);
    $('m-cat').textContent = it.c + ' · ' + (meet.pos + 1) + '/' + meet.ids.length;
    $('m-word').textContent = it.a;
    setListen($('m-listen'), it.a);
    $('m-q').textContent = it.q;
    labeled($('m-ex'), '예문', it.e);
    $('m-dots').innerHTML = meet.ids.map(function (x, i) { return '<i class="' + (i === meet.pos ? 'on' : '') + '"></i>'; }).join('');
    $('meet-next').textContent = last ? '풀기 시작' : '다음';
    $('meet-skip').classList.toggle('hidden', last);
    if (markSeen(id)) touch();
  }
  function meetGo(d) {
    if (!meet) return;
    var np = meet.pos + d;
    if (np < 0) return;
    if (np >= meet.ids.length) { startMission(meet.n); return; }
    meet.pos = np;
    renderMeet();
    window.scrollTo(0, 0);
  }

  // ═══════════ 풀기 ═══════════
  function startMission(n, fresh) {
    var p = S.prog[n];
    if (fresh || !p || p.end || !validProg(p, n)) {
      var ids = shuffle(idsOf(n)), opts = {};
      ids.forEach(function (id) { opts[id] = makeOpts(id); });
      p = { at: now(), ids: ids, opts: opts, ans: {}, kinds: makeKinds(ids) };
    }
    play = { kind: 'mission', n: n, p: p, pos: Math.min(answered(p), 9), streak: 0, step0: stepOf(n), wasDone: !!(S.m[n] && S.m[n].done), closed: false };
    show('quiz');
    renderQ();
  }

  function startReview() {
    var ids = shuffle(wrongIds()).slice(0, 10), opts = {};
    if (!ids.length) return;
    ids.forEach(function (id) { opts[id] = makeOpts(id); });
    play = { kind: 'review', p: { ids: ids, opts: opts, ans: {}, kinds: makeKinds(ids) }, pos: 0, streak: 0, fixed: 0, flown: [] };
    show('quiz');
    renderQ();
  }

  function renderQ() {
    var p = play.p, id = p.ids[play.pos], it = BY_ID[id], chosen = p.ans[id];
    $('q-mission').textContent = play.kind === 'review' ? '다시 만나는 표현' : MISSIONS[play.n - 1].name;
    $('btn-prev').classList.toggle('invisible', play.pos === 0);
    $('petals').innerHTML = p.ids.map(function (x, i) {
      var a = p.ans[x];
      return '<i class="' + (a == null ? '' : a === x ? 'ok' : 'no') + (i === play.pos ? ' cur' : '') + '"></i>';
    }).join('');
    var kind = kindOf(p, id);
    $('q-cat').textContent = it.c;
    $('q-ask').textContent = ['이 뜻에 맞는 표현은?', '이 말에 어울리는 표현은?', '이 표현의 뜻은?'][kind - 1] + ' (' + (play.pos + 1) + '/' + p.ids.length + ')';
    $('q-text').textContent = kind === 2 ? '“' + it.s + '”' : kind === 3 ? it.a : it.q;
    $('q-text').className = 'q-text' + (kind === 2 ? ' talk' : '');
    var box = $('opts');
    box.innerHTML = '';
    p.opts[id].forEach(function (oid) {
      var b = document.createElement('button');
      b.className = 'opt' + (kind === 3 ? ' long' : '');
      b.textContent = kind === 3 ? BY_ID[oid].q : BY_ID[oid].a;
      if (chosen != null) {
        b.disabled = true;
        if (oid === id) { b.classList.add('good'); b.insertAdjacentHTML('beforeend', '<small>정답</small>'); }
        else if (oid === chosen) { b.classList.add('miss'); b.insertAdjacentHTML('beforeend', '<small>' + (kind === 3 ? '내가 고른 뜻' : '내가 고른 말') + '</small>'); }
        else b.classList.add('dim');
      } else {
        b.onclick = function () { choose(oid); };
      }
      box.appendChild(b);
    });
    if (chosen != null) showSheet(it, chosen, kind); else hideSheet();
  }

  function choose(oid) {
    var p = play.p, id = p.ids[play.pos], t = now();
    if (p.ans[id] != null) return;
    p.ans[id] = oid; p.at = t;
    var n = missionOf(id), ok = oid === id;
    var m = S.m[n] || (S.m[n] = { best: 0, done: false, ok: [] });
    var before = stepOf(n);
    markSeen(id);
    if (ok) {
      Snd.good();
      if (m.ok.indexOf(id) < 0) m.ok.push(id);
      if (S.w[id] > 0) { S.w[id] = -t; if (play.kind === 'review') play.fixed++; }
      play.streak++;
    } else {
      S.w[id] = t;
      S.miss[id] = (S.miss[id] || 0) + 1;
      play.streak = 0;
    }
    if (play.kind === 'mission') {
      S.prog[play.n] = p;
      if (answered(p) >= p.ids.length) closeMission();      // 마지막 문제를 풀면 바로 꽃이 핍니다(결과를 안 보고 닫아도)
    } else if (ok && before !== 3 && stepOf(n) === 3 && play.flown.indexOf(n) < 0) {
      play.flown.push(n);                                    // 다시 만나 맞혀서 나비가 온 미션
    }
    touch();
    renderQ();
    if (ok && (play.streak === 3 || play.streak === 5 || play.streak === 10)) toast(play.streak + SAY.streak[0]);
  }

  function closeMission() {
    var n = play.n, p = play.p, m = S.m[n];
    var score = p.ids.filter(function (id) { return p.ans[id] === id; }).length;
    m.done = true;
    m.best = Math.max(m.best, score);
    S.prog[n] = { at: now(), end: true };
    play.closed = true; play.score = score;
  }

  // 설명 카드
  function showSheet(it, chosen, kind) {
    var ok = chosen === it.id, ms = MISSIONS[missionOf(it.id) - 1];
    $('sh-face').innerHTML = Art.headSVG(ms.key, ok ? 'happy' : 'soft');
    var say = $('sh-say');
    say.className = 'sh-say ' + (ok ? 'good' : 'miss');
    say.textContent = ok ? SAY.good[it.id % SAY.good.length] : SAY.miss[it.id % SAY.miss.length];
    $('sh-word').textContent = it.a;
    setListen($('sh-listen'), it.a);
    $('sh-d').textContent = it.d;
    labeled($('sh-ex'), '예문', it.e);
    var mine = $('sh-mine');
    mine.classList.toggle('hidden', ok);
    if (!ok && kind === 3) labeled(mine, '내가 고른 뜻', '‘' + BY_ID[chosen].a + '’의 뜻이에요.');
    else if (!ok) labeled(mine, '내가 고른 말', '‘' + BY_ID[chosen].a + '’ — ' + BY_ID[chosen].q);
    var sims = it.sim ? ITEMS.filter(function (x) { return x.sim === it.sim && x.id !== it.id; }).map(function (x) { return x.a; }) : [];
    var sim = $('sh-sim');
    sim.classList.toggle('hidden', !sims.length);
    if (sims.length) labeled(sim, '비슷한 말', sims.join(', '));
    var last = play.pos >= play.p.ids.length - 1;
    $('btn-next').textContent = last ? '결과 보기' : '다음';
    var sheet = $('sheet');
    var fresh = sheet.classList.contains('hidden');
    sheet.classList.remove('hidden');
    // 카드가 보기를 가리지 않도록, 카드 높이만큼 아래 여백을 두고 필요하면 조금 올려 줍니다.
    var h = $('sheet-in').offsetHeight;
    $('view-quiz').style.paddingBottom = (h + 8) + 'px';
    if (fresh) $('sheet-in').scrollTop = 0;
    var over = document.documentElement.scrollHeight - window.innerHeight;
    if (over > 0) window.scrollTo({ top: over, behavior: 'smooth' });
  }
  function hideSheet() {
    $('sheet').classList.add('hidden');
    $('view-quiz').style.paddingBottom = '';
  }
  function labeled(el, label, text) {
    el.textContent = '';
    var b = document.createElement('b');
    b.textContent = label;
    el.appendChild(b);
    el.appendChild(document.createTextNode(text));
  }

  function next() {
    if (!play) return;
    if (play.pos < play.p.ids.length - 1) {
      play.pos++;
      hideSheet();
      renderQ();
      window.scrollTo(0, 0);
    } else if (answered(play.p) >= play.p.ids.length) {
      showResult();
    }
  }
  function prev() {
    if (!play || play.pos === 0) return;
    play.pos--;
    renderQ();
  }

  // ═══════════ 결과 ═══════════
  function showResult() {
    var art = $('r-art'), w = wrongIds().length, say, title, score, msg, bloom = false;
    if (play.kind === 'mission') {
      var n = play.n, ms = MISSIONS[n - 1], step = stepOf(n);
      if (step === 3 && play.step0 !== 3) { say = SAY.fly; bloom = !play.wasDone; }
      else if (!play.wasDone) { say = SAY.bloom; bloom = true; }
      else say = SAY.again;
      art.innerHTML = Art.friendSVG(ms.key, step);
      title = ms.name + (play.wasDone ? '' : '에 꽃이 피었어요');
      score = play.score + ' / 10';
      msg = step === 3 ? '표현 10개를 모두 맞혀서 나비가 왔어요.' : '틀린 표현을 다시 만나 맞히면 나비가 와요.';
      $('btn-r-again').classList.remove('hidden');
    } else {
      var fly = play.flown[0];
      var key = MISSIONS[(fly || missionOf(play.p.ids[0])) - 1].key;
      art.innerHTML = Art.friendSVG(key, fly ? 3 : 2, 'happy');
      say = fly ? SAY.fly : (play.fixed ? SAY.good[1] : SAY.miss[0]);
      title = '다시 만난 표현';
      score = play.fixed + ' / ' + play.p.ids.length;
      msg = play.flown.length ? play.flown.map(function (x) { return MISSIONS[x - 1].name; }).join(', ') + '에 나비가 왔어요.'
        : w ? '아직 ' + w + '개가 남았어요. 천천히 다시 만나요.' : '틀린 표현을 모두 맞혔어요!';
      $('btn-r-again').classList.add('hidden');
    }
    art.classList.toggle('bloom', bloom);
    if (bloom || say === SAY.fly) { petals(play.kind === 'mission' ? MISSIONS[play.n - 1].deep : '#F6C3D3'); Snd.bloom(); }
    $('r-say').textContent = say;
    $('r-title').textContent = title;
    $('r-score').textContent = score;
    $('r-msg').textContent = msg;
    $('btn-r-review').classList.toggle('hidden', !w);
    $('r-review-n').textContent = w + '개';
    // 다시 만날 표현이 있으면 그 단추가 큰 단추, 없으면 "정원으로"가 큰 단추
    $('btn-r-garden').className = w ? 'btn soft' : 'btn';
    show('result');
    syncNow();
  }

  // ═══════════ 내 표현 수첩 ═══════════
  var bookTab = '속담';
  function showBook() {
    renderBook();
    show('book');
  }
  function favIds() { return Object.keys(S.fav).filter(function (k) { return S.fav[k] > 0 && BY_ID[k]; }).map(Number); }
  function renderBook() {
    var cats = ['속담', '관용구', '고사성어', '♥'];
    $('book-n').textContent = metCount() + '/100';
    var tabs = $('book-tabs');
    tabs.innerHTML = '';
    cats.forEach(function (c) {
      var list = c === '♥' ? favIds() : ITEMS.filter(function (it) { return it.c === c; });
      var b = document.createElement('button');
      b.className = 'tab' + (c === bookTab ? ' on' : '');
      b.textContent = (c === '♥' ? '♥ 좋아요' : c) + ' ' + list.length;
      b.onclick = function () { bookTab = c; renderBook(); };
      tabs.appendChild(b);
    });
    var items = bookTab === '♥' ? favIds().sort(function (a, b) { return a - b; }).map(function (id) { return BY_ID[id]; })
      : ITEMS.filter(function (it) { return it.c === bookTab; });
    $('book-hint').textContent = bookTab === '♥' ? (items.length ? '' : '카드를 열어 ♥를 누르면 여기에 모여요.') : '만난 표현을 누르면 카드가 열려요. 씨앗은 아직 안 만난 표현이에요.';
    var box = $('book');
    box.innerHTML = '';
    items.forEach(function (it) {
      var met = isMet(it.id), b = document.createElement('button');
      b.className = 'bk' + (met ? '' : ' lock');
      if (met) {
        b.innerHTML = picOf(it.id) + '<span></span>' + (S.fav[it.id] > 0 ? '<em>♥</em>' : '');
        b.querySelector('span').textContent = it.a;
        b.onclick = function () { openCard(it.id); };
      } else {
        b.innerHTML = Art.seedSVG() + '<span>미션 ' + missionOf(it.id) + '</span>';
        b.setAttribute('aria-label', '아직 안 만난 표현, 미션 ' + missionOf(it.id));
        b.onclick = function () { toast(MISSIONS[missionOf(it.id) - 1].name + '에서 만나요'); };
      }
      box.appendChild(b);
    });
  }
  function openCard(id) {
    var it = BY_ID[id];
    $('c-pic').innerHTML = picOf(id);
    $('c-cat').textContent = it.c + ' · ' + MISSIONS[missionOf(id) - 1].name;
    $('c-word').textContent = it.a;
    setListen($('c-listen'), it.a);
    $('c-q').textContent = it.q;
    $('c-d').textContent = it.d;
    labeled($('c-ex'), '예문', it.e);
    function drawFav() { $('c-fav').textContent = S.fav[id] > 0 ? '♥ 좋아하는 표현이에요' : '♡ 좋아하는 표현으로'; $('c-fav').classList.toggle('faved', S.fav[id] > 0); }
    drawFav();
    $('c-fav').onclick = function () { S.fav[id] = S.fav[id] > 0 ? -now() : now(); touch(); drawFav(); };
    $('c-close').onclick = function () { $('cardm').classList.add('hidden'); if (view === 'book') renderBook(); };
    $('cardm').classList.remove('hidden');
    $('cardm').firstElementChild.scrollTop = 0;
  }

  // 꽃잎 몇 장이 위에서 흩날립니다(2초쯤). "움직임 줄이기"를 켠 기기에서는 하지 않습니다.
  function petals(color) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var box = document.createElement('div');
    box.className = 'pfall';
    for (var i = 0; i < 12; i++) {
      var p = document.createElement('i');
      p.style.left = (4 + Math.random() * 92) + '%';
      p.style.background = i % 3 ? color : '#FFE08A';
      p.style.animationDelay = (Math.random() * 0.7) + 's';
      p.style.animationDuration = (1.5 + Math.random() * 0.9) + 's';
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 3400);
  }

  // ═══════════ 서버와 맞추기 ═══════════
  var SYNC = null, syncOff = false, syncP = null, syncT = 0, syncing = false, syncedAt = 0, syncTries = 0, legacy = false;

  function startSync() {
    var cfg = window.FIREBASE_CONFIG;
    // 내 컴퓨터 미리보기(localhost)에서는 실제 서버에 보내지 않습니다. 꼭 보내 보려면 주소 끝에 ?sync
    var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]sync\b/.test(location.search);
    if (!cfg || !cfg.apiKey || local) { syncOff = true; return; }
    syncTries++;
    syncP = import('./sync.js?v=' + (window.APP_V || ''))
      .then(function (mod) { return mod.create(cfg); })
      .then(function (s) { SYNC = s; syncTries = 0; if (S) syncNow(); return s; });
    syncP.catch(function () {
      syncP = null;
      if (syncTries < 5) setTimeout(startSync, syncTries * 20000);   // 접속이 안 되면 조금 뒤 다시
    });
  }

  function wait(p, ms) {
    return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); })]);
  }

  // 들어갈 때: 서버에 이 열쇠의 정원이 있는지. { state: 'ok', data } | { state: 'off' } | { state: 'fail' }
  async function remoteGet(key) {
    if (syncOff) return { state: 'off' };
    try {
      if (!syncP) startSync();
      var s = SYNC || await wait(syncP, 9000);
      return { state: 'ok', data: await wait(s.open(key), 9000) };
    } catch (e) { return { state: 'fail' }; }
  }

  function scheduleSync(ms) {
    if (syncOff || syncT) return;
    syncT = setTimeout(function () { syncT = 0; syncNow(); }, ms);
  }

  // 서버 기록과 이 기기 기록을 합쳐서 양쪽에 똑같이 적습니다.
  function syncNow() {
    if (syncOff || !S || !SYNC || syncing) return;
    syncing = true;
    var key = S.key, rev0 = rev, me = S, merged = null;
    SYNC.sync(key, function (remote) {
      var mg = merged = merge(S && S.key === key ? S : me, clean(remote, me.nick, key));
      var d = { v: 2, nick: mg.nick, m: mg.m, w: mg.w, miss: mg.miss, prog: mg.prog, cel: mg.cel, at: mg.at };
      if (!legacy) { d.seen = mg.seen; d.fav = mg.fav; }
      return d;
    }).then(function () {
      syncing = false;
      if (!S || S.key !== key) return;
      var st = merge(S, merged);
      st.dirty = rev !== rev0;
      // 지금 풀고 있는 판은 이 기기 것이 맞습니다.
      if (play && play.kind === 'mission' && !play.closed && answered(play.p) > 0) st.prog[play.n] = play.p;
      S = st;
      saveLocal();
      syncedAt = now();
      if (view === 'garden') { renderGarden(); celebrate(); }
      if (S.dirty) scheduleSync(20000);
    }).catch(function (e) {
      syncing = false;
      // 새 보안 규칙(v2.1)을 아직 게시하지 않았으면 새 칸을 빼고 예전 모양으로 한 번 더 보냅니다.
      if (e && e.code === 'permission-denied' && !legacy) { legacy = true; syncNow(); return; }
      scheduleSync(45000);
    });
  }

  // ═══════════ 설정 ═══════════
  function openSet() {
    var fs = 1;
    try { fs = +localStorage.getItem(LS_FS) || 1; } catch (e) {}
    Array.prototype.forEach.call($('fs-pick').children, function (b) { b.classList.toggle('on', +b.dataset.fs === fs); });
    drawSnd();
    $('set-me').classList.toggle('hidden', !S);
    $('set-switch').classList.toggle('hidden', !S);
    if (S) {
      $('set-nick').textContent = S.nick + ' 님의 정원';
      $('set-sync').textContent = syncOff ? '지금은 이 기기에만 저장돼요.'
        : S.dirty ? (navigator.onLine === false ? '인터넷이 연결되면 서버에 저장돼요.' : '곧 서버에 저장돼요.')
        : syncedAt ? '서버에 저장됐어요. 다른 기기에서도 이어서 할 수 있어요.' : '서버와 맞추는 중이에요.';
    }
    $('ver').textContent = /^_/.test(window.APP_V || '_') ? '미리보기' : window.APP_V;
    $('set').classList.remove('hidden');
  }
  function drawSnd() {
    Array.prototype.forEach.call($('snd-pick').children, function (b) { b.classList.toggle('on', (b.dataset.snd === '1') === Snd.isOn()); });
  }
  function setFs(fs) {
    document.documentElement.className = fs > 1 ? 'fs' + fs : '';
    try { localStorage.setItem(LS_FS, fs); } catch (e) {}
    Array.prototype.forEach.call($('fs-pick').children, function (b) { b.classList.toggle('on', +b.dataset.fs === fs); });
    if (view === 'quiz' && !$('sheet').classList.contains('hidden')) $('view-quiz').style.paddingBottom = ($('sheet-in').offsetHeight + 8) + 'px';
  }

  // ═══════════ 시작 ═══════════
  function boot() {
    ['ic-home-1', 'ic-home-2'].forEach(function (id) { $(id).outerHTML = Art.ICON.home; });
    ['ic-gear-1', 'ic-gear-2'].forEach(function (id) { $(id).outerHTML = Art.ICON.gear; });
    ['ic-back', 'ic-back2'].forEach(function (id) { $(id).outerHTML = Art.ICON.back; });
    ['ic-flower', 'ic-flower2', 'ic-flower3'].forEach(function (id) { $(id).outerHTML = Art.ICON.flower; });
    $('hub-1').href = $('hub-2').href = window.HUB_URL;
    $('hero-art').innerHTML = Art.friendSVG('tulip', 2) + Art.friendSVG('sun', 2, 'happy') + Art.friendSVG('cherry', 2);
    $('g-rainbow').innerHTML = Art.rainbowSVG();
    $('g-sun').innerHTML = Art.sunSVG();

    $('btn-continue').onclick = function () { if (pending) enter(pending); };
    $('btn-other').onclick = function () { showLogin(true); $('in-nick').value = ''; $('in-nick').focus(); };
    $('btn-enter').onclick = submitLogin;
    $('in-nick').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('in-pin').focus(); } });
    $('in-pin').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submitLogin(); } });
    $('in-pin').addEventListener('input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 4); });

    $('btn-review').onclick = startReview;
    $('btn-book').onclick = showBook;
    $('book-garden').onclick = showGarden;
    $('meet-garden').onclick = showGarden;
    $('meet-prev').onclick = function () { meetGo(-1); };
    $('meet-next').onclick = function () { meetGo(1); };
    $('meet-skip').onclick = function () { if (meet) startMission(meet.n); };
    // 만나기 카드는 옆으로 밀어서도 넘깁니다.
    var sx = null, sy = 0;
    $('mcard').addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    $('mcard').addEventListener('touchend', function (e) {
      if (sx == null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) meetGo(dx < 0 ? 1 : -1);
    }, { passive: true });
    $('snd-pick').onclick = function (e) { var b = e.target.closest('button'); if (b) { Snd.set(b.dataset.snd === '1'); drawSnd(); if (Snd.isOn()) Snd.good(); } };
    $('btn-prev').onclick = prev;
    $('btn-next').onclick = next;
    $('btn-garden').onclick = showGarden;
    $('btn-r-garden').onclick = showGarden;
    $('btn-r-review').onclick = startReview;
    $('btn-r-again').onclick = function () { if (play && play.kind === 'mission') startMission(play.n, true); };

    $('btn-set-1').onclick = $('btn-set-2').onclick = openSet;
    $('set-close').onclick = function () { $('set').classList.add('hidden'); };
    $('fs-pick').onclick = function (e) { var b = e.target.closest('button'); if (b) setFs(+b.dataset.fs); };
    $('set-switch').onclick = function () {
      $('set').classList.add('hidden');
      syncNow();
      S = null; play = null;
      showLogin(true);
      $('in-nick').value = '';
    };

    // 화면을 떠날 때·다시 연결됐을 때 서버로 보냅니다.
    document.addEventListener('visibilitychange', function () { if (document.hidden && S && S.dirty) syncNow(); });
    window.addEventListener('online', function () { if (!SYNC && !syncP) startSync(); else if (S && S.dirty) syncNow(); });

    showLogin(false);
    startSync();
  }

  // 시험할 때 들여다보는 창구(화면에는 쓰이지 않음)
  window.__idiom = { merge: merge, clean: clean, newState: newState, makeOpts: makeOpts, makeKinds: makeKinds, state: function () { return S; } };

  boot();
})();
