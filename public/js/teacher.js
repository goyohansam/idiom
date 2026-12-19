// 관용 표현 — 선생님용 화면: 진도표 · 많이 틀린 표현 · 엑셀로 받기 (보기 전용)
(function () {
  'use strict';
  var ITEMS = window.ITEMS, MISSIONS = window.MISSIONS;
  var $ = function (id) { return document.getElementById(id); };
  var API = null, rows = [], sort = 'recent', first = false;

  function view(id) { ['t-gate', 't-list'].forEach(function (v) { $(v).classList.toggle('on', v === id); }); window.scrollTo(0, 0); }
  function sub(t) { $('gate-sub').textContent = t; }
  async function sha256(text) {
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.prototype.map.call(new Uint8Array(buf), function (b) { return (b < 16 ? '0' : '') + b.toString(16); }).join('');
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function day(ms) {
    if (!ms) return '-';
    var d = new Date(ms);
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  // 한 학생의 기록을 표에 쓰기 좋은 모양으로
  function norm(d) {
    var m = d.m || {}, prog = d.prog || {}, w = d.w || {}, cells = [], flowers = 0, flies = 0, n;
    for (n = 1; n <= 10; n++) {
      var mm = m[n] || {}, ok = (mm.ok || []).length, p = prog[n];
      var live = p && !p.end && p.ans ? Object.keys(p.ans).length : 0;
      var step = mm.done ? (ok >= 10 ? 3 : 2) : (live || ok ? 1 : 0);
      if (step >= 2) flowers++;
      if (step === 3) flies++;
      cells.push({ step: step, best: +mm.best || 0, live: live });
    }
    var wrong = Object.keys(w).filter(function (k) { return w[k] > 0; }).length;
    return { id: d.id, nick: String(d.nick || '?'), cells: cells, flowers: flowers, flies: flies, wrong: wrong, miss: d.miss || {}, at: +d.seenAt || +d.at || 0 };
  }
  // 같은 별명이 여럿이면 민지(1), 민지(2)
  function nameThem(list) {
    var by = {};
    list.forEach(function (r) { (by[r.nick] = by[r.nick] || []).push(r); });
    Object.keys(by).forEach(function (k) {
      var g = by[k].sort(function (a, b) { return a.id < b.id ? -1 : 1; });
      g.forEach(function (r, i) { r.name = g.length > 1 ? k + '(' + (i + 1) + ')' : k; });
    });
  }
  function cellText(c) { return c.step === 0 ? '·' : c.step === 1 ? (c.live || '') : c.best; }

  function sorted() {
    var a = rows.slice();
    if (sort === 'name') a.sort(function (x, y) { return x.name.localeCompare(y.name, 'ko'); });
    else if (sort === 'flower') a.sort(function (x, y) { return y.flowers - x.flowers || y.flies - x.flies || y.at - x.at; });
    else a.sort(function (x, y) { return y.at - x.at; });
    return a;
  }

  function render() {
    var week = Date.now() - 7 * 86400000;
    var stats = [
      [rows.length, '명', '학생'],
      [rows.filter(function (r) { return r.at >= week; }).length, '명', '최근 7일에 들어온 학생'],
      [rows.reduce(function (s, r) { return s + r.flowers; }, 0), '송이', '모두가 피운 꽃'],
      [rows.reduce(function (s, r) { return s + r.flies; }, 0), '마리', '모두에게 온 나비']
    ];
    $('t-stats').innerHTML = stats.map(function (x) { return '<div class="t-stat"><b>' + x[0] + '<small>' + x[1] + '</small></b><span>' + x[2] + '</span></div>'; }).join('');

    var head = '<tr><th style="text-align:left">별명</th>' + MISSIONS.map(function (ms) { return '<th title="' + esc(ms.name) + '">' + ms.n + '</th>'; }).join('')
      + '<th>꽃</th><th>나비</th><th>다시 만날 표현</th><th>마지막 접속</th></tr>';
    $('t-table').innerHTML = head + sorted().map(function (r) {
      return '<tr><td class="nm">' + esc(r.name) + '</td>'
        + r.cells.map(function (c, i) { return '<td><span class="cell s' + c.step + '" title="' + esc(MISSIONS[i].name) + '">' + cellText(c) + '</span></td>'; }).join('')
        + '<td>' + r.flowers + '</td><td>' + r.flies + '</td><td>' + r.wrong + '</td><td class="dim">' + day(r.at) + '</td></tr>';
    }).join('');
    $('t-empty').classList.toggle('hidden', rows.length > 0);

    // 많이 틀린 표현: 틀린 횟수를 모두 더해 많은 순으로 15개
    var sum = {}, who = {};
    rows.forEach(function (r) { Object.keys(r.miss).forEach(function (k) { var v = +r.miss[k] || 0; if (v > 0) { sum[k] = (sum[k] || 0) + v; who[k] = (who[k] || 0) + 1; } }); });
    var top = Object.keys(sum).filter(function (k) { return ITEMS[k - 1]; }).sort(function (a, b) { return sum[b] - sum[a] || who[b] - who[a] || a - b; }).slice(0, 15);
    $('t-miss').innerHTML = top.length ? top.map(function (k, i) {
      var it = ITEMS[k - 1];
      return '<div class="mrow"><span class="rk">' + (i + 1) + '</span><span class="ex">' + esc(it.a) + '<small>' + esc(it.c) + ' · 미션 ' + Math.ceil(k / 10) + ' · ' + esc(it.q) + '</small></span>'
        + '<span class="ct"><b>' + sum[k] + '번</b> · ' + who[k] + '명</span></div>';
    }).join('') : '<p class="t-empty">아직 틀린 기록이 없어요.</p>';
    $('t-time').textContent = day(Date.now()) + ' 기준';
  }

  function csv() {
    var q = function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; };
    var lines = [['별명'].concat(MISSIONS.map(function (ms) { return '미션' + ms.n + ' ' + ms.name; }), ['꽃', '나비', '다시 만날 표현', '마지막 접속']).map(q).join(',')];
    sorted().forEach(function (r) {
      var cells = r.cells.map(function (c) { return c.step === 0 ? '' : c.step === 1 ? '푸는 중 ' + c.live + '/10' : c.best + '/10' + (c.step === 3 ? ' 나비' : ''); });
      lines.push([r.name].concat(cells, [r.flowers, r.flies, r.wrong, day(r.at)]).map(q).join(','));
    });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    var d = new Date();
    a.download = '관용표현_진도_' + d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
  }

  async function load() {
    $('t-refresh').disabled = true;
    try {
      rows = (await API.listGardens()).map(norm);
      nameThem(rows);
      render();
      view('t-list');
    } catch (e) {
      view('t-gate'); sub('기록을 불러오지 못했어요. 새로 고쳐 주세요.');
    }
    $('t-refresh').disabled = false;
  }

  async function gate() {
    try {
      var mod = await import('./teacher-api.js?v=' + (window.APP_V || ''));
      API = await mod.create(window.FIREBASE_CONFIG);
      if (await API.isTeacher()) { load(); return; }
      var r = await API.ready();
      if (r === 'norules') { sub('새 보안 규칙을 아직 게시하지 않았어요. Firebase 콘솔의 규칙 탭에 firestore.rules 를 붙여 넣고 게시한 뒤 다시 열어 주세요.'); return; }
      first = r === 'no';
      sub(first ? '처음 오셨어요. 선생님 번호를 정해 주세요.' : '선생님 번호를 넣어 주세요.');
      $('gate-label').textContent = first ? '새 선생님 번호 (8글자 이상)' : '선생님 번호';
      $('gate-again').classList.toggle('hidden', !first);
      $('gate-note').classList.toggle('hidden', !first);
      $('gate-note').textContent = '이 번호를 아는 사람만 학생들의 진도를 볼 수 있어요. 잊지 않게 적어 두세요.';
      $('t-enter').textContent = first ? '이 번호로 정하기' : '들어가기';
      $('gate-card').classList.remove('hidden');
    } catch (e) {
      sub('연결하지 못했어요. 인터넷을 확인하고 새로 고쳐 주세요.');
    }
  }

  async function enter() {
    var code = $('t-code').value.trim(), msg = $('gate-msg');
    msg.textContent = '';
    if (first) {
      if (code.length < 8) { msg.textContent = '8글자 이상으로 정해 주세요.'; return; }
      if (code !== $('t-code2').value.trim()) { msg.textContent = '두 번 쓴 번호가 서로 달라요.'; return; }
    } else if (!code) { msg.textContent = '선생님 번호를 써 주세요.'; return; }
    $('t-enter').disabled = true;
    try {
      var hash = await sha256('idiom-teacher|' + code);
      if (first) await API.setSecret(hash);
      if (await API.enter(hash)) { $('t-code').value = $('t-code2').value = ''; await load(); }
      else msg.textContent = '번호가 맞지 않아요.';
    } catch (e) {
      msg.textContent = first ? '정하지 못했어요. 이미 번호가 정해졌을 수 있어요. 새로 고쳐 주세요.' : '잠깐 문제가 생겼어요. 다시 눌러 주세요.';
    }
    $('t-enter').disabled = false;
  }

  $('t-enter').onclick = enter;
  $('t-code').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !first) enter(); });
  $('t-code2').addEventListener('keydown', function (e) { if (e.key === 'Enter') enter(); });
  $('t-refresh').onclick = load;
  $('t-csv').onclick = csv;
  $('t-leave').onclick = async function () { try { await API.leave(); } catch (e) {} location.reload(); };
  $('t-sort').onclick = function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    sort = b.dataset.sort;
    Array.prototype.forEach.call($('t-sort').children, function (x) { x.classList.toggle('on', x === b); });
    render();
  };
  gate();
})();
