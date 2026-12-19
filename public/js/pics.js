// 관용 표현 — 표현 그림 카드(직접 그린 SVG). 말 그대로의 모습을 그려 기억의 고리로 씁니다.
// 꽃 친구와 같은 얼굴(점 눈 + 분홍 볼 + 작은 웃음)·같은 색을 씁니다.
// 100개 모두 그림이 있습니다. (그림이 없는 번호가 생기면 앱이 그 미션의 꽃 친구를 대신 보여 줍니다.)
(function () {
  var F = window.Art.face;
  var INK = '#2E2A35', SKIN = '#FFE1C9', HAIR = '#5B4636', HAIR2 = '#8A5A3C', GR = '#7CCB8F', GR2 = '#5DB27A', BL = '#8FD0F5', WATER = '#BFE3F7',
    RED = '#F26B6B', BR = '#B98A5E', OR = '#FFB85C', GY = '#C9CED6', YE = '#FFD45C', PK = '#F7B6C8', PU = '#C5A1F0';
  var BG = { pink: '#FFE9F0', yellow: '#FFF2C4', blue: '#E4F1FD', green: '#DDF3E2', purple: '#EEE3FB', peach: '#FFE9DC', deep: '#CFE0F5' };
  var OR2 = '#FFC978';
  var HP = 'M-18 -3 Q-19 -21 0 -21 Q19 -21 18 -3 Q9 -13 0 -12 Q-9 -13 -18 -3Z'; // 머리카락
  var BD = 'M-17 44 Q-19 18 0 16 Q19 18 17 44Z'; // 몸

  // ── 그리기 도구 ──
  function g(x, y, s, inner, rot) { return '<g transform="translate(' + x + ' ' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + ' scale(' + s + ')">' + inner + '</g>'; }
  function flip(inner) { return '<g transform="scale(-1 1)">' + inner + '</g>'; }
  function op(o, inner) { return '<g opacity="' + o + '">' + inner + '</g>'; }
  function C(cx, cy, r, f) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + f + '"/>'; }
  function E(cx, cy, rx, ry, f, rot) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (rot ? ' transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')"' : '') + '/>'; }
  function R(x, y, w, h, rx, f) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="' + f + '"/>'; }
  function P(d, f) { return '<path d="' + d + '" fill="' + f + '"/>'; }
  function L(d, c, w, dash) { return '<path d="' + d + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2.5) + '" fill="none" stroke-linecap="round" stroke-linejoin="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }
  function T(x, y, t, size, f) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Jua, sans-serif" font-size="' + size + '" fill="' + (f || INK) + '">' + t + '</text>'; }
  function EY(x, y, d) { d = d || 7; return C(x - d, y, 2.6, INK) + C(x + d, y, 2.6, INK); }
  function CK(x, y, d) { d = d || 12; return '<ellipse cx="' + (x - d) + '" cy="' + y + '" rx="3.4" ry="2.3" fill="#FF8FA3" opacity=".75"/><ellipse cx="' + (x + d) + '" cy="' + y + '" rx="3.4" ry="2.3" fill="#FF8FA3" opacity=".75"/>'; }
  function SM(x, y) { return L('M' + (x - 4) + ' ' + y + ' q4 4.5 8 0', INK, 2); }
  // 표정: open 보통 · happy 웃는 눈 · soft 다독임 · sleep 졸림 · oh 깜짝 · angry 화남 · yuck 으악
  function face(mood, x, y) {
    x = x || 0; y = y || 0;
    if (mood === 'oh') return EY(x, y - 2) + CK(x, y + 4) + E(x, y + 7, 2.8, 3.4, INK);
    if (mood === 'angry') return EY(x, y - 1) + L('M' + (x - 11) + ' ' + (y - 8) + ' l8 3 M' + (x + 11) + ' ' + (y - 8) + ' l-8 3', INK, 2.2) + CK(x, y + 4) + L('M' + (x - 4) + ' ' + (y + 8) + ' h8', INK, 2);
    if (mood === 'yuck') return L('M' + (x - 11) + ' ' + (y - 5) + ' l6 3 l-6 3 M' + (x + 11) + ' ' + (y - 5) + ' l-6 3 l6 3', INK, 2.2) + CK(x, y + 4) + E(x, y + 8, 4, 3, INK);
    return F(x, y, mood);
  }
  function spark(x, y, s, c) { return g(x, y, s || 1, P('M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6Z', c || YE)); }
  function drop(x, y, s) { return g(x, y, s || 1, P('M0 -6 Q5 2 0 5 Q-5 2 0 -6Z', BL)); }
  function heart(c) { return P('M0 6 C-12 -3 -6 -11 0 -5 C6 -11 12 -3 0 6Z', c || '#F06A8C'); }
  function arrow(x1, y1, x2, y2, c) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 6, p = function (d) { return (x2 - h * Math.cos(a + d)).toFixed(1) + ' ' + (y2 - h * Math.sin(a + d)).toFixed(1); };
    return L('M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + p(0.5) + ' L' + x2 + ' ' + y2 + ' L' + p(-0.5), c || '#5F6C80', 3);
  }
  function note(x, y) { return E(x, y, 4, 3, '#F28A5B', -20) + L('M' + (x + 3.5) + ' ' + y + ' v-14 q6 1 6 7', '#F28A5B', 2.4); }

  // ── 사람·동물 (머리 한가운데가 0,0 · 머리 반지름 18쯤) ──
  function head(hair, mood) {
    return C(0, 0, 18, SKIN) + P('M-18 -3 Q-19 -21 0 -21 Q19 -21 18 -3 Q9 -13 0 -12 Q-9 -13 -18 -3Z', hair || HAIR) + face(mood, 0, 3);
  }
  function per(shirt, hair, mood) { return P('M-17 44 Q-19 18 0 16 Q19 18 17 44Z', shirt) + head(hair, mood); }
  function frog() {
    var G = '#8FD694';
    return C(-10, -13, 7, G) + C(10, -13, 7, G) + E(0, 2, 20, 17, G) + C(-10, -13, 4, '#fff') + C(10, -13, 4, '#fff') + C(-10, -13, 2, INK) + C(10, -13, 2, INK) + CK(0, 4) + SM(0, 5);
  }
  function cow() {
    return E(-21, -8, 8, 5, '#fff', -25) + E(21, -8, 8, 5, '#fff', 25)
      + P('M-12 -15 q-6 -8 -1 -12 q2 6 6 9Z', '#E8D9B8') + P('M12 -15 q6 -8 1 -12 q-2 6 -6 9Z', '#E8D9B8')
      + E(0, 0, 19, 17, '#fff') + P('M5 -16 q12 1 13 11 q-9 2 -13 -11Z', '#B9A08A')
      + E(0, 10, 12, 7.5, '#FFCFC0') + C(-4, 10, 1.5, '#D98C7A') + C(4, 10, 1.5, '#D98C7A') + EY(0, -3, 8) + CK(0, 2, 15);
  }
  function dog(col, ear, mood) {
    var eyes = mood === 'happy' ? L('M-10 -1 q3 -4 6 0 M4 -1 q3 -4 6 0', INK, 2.2) : EY(0, -2);
    return E(-17, -3, 7, 12, ear || BR, 14) + E(17, -3, 7, 12, ear || BR, -14) + C(0, 0, 18, col || '#E9C39B')
      + eyes + CK(0, 4) + E(0, 3.5, 3, 2.2, INK) + L('M-4 7.5 q4 3.5 8 0', INK, 2);
  }
  function hen() {
    return C(0, -18, 5, RED) + C(-7, -15, 4, RED) + C(7, -15, 4, RED) + C(0, 0, 18, '#fff') + EY(0, -3) + CK(0, 3) + P('M-4 2 L4 2 L0 8Z', OR) + C(0, 11, 3, RED);
  }
  function pheasant() {
    return L('M10 10 Q28 6 36 -12 M10 14 Q30 16 38 2', '#C98A4B', 4) + C(0, 0, 18, '#C98A4B') + P('M-18 0 A18 18 0 0 1 18 0Z', '#4FA37A')
      + R(-18, -1.5, 36, 3.5, 1.7, '#fff') + C(-7, -6, 5, RED) + C(7, -6, 5, RED) + EY(0, -6) + P('M-4 3 L4 3 L0 9Z', OR);
  }
  function monkey(mood) {
    return C(-19, -1, 6.5, BR) + C(19, -1, 6.5, BR) + C(0, 0, 18, BR) + E(0, 3, 13, 12, SKIN) + face(mood, 0, 3);
  }
  function tiger() {
    return C(-13, -14, 6.5, OR) + C(13, -14, 6.5, OR) + C(0, 0, 19, OR) + L('M-5 -18 l2 6 M5 -18 l-2 6 M0 -19 v7 M-18 9 h5 M18 9 h-5', INK, 2.2)
      + E(0, 9, 10, 7, '#fff') + EY(0, -2, 8) + CK(0, 3, 15) + P('M-3 5 h6 l-3 3.4Z', '#F28A8A') + L('M-4 11 q2 2 4 0 q2 2 4 0', INK, 1.8);
  }
  function whale(col) {
    return P('M-30 0 Q-28 -20 0 -20 Q26 -20 30 -2 Q38 -10 44 -16 Q46 -2 38 6 Q30 22 0 20 Q-26 20 -30 0Z', col)
      + P('M-28 6 Q-10 16 20 12 Q6 20 -8 19 Q-24 18 -28 6Z', '#fff') + C(-15, -4, 2.6, INK) + E(-20, 3, 3.4, 2.3, '#FF8FA3') + L('M-12 4 q4 3 8 0', INK, 2)
      + L('M-4 -22 q-6 -8 -12 -4 M-4 -22 q6 -8 12 -4', BL, 3);
  }
  function shrimp() {
    return P('M-14 -4 Q-2 -18 12 -8 Q20 0 12 12 L7 8 Q12 0 6 -4 Q0 -8 -10 0Z', '#FF9E8F') + L('M-4 -10 l3 6 M4 -11 l1 7', '#E86E5E', 2) + C(-9, -4, 2, INK) + L('M-14 -5 q-8 -6 -12 -1', '#E86E5E', 2);
  }
  function crab() {
    var c = '#F58A7A';
    return L('M-16 6 l-10 8 M-13 10 l-8 12 M16 6 l10 8 M13 10 l8 12', c, 3.5) + L('M-17 -3 l-8 -8 M17 -3 l8 -8', c, 4) + C(-27, -14, 7, c) + C(27, -14, 7, c)
      + L('M-7 -11 v-8 M7 -11 v-8', c, 3) + C(-7, -21, 4, '#fff') + C(7, -21, 4, '#fff') + C(-7, -21, 2, INK) + C(7, -21, 2, INK)
      + E(0, 0, 19, 13, c) + CK(0, 1) + SM(0, 1);
  }
  function turtle() {
    return E(-14, 8, 6, 4, '#A8D8A0') + E(12, 8, 6, 4, '#A8D8A0') + C(26, -1, 8, '#A8D8A0') + C(29, -3, 1.8, INK) + L('M26 2 q3 2 5 0', INK, 1.6)
      + P('M-22 6 Q-20 -16 0 -16 Q20 -16 22 6Z', '#6FB583') + L('M-8 -13 l-3 18 M8 -13 l3 18 M-18 -3 h36', '#4E9566', 2);
  }
  function flea() { return L('M-5 4 l-5 7 M0 5 v8 M5 4 l5 7', '#6B5B53', 2) + E(0, 0, 8, 6, '#6B5B53') + C(-3, -1, 1.6, '#fff') + C(3, -1, 1.6, '#fff'); }
  function squid(mood) {
    return L('M-8 12 q-2 8 -6 10 M-3 13 v10 M3 13 v10 M8 12 q2 8 6 10', PK, 3) + P('M0 -20 L13 2 L-13 2Z', PK) + E(0, 6, 11, 9, PK)
      + (mood === 'happy' ? L('M-7 5 q2.500 -3 5 0 M2 5 q2.500 -3 5 0', INK, 2) : EY(0, 5, 4.500)) + L('M-3 10 q3 3 6 0', INK, 1.8);
  }
  function fish(col) { return P('M12 0 L24 -9 L24 9Z', col) + E(0, 0, 16, 10, col) + C(-7, -2, 2.4, INK) + E(-9, 4, 3, 2, '#FF8FA3') + L('M-15 3 q3 2 5 0', INK, 1.6); }

  // ── 물건 ──
  function tree() { return R(-5, 6, 10, 30, 3, BR) + C(-14, 0, 13, '#6BC082') + C(14, 0, 13, '#6BC082') + C(0, -10, 18, GR); }
  function tteok() { return R(-16, -9, 32, 18, 8, '#fff') + R(-16, -3, 32, 5, 0, PK) + '<rect x="-16" y="-9" width="32" height="18" rx="8" fill="none" stroke="#E7B9C6" stroke-width="1.8"/>'; }
  function jar() { return P('M-14 -22 h28 q-2 6 6 14 q10 16 -4 30 h-32 q-14 -14 -4 -30 q8 -8 6 -14Z', '#B9805A') + E(0, -22, 14, 4, '#8A5A3C'); }
  function house() { return R(-22, -4, 44, 30, 3, '#FFF3DC') + P('M-28 -2 L0 -26 L28 -2Z', '#F28A5B') + R(-6, 10, 12, 16, 2, BR); }
  function bolt() { return P('M4 -18 L-8 2 H0 L-4 18 L10 -4 H2Z', YE); }
  function bubble(w, h, col, dir) { return R(-w / 2, -h / 2, w, h, h / 2.4, col) + P('M' + (dir * 3) + ' ' + (h / 2 - 1) + ' l' + (dir * 9) + ' 10 l' + (-dir * 1) + ' -10Z', col); }
  function bowl(col, fill) { return P('M-18 0 Q-16 16 0 16 Q16 16 18 0Z', col) + E(0, 0, 18, 5, fill); }
  function chili(col, mood) { return L('M-1 -16 q0 -8 7 -9', GR2, 3.5) + P('M0 -16 Q15 -14 13 4 Q11 22 -6 30 Q1 14 -8 0 Q-13 -12 0 -16Z', col) + g(2, -2, 0.8, face(mood, 0, 0)); }
  function tooth(mood) {
    return P('M-14 -12 Q-16 -22 -6 -22 Q0 -20 6 -22 Q16 -22 14 -12 Q14 0 9 14 Q6 18 4 8 Q2 2 0 2 Q-2 2 -4 8 Q-6 18 -9 14 Q-14 0 -14 -12Z', '#fff') + g(0, -10, 0.85, face(mood, 0, 0));
  }
  function waves(y, c) { return L('M-4 ' + y + ' q8 -6 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0', c || '#fff', 3); }

  function hand(col) { col = col || SKIN; return E(-9, -3, 4, 7, col, -35) + R(-8, -10, 16, 20, 7, col); }
  function cloud(col) { return C(-12, 2, 9, col) + C(0, -4, 12, col) + C(13, 2, 9, col) + R(-12, 2, 25, 9, 4.5, col); }
  function candy(col) { return P('M-8 0 l-10 -7 v14Z M8 0 l10 -7 v14Z', col) + C(0, 0, 9, col) + L('M-4 -3 q4 -3 7 1 q-2 5 -6 3', '#fff', 1.8); }
  function bird(col) { // 왼쪽을 보는 새
    return L('M-3 10 v6 M4 10 v6', OR, 2) + P('M10 0 L23 -6 L21 7Z', col) + E(0, 0, 13, 11, col) + E(4, 2, 6.5, 4.5, '#fff') + P('M-12 -3 L-20 0 L-12 3Z', OR) + C(-6, -3, 2.2, INK) + E(-7, 3, 2.6, 1.8, '#FF8FA3');
  }
  function horse(col, fat, run) { // 왼쪽을 보는 말
    return L(run ? 'M-16 12 l-12 16 M-6 16 l-9 18 M12 16 l10 16 M20 12 l14 12' : 'M-14 14 v22 M-4 16 v20 M10 16 v20 M18 14 v22', col, 6)
      + P('M24 -4 Q42 0 36 22 Q30 8 22 6Z', HAIR) + E(2, 6, fat ? 28 : 24, fat ? 19 : 14, col) + P('M-20 4 L-30 -22 L-14 -20 L-6 -2Z', col)
      + E(-32, -22, 13, 9, col, -20) + P('M-27 -31 l3 -9 l5 8Z', col) + P('M-22 -29 Q-9 -24 -7 -3 L-14 -6 Q-16 -18 -25 -23Z', HAIR)
      + C(-35, -25, 2.2, INK) + E(-30, -18, 3, 2, '#FF8FA3') + C(-42, -18, 1.2, INK);
  }

  // ── 표현 번호 → 그림 ──
  var D = {
    1: ['pink', function () { // 가는 말이 고와야 오는 말이 곱다
      return g(34, 74, 0.8, per(BL, HAIR, 'happy')) + g(86, 74, 0.8, per(PK, HAIR2, 'happy'))
        + g(40, 30, 1, bubble(36, 24, '#fff', -1)) + g(40, 30, 1.05, heart()) + g(80, 30, 1, bubble(36, 24, '#fff', 1)) + g(80, 30, 1.05, heart());
    }],
    2: ['yellow', function () { // 소 잃고 외양간 고친다
      return R(14, 50, 58, 46, 4, '#E9C39B') + P('M8 52 L43 24 L78 52Z', '#C97B5A') + R(31, 64, 24, 32, 3, HAIR)
        + L('M88 66 L98 84', BR, 4.5) + g(86, 62, 1, R(-9, -5, 18, 9, 2.5, '#9AA7B8'), -32)
        + L('M54 104 Q72 112 86 106', BR, 3, '0.1 7') + g(100, 100, 0.45, cow());
    }],
    3: ['blue', function () { // 개구리 올챙이 적 생각 못 한다
      return R(0, 88, 120, 32, 0, '#CFE8F8') + E(66, 90, 36, 8, GR) + g(66, 62, 1.5, frog())
        + g(22, 104, 1, P('M5 0 Q15 -7 22 2 Q14 5 5 2Z', '#5B6B7A') + C(0, 0, 8, '#5B6B7A') + C(-3, -2, 1.7, '#fff') + C(3, -2, 1.7, '#fff'))
        + T(102, 30, '?', 24, '#5F6C80');
    }],
    4: ['purple', function () { // 세 살 버릇 여든까지 간다
      return g(28, 78, 0.6, per(YE, HAIR, 'open')) + C(28, 84, 3.4, '#F06A8C') + arrow(46, 76, 62, 70)
        + g(88, 56, 0.95, per(PU, '#EDEDED', 'open')) + C(88, 65, 4.6, '#F06A8C') + T(28, 116, '3살', 13, '#5F6C80') + T(88, 114, '80살', 13, '#5F6C80');
    }],
    5: ['yellow', function () { // 티끌 모아 태산
      return P('M8 106 L60 22 L112 106Z', '#9FD3A8') + P('M60 22 L45 46 Q52 42 60 49 Q68 42 75 46Z', '#fff') + R(8, 102, 104, 8, 4, '#7FBF8F')
        + F(60, 76, 'open') + C(14, 92, 2.2, BR) + C(20, 80, 2.2, BR) + C(27, 68, 2, BR) + C(34, 57, 1.8, BR) + C(41, 46, 1.6, BR);
    }],
    6: ['green', function () { // 백지장도 맞들면 낫다
      return g(24, 64, 0.72, per(BL, HAIR, 'happy')) + g(96, 64, 0.72, per(PK, HAIR2, 'happy'))
        + P('M30 88 L90 88 L98 102 L22 102Z', '#fff') + L('M30 88 L90 88 L98 102 L22 102Z', '#D6E2EF', 2) + spark(60, 74, 1.1);
    }],
    7: ['peach', function () { // 꿩 대신 닭
      return op(0.45, g(28, 58, 0.78, pheasant())) + '<circle cx="34" cy="56" r="29" fill="none" stroke="#9AA7B8" stroke-width="2.500" stroke-dasharray="5 6"/>'
        + arrow(52, 100, 68, 96) + g(90, 66, 1.1, hen()) + spark(108, 30, 1);
    }],
    8: ['blue', function () { // 돌다리도 두들겨 보고 건너라
      return R(0, 82, 120, 38, 0, WATER) + waves(104) + E(24, 84, 18, 8, GY) + E(62, 84, 18, 8, GY) + E(100, 84, 18, 8, GY)
        + g(24, 44, 0.66, per(GR, HAIR, 'open')) + L('M36 58 L56 78', BR, 3.5) + L('M62 68 l5 -6 M68 74 l8 -3', INK, 2.2);
    }],
    9: ['purple', function () { // 등잔 밑이 어둡다
      return op(0.75, C(60, 44, 36, '#FFE9A6')) + op(0.5, E(60, 102, 44, 11, '#5B6B7A')) + C(86, 103, 3.4, YE) + R(88, 102, 10, 2.4, 1.2, YE)
        + R(56, 60, 8, 30, 2, BR) + E(60, 92, 18, 5, BR) + P('M38 56 Q60 72 82 56Z', '#E0A56B') + P('M60 26 Q72 42 60 54 Q48 42 60 26Z', OR) + P('M60 36 Q66 45 60 52 Q54 45 60 36Z', YE);
    }],
    10: ['yellow', function () { // 땅 짚고 헤엄치기
      return R(0, 70, 120, 50, 0, WATER) + R(0, 104, 120, 16, 0, '#E7BF93') + L('M36 78 L32 104 M52 78 L58 104', SKIN, 7) + E(74, 82, 27, 9, PK)
        + g(42, 60, 0.85, head(HAIR, 'happy')) + waves(72) + C(104, 70, 5, '#fff') + C(112, 62, 3, '#fff');
    }],
    11: ['blue', function () { // 마른하늘에 날벼락
      return C(96, 22, 12, YE) + g(50, 42, 1.7, bolt()) + g(58, 90, 0.72, per(YE, HAIR, 'oh')) + T(92, 76, '!', 22, RED);
    }],
    12: ['green', function () { // 매도 먼저 맞는 게 낫다
      return g(98, 76, 0.6, per('#C9D6E8', HAIR, 'soft')) + g(70, 76, 0.6, per('#C9D6E8', HAIR2, 'soft'))
        + L('M42 78 L52 52', SKIN, 6) + g(30, 66, 0.82, per('#F28A5B', HAIR, 'happy')) + C(54, 44, 11, YE) + T(54, 49, '1', 15, INK);
    }],
    13: ['pink', function () { // 바늘 도둑이 소 도둑 된다
      return L('M12 84 L40 52', '#8D9AAD', 3.5) + E(39, 53, 2, 4, '#fff', 40) + arrow(46, 68, 60, 66) + g(90, 62, 1.25, cow());
    }],
    14: ['peach', function () { // 배보다 배꼽이 더 크다
      return g(60, 22, 0.6, head(HAIR, 'oh')) + C(60, 76, 36, SKIN) + P('M27 60 Q60 40 93 60 Q60 52 27 60Z', BL) + C(60, 80, 20, '#F2B48F')
        + L('M52 80 a8 8 0 1 1 8 8 a5 5 0 1 1 -4 -7', '#C98A5E', 3);
    }],
    15: ['peach', function () { // 식은 죽 먹기
      return L('M94 34 L80 62', '#9AA7B8', 5) + E(96, 30, 7, 9.500, '#9AA7B8', 28) + g(58, 64, 2, bowl('#fff', '#FFF3DC')) + F(58, 82, 'happy');
    }],
    16: ['blue', function () { // 아니 땐 굴뚝에 연기 날까
      return R(70, 36, 13, 26, 2, '#C97B5A') + g(52, 82, 1.3, house()) + C(78, 26, 7, '#fff') + C(88, 16, 9, '#fff') + C(102, 8, 11, '#fff');
    }],
    17: ['green', function () { // 앓던 이가 빠진 것 같다
      return g(58, 62, 1.9, tooth('happy'), 10) + spark(100, 34, 1.4) + spark(20, 40, 1.1) + spark(98, 92, 1) + L('M22 86 l10 -6 M20 98 l12 -3', '#9AA7B8', 2.5);
    }],
    18: ['blue', function () { // 어물전 망신은 꼴뚜기가 시킨다
      return R(8, 92, 104, 14, 5, '#E9C39B') + g(30, 46, 1.1, fish(BL)) + drop(54, 32, 0.9) + g(38, 78, 1.1, fish('#9FE0A5')) + drop(62, 66, 0.9)
        + g(92, 62, 1.35, squid('happy'));
    }],
    19: ['green', function () { // 열 번 찍어 안 넘어가는 나무 없다
      return '<g transform="rotate(-14 46 106)">' + g(46, 52, 1.5, tree()) + P('M54 88 L42 94 L54 100Z', '#FFF3DC') + '</g>'
        + L('M82 62 L104 100', BR, 5) + P('M72 52 Q92 48 94 66 L80 68Z', '#9AA7B8') + C(66, 104, 2.4, '#E9C39B') + C(74, 110, 2, '#E9C39B');
    }],
    20: ['yellow', function () { // 오르지 못할 나무는 쳐다보지도 마라
      return R(74, 10, 18, 110, 0, BR) + C(66, 8, 22, GR) + C(98, 6, 22, '#6BC082') + C(83, -2, 22, GR)
        + g(32, 88, 0.62, per(BL, HAIR, 'soft')) + L('M42 76 L70 34', '#9AA7B8', 2.5, '0.1 7') + drop(50, 84, 0.9);
    }],
    21: ['blue', function () { // 우물 안 개구리
      return C(98, 20, 10, YE) + R(26, 62, 68, 52, 6, '#C2B5A5') + L('M26 78 h68 M26 96 h68 M48 62 v16 M72 62 v16 M36 78 v18 M60 78 v18 M84 78 v18 M48 96 v18 M72 96 v18', '#A89887', 2)
        + E(60, 62, 36, 10, '#8FB7D9') + E(60, 62, 28, 6.500, WATER) + g(60, 47, 0.95, frog());
    }],
    22: ['pink', function () { // 웃는 낯에 침 못 뱉는다
      return g(42, 60, 1.15, per(YE, HAIR, 'happy')) + spark(14, 24, 1.2) + spark(70, 20, 1) + g(96, 78, 0.68, per(BL, HAIR2, 'soft')) + drop(112, 62, 0.9);
    }],
    23: ['yellow', function () { // 원숭이도 나무에서 떨어진다
      return g(38, 50, 1.45, tree()) + g(90, 78, 0.9, monkey('oh'), 165) + L('M80 36 v16 M90 32 v16 M100 36 v16', '#9AA7B8', 2.5);
    }],
    24: ['green', function () { // 윗물이 맑아야 아랫물이 맑다
      return R(0, 30, 62, 90, 0, '#B7D9A8') + R(62, 84, 58, 36, 0, '#B7D9A8') + R(50, 34, 14, 56, 7, WATER) + E(30, 36, 28, 9, WATER) + E(82, 92, 32, 10, WATER)
        + spark(24, 34, 1, '#fff') + spark(92, 90, 1, '#fff') + arrow(84, 44, 84, 70);
    }],
    25: ['purple', function () { // 자라 보고 놀란 가슴 솥뚜껑 보고 놀란다
      return g(30, 84, 0.95, turtle()) + P('M68 92 Q70 68 90 68 Q110 68 112 92Z', '#5B6B7A') + C(90, 65, 4.500, '#5B6B7A') + R(66, 90, 48, 5.500, 2.700, '#3F4A57')
        + g(58, 32, 0.72, head(HAIR, 'oh')) + T(84, 40, '!', 22, RED);
    }],
    26: ['yellow', function () { // 작은 고추가 맵다
      return g(40, 52, 1.6, chili('#9FD3A8', 'sleep')) + g(88, 76, 0.95, chili(RED, 'happy')) + P('M84 44 Q92 34 88 26 Q98 34 96 46Z', OR) + P('M100 54 Q108 48 106 40 Q114 48 110 58Z', OR);
    }],
    27: ['blue', function () { // 종로에서 뺨 맞고 한강에서 눈 흘긴다
      return R(74, 56, 46, 64, 0, WATER) + '<g transform="translate(74 0)">' + waves(72) + waves(90) + waves(108) + '</g>'
        + g(38, 62, 1, per('#C9D6E8', HAIR, 'angry')) + op(0.8, E(27, 68, 5.500, 4.500, RED)) + L('M58 58 l8 -3 l-3 6 l8 -2', OR, 2.5);
    }],
    28: ['green', function () { // 천 리 길도 한 걸음부터
      return P('M70 44 L92 14 L114 44Z', '#9FD3A8') + L('M18 110 Q64 98 52 74 Q44 54 84 42', '#E7BF93', 12) + L('M92 40 v-22', BR, 3) + P('M92 18 l14 5 l-14 5Z', RED)
        + E(20, 108, 3, 5, BR, 20) + E(30, 100, 3, 5, BR, 20) + g(14, 80, 0.5, per(BL, HAIR, 'happy'));
    }],
    29: ['yellow', function () { // 하룻강아지 범 무서운 줄 모른다
      return g(76, 54, 1.65, tiger()) + g(24, 96, 0.6, dog('#fff', '#E9C39B')) + L('M40 86 l8 -5 M41 94 h9 M40 102 l8 4', INK, 2.2);
    }],
    30: ['blue', function () { // 하늘이 무너져도 솟아날 구멍이 있다
      return op(0.85, P('M56 30 L84 30 L100 120 L40 120Z', '#FFF2C4'))
        + P('M0 0 H120 V34 Q110 46 98 36 Q92 44 84 36 L84 24 A14 14 0 0 0 56 24 L56 36 Q46 46 36 36 Q26 46 16 36 Q8 44 0 36Z', '#8D9AAD')
        + C(70, 22, 8, YE) + g(70, 90, 0.7, per(GR, HAIR, 'happy'));
    }],
    31: ['pink', function () { // 누워서 떡 먹기
      return R(6, 96, 108, 10, 5, '#E9C39B') + E(30, 92, 20, 7, '#fff') + E(76, 88, 34, 11, BL) + L('M58 84 L54 62', SKIN, 6)
        + g(30, 76, 0.8, head(HAIR, 'happy')) + g(54, 52, 0.85, tteok());
    }],
    32: ['peach', function () { // 쇠뿔도 단김에 빼라
      return g(56, 72, 1.7, cow() + P('M12 -15 q6 -8 1 -12 q-2 6 -6 9Z', RED)) + L('M84 34 q5 -5 0 -10 q-5 -5 0 -10 M96 40 q5 -5 0 -10 q-5 -5 0 -10', '#fff', 3.5);
    }],
    33: ['purple', function () { // 떡 줄 사람은 생각도 않는데 김칫국부터 마신다
      return g(38, 68, 0.95, per(YE, HAIR, 'happy')) + g(38, 88, 0.85, bowl('#fff', RED)) + C(64, 58, 2.800, '#fff') + C(72, 50, 4.500, '#fff') + C(94, 32, 21, '#fff')
        + g(94, 32, 0.85, tteok());
    }],
    34: ['yellow', function () { // 꼬리가 길면 밟힌다
      return L('M38 62 Q56 100 104 96', OR, 8) + g(26, 50, 0.85, dog(OR, '#E98A3C', 'oh')) + P('M78 64 h18 v24 h10 q8 0 8 9 h-36Z', '#5B6B7A') + T(66, 46, '!', 22, RED);
    }],
    35: ['blue', function () { // 금강산도 식후경
      return P('M0 72 L22 30 L42 62 L62 20 L86 60 L100 40 L120 72Z', '#9FD3A8') + P('M62 20 L54 36 Q62 32 70 36Z', '#fff') + P('M22 30 L16 42 Q22 39 28 42Z', '#fff')
        + L('M98 60 L86 82', '#9AA7B8', 5) + E(100, 56, 6.500, 9, '#9AA7B8', 28) + E(56, 84, 27, 13, '#fff') + g(56, 86, 1.7, bowl('#F7C7A8', '#fff')) + F(56, 102, 'happy');
    }],
    36: ['pink', function () { // 그림의 떡
      return R(28, 12, 64, 50, 5, BR) + R(35, 19, 50, 36, 2, '#FFF8E7') + g(60, 37, 1.05, tteok() + g(0, 0, 0.5, F(0, -1, 'happy')))
        + g(60, 92, 0.72, per(BL, HAIR, 'oh')) + drop(70, 104, 0.8);
    }],
    37: ['blue', function () { // 고래 싸움에 새우 등 터진다
      return g(27, 54, 0.82, flip(whale('#8FB7E8'))) + g(93, 54, 0.82, whale('#A9A8F5')) + g(60, 88, 0.95, shrimp()) + drop(78, 78, 0.9)
        + P('M60 44 l3 8 l8 -3 l-5 7 l7 5 l-9 1 l1 9 l-5 -7 l-6 6 l1 -9 l-9 -2 l8 -4 l-4 -8 l8 4Z', YE);
    }],
    38: ['green', function () { // 공든 탑이 무너지랴
      return R(32, 98, 56, 11, 2.500, GY) + R(40, 78, 40, 20, 2.500, '#DDE2E9') + R(45, 60, 30, 18, 2.500, GY) + R(50, 42, 20, 18, 2.500, '#DDE2E9') + P('M46 42 L60 22 L74 42Z', GY)
        + F(60, 87, 'happy') + spark(96, 40, 1.3) + spark(24, 56, 1);
    }],
    39: ['yellow', function () { // 낫 놓고 기역 자도 모른다
      return L('M84 46 L84 104', BR, 8) + L('M40 44 Q64 34 86 46', '#8D9AAD', 8) + T(34, 102, 'ㄱ', 38, '#F28A5B') + T(58, 102, '?', 26, '#5F6C80');
    }],
    40: ['blue', function () { // 누워서 침 뱉기
      return R(6, 100, 108, 10, 5, '#E9C39B') + E(32, 96, 20, 7, '#fff') + E(78, 92, 34, 11, GR) + g(32, 80, 0.8, head(HAIR, 'oh'))
        + L('M40 64 Q46 14 58 50', BL, 2.800, '0.1 7') + drop(58, 58, 1.1);
    }],
    41: ['peach', function () { // 달면 삼키고 쓰면 뱉는다
      return R(0, 0, 60, 120, 0, '#FFE9F0') + R(60, 0, 60, 120, 0, '#E3F5E9') + g(30, 52, 0.95, head(HAIR, 'happy')) + C(30, 92, 9, PK) + P('M20 92 l-8 -6 v12Z M40 92 l8 -6 v12Z', PK) + arrow(30, 82, 30, 74)
        + g(90, 52, 0.95, head(HAIR2, 'yuck')) + E(90, 96, 8, 6, '#6FB583') + arrow(90, 74, 90, 86);
    }],
    42: ['blue', function () { // 닭 쫓던 개 지붕 쳐다본다
      return g(66, 84, 1.3, house()) + g(66, 36, 0.62, hen()) + g(18, 100, 0.6, dog('#E9C39B', BR)) + L('M26 88 L52 50', '#9AA7B8', 2.5, '0.1 7');
    }],
    43: ['purple', function () { // 도둑이 제 발 저린다
      return L('M52 98 v12 M68 98 v12', '#5B6B7A', 6) + E(50, 112, 8, 4.500, INK) + E(70, 112, 8, 4.500, INK)
        + g(60, 54, 1, P('M-17 44 Q-19 18 0 16 Q19 18 17 44Z', '#fff') + L('M-16 26 h32 M-17 34 h34 M-17 42 h34', '#5B6B7A', 4) + C(0, 0, 18, SKIN)
          + P('M-18 -3 Q-19 -21 0 -21 Q19 -21 18 -3 Q9 -13 0 -12 Q-9 -13 -18 -3Z', '#5B6B7A') + R(-18, -5, 36, 11, 5.500, INK) + C(-7, 0.500, 2.600, '#fff') + C(7, 0.500, 2.600, '#fff') + E(0, 10, 2.800, 3.400, INK))
        + L('M82 106 l4 -5 l4 5 l4 -5 M26 106 l4 -5 l4 5 l4 -5', OR, 2.800);
    }],
    44: ['green', function () { // 될성부른 나무는 떡잎부터 알아본다
      return op(0.28, g(60, 44, 2, tree())) + E(60, 106, 32, 8, '#C99C74') + L('M60 104 Q58 88 60 74', GR2, 5.500)
        + P('M60 78 Q36 78 30 56 Q54 52 60 78Z', GR) + P('M60 78 Q84 78 90 56 Q66 52 60 78Z', '#6BC082') + spark(28, 40, 1.2) + spark(94, 40, 1.2) + spark(60, 44, 0.9);
    }],
    45: ['yellow', function () { // 뒷간에 갈 적 마음 다르고 올 적 마음 다르다
      return R(44, 42, 32, 58, 3, '#E9C39B') + P('M38 44 L60 24 L82 44Z', '#C97B5A') + R(52, 60, 16, 40, 2, BR) + C(60, 70, 3, YE)
        + g(18, 78, 0.55, per(RED, HAIR, 'oh')) + drop(32, 66, 0.8) + arrow(26, 110, 40, 110) + g(102, 78, 0.55, per(GR, HAIR2, 'happy')) + note(96, 56) + arrow(82, 110, 96, 110);
    }],
    46: ['blue', function () { // 마파람에 게 눈 감추듯
      return L('M8 26 q16 -9 32 0 M66 18 q18 -9 38 0 M18 44 q10 -6 22 0', '#fff', 4) + g(60, 78, 1.55, crab()) + E(60, 110, 34, 5, '#E7BF93');
    }],
    47: ['peach', function () { // 밑 빠진 독에 물 붓기
      return E(60, 110, 36, 7, BL) + L('M60 90 v16', BL, 7) + g(60, 56, 1.5, jar()) + E(60, 90, 8, 3, '#4A3324') + L('M100 6 Q74 8 62 22', BL, 7) + drop(40, 100, 0.8) + drop(84, 102, 0.8);
    }],
    48: ['blue', function () { // 발 없는 말이 천 리 간다
      return P('M0 104 Q30 82 60 100 Q90 82 120 104 V120 H0Z', '#B7D9A8') + g(24, 98, 0.36, house()) + g(98, 98, 0.36, house())
        + g(68, 42, 1, bubble(48, 32, '#fff', -1)) + T(68, 50, '말', 20, INK) + L('M16 32 h18 M10 44 h22 M18 56 h14', '#9AA7B8', 3);
    }],
    49: ['pink', function () { // 벼룩의 간을 내어 먹는다
      return L('M114 6 L66 58', '#9AA7B8', 6) + L('M66 58 l-11 3 M66 58 l-3 11 M66 58 l-9 9', '#9AA7B8', 4) + g(36, 88, 1.7, flea()) + g(56, 76, 0.55, heart(RED)) + drop(18, 72, 0.9);
    }],
    50: ['yellow', function () { // 서당 개 삼 년이면 풍월을 읊는다
      return g(54, 66, 1.4, dog('#E9C39B', BR, 'happy')) + R(43, 22, 22, 18, 4, INK) + E(54, 40, 28, 5.500, INK)
        + P('M30 100 L54 94 L78 100 L78 114 L54 108 L30 114Z', '#fff') + L('M54 94 v14', '#D6E2EF', 2) + note(98, 46) + note(106, 70);
    }],
    51: ['blue', function () { // 발이 넓다
      return E(60, 70, 40, 24, SKIN) + C(25, 49, 8, SKIN) + C(42, 39, 8.5, SKIN) + C(60, 35, 8, SKIN) + C(77, 39, 7, SKIN) + C(92, 49, 6, SKIN)
        + g(60, 68, 1.3, face('happy', 0, 0)) + arrow(60, 106, 110, 106) + arrow(60, 106, 10, 106);
    }],
    52: ['blue', function () { // 코가 납작해지다
      return g(60, 62, 2.1, C(0, 0, 18, SKIN) + P(HP, HAIR) + EY(0, -3, 8) + CK(0, 3, 13) + E(0, 4, 7, 2.2, '#F2A77C') + L('M-4 11 q4 -3 8 0', INK, 2)) + drop(104, 40, 1.2);
    }],
    53: ['yellow', function () { // 눈이 높다
      return g(60, 66, 2, C(0, 0, 18, SKIN) + P(HP, HAIR2) + C(-7, -7, 3.4, '#fff') + C(7, -7, 3.4, '#fff') + C(-7, -8, 1.8, INK) + C(7, -8, 1.8, INK) + CK(0, 5, 12) + L('M-3 10 h6', INK, 2))
        + arrow(12, 76, 12, 42) + arrow(108, 76, 108, 42) + spark(60, 13, 1.2);
    }],
    54: ['green', function () { // 입이 짧다
      return g(60, 42, 1.5, C(0, 0, 18, SKIN) + P(HP, HAIR) + EY(0, -2) + CK(0, 4) + C(0, 9, 1.6, INK))
        + g(60, 94, 1.5, bowl(BL, '#fff') + E(0, -3, 15, 8, '#fff')) + L('M98 70 L86 100 M105 72 L93 102', BR, 3);
    }],
    55: ['purple', function () { // 귀가 얇다
      return g(60, 70, 1.7, E(-21, 0, 8, 12, '#FFF1E6') + E(21, 0, 8, 12, '#FFF1E6') + L('M-23 -5 q-3 5 0 10 M23 -5 q3 5 0 10', '#F2B48F', 1.5) + C(0, 0, 18, SKIN) + P(HP, HAIR) + face('open', 0, 3))
        + g(20, 20, 1, bubble(30, 20, '#fff', 1)) + T(20, 25, '~~', 14, '#5F6C80') + g(100, 20, 1, bubble(30, 20, '#fff', -1)) + T(100, 25, '~~', 14, '#5F6C80');
    }],
    56: ['blue', function () { // 손을 씻다
      return R(90, 8, 12, 22, 3, '#8D9AAD') + L('M96 20 H66 Q56 20 56 30 V36', '#9AA7B8', 9) + L('M56 44 V70', BL, 6)
        + g(44, 86, 1.3, hand(), 25) + g(70, 86, 1.3, flip(hand()), -25)
        + C(30, 66, 5, '#fff') + C(86, 64, 6, '#fff') + C(94, 78, 3.5, '#fff') + C(22, 82, 3.5, '#fff') + C(57, 76, 5, '#fff') + drop(40, 110, 0.9) + drop(76, 112, 0.9) + spark(104, 48, 1);
    }],
    57: ['green', function () { // 발을 벗고 나서다
      return L('M64 84 L52 102 M78 84 L88 100', SKIN, 6) + E(47, 105, 8, 4.5, SKIN) + E(93, 103, 8, 4.5, SKIN) + L('M84 72 L100 56', SKIN, 6) + C(101, 54, 5, SKIN)
        + g(70, 48, 0.9, per(OR, HAIR, 'happy')) + g(14, 104, 1, P('M-9 4 v-9 h8 q10 2 10 9Z', RED)) + g(32, 106, 1, P('M-9 4 v-9 h8 q10 2 10 9Z', RED))
        + L('M30 46 h14 M24 58 h18 M32 70 h12', '#9AA7B8', 3);
    }],
    58: ['yellow', function () { // 고개를 갸우뚱하다
      return g(54, 68, 1.25, P(BD, GR) + g(5, -1, 1, head(HAIR, 'open'), 22)) + T(100, 42, '?', 32, '#5F6C80');
    }],
    59: ['pink', function () { // 눈을 감아 주다
      return g(40, 56, 1.15, per(BL, HAIR, 'sleep')) + g(92, 70, 0.62, per(YE, HAIR2, 'oh'))
        + P('M76 112 l3 -11 l9 4 l-2 7Z', BL) + P('M94 112 l2 -9 l11 2 l-2 7Z', BL) + P('M86 106 l5 -3 l2 5Z', BL) + drop(108, 60, 0.8);
    }],
    60: ['yellow', function () { // 배가 아프다
      return g(40, 50, 1.1, per(GR, HAIR, 'yuck')) + op(0.8, C(40, 90, 9, '#F58A7A')) + L('M26 84 l-8 -3 M24 92 h-9 M54 84 l8 -3 M56 92 h9', RED, 2.5)
        + g(92, 72, 0.7, per(PK, HAIR2, 'happy')) + R(82, 28, 20, 16, 3, RED) + R(90, 28, 4, 16, 0, YE) + L('M92 28 q-8 -10 -10 -2 q4 4 10 2 q8 -10 10 -2 q-4 4 -10 2', YE, 2.5) + spark(110, 22, 0.9);
    }],
    61: ['purple', function () { // 어깨가 무겁다
      return g(60, 64, 1, per(BL, HAIR, 'soft')) + E(30, 88, 17, 13, '#9AA7B8') + E(90, 88, 17, 13, '#9AA7B8') + E(26, 83, 5, 3, '#B8C2CF') + E(86, 83, 5, 3, '#B8C2CF')
        + drop(88, 52, 0.9) + L('M30 58 v10 M90 60 v8 M20 64 v6 M100 64 v6', '#5F6C80', 2.5);
    }],
    62: ['green', function () { // 입을 맞추다
      return g(32, 82, 0.8, per(OR, HAIR, 'open')) + g(88, 82, 0.8, per(PU, HAIR2, 'open'))
        + g(34, 32, 1, bubble(40, 26, '#fff', -1)) + T(34, 38, '네!', 16) + g(86, 32, 1, bubble(40, 26, '#fff', 1)) + T(86, 38, '네!', 16) + T(60, 38, '=', 18, '#5F6C80');
    }],
    63: ['pink', function () { // 콧대가 높다
      return g(48, 70, 1.4, P(BD, PU) + g(0, 0, 1, head(HAIR, 'sleep') + P('M15 1 L42 -5 L15 9Z', '#F7C3A0'), -22)) + spark(110, 30, 1.1) + spark(20, 28, 0.9);
    }],
    64: ['blue', function () { // 가슴이 찡하다
      return g(60, 46, 1.25, per('#fff', HAIR, 'soft')) + g(60, 90, 1.5, heart()) + L('M38 82 l-8 -4 M36 92 h-9 M82 82 l8 -4 M84 92 h9', '#F06A8C', 2.5) + drop(50, 59, 0.7) + drop(70, 59, 0.7);
    }],
    65: ['peach', function () { // 국수를 먹다
      return g(60, 78, 2.1, bowl('#fff', '#FFF3DC')) + L('M34 78 q5 -7 10 0 t10 0 t10 0 t10 0 t10 0', '#F2D58A', 3.5) + L('M40 83 q5 -6 10 0 t10 0 t10 0 t10 0', '#F2D58A', 3)
        + L('M70 48 q-7 12 -2 30 M76 50 q7 12 0 28 M73 48 v30', '#F2D58A', 3.5) + L('M98 12 L68 54 M106 16 L74 56', BR, 3.5)
        + F(60, 98, 'happy') + g(24, 32, 1.1, heart()) + g(42, 18, 0.7, heart(PK));
    }],
    66: ['purple', function () { // 눈독을 들이다
      return g(32, 70, 1.1, P(BD, GR) + C(0, 0, 18, SKIN) + P(HP, HAIR) + spark(-7, 1, 0.75) + spark(7, 1, 0.75) + CK(0, 7) + E(0, 10, 3, 2.5, INK))
        + L('M54 70 L72 70', OR, 3, '0.1 6') + L('M82 62 q10 -18 20 0', BR, 3.5) + R(76, 60, 32, 26, 6, RED) + R(88, 68, 8, 6, 2, YE) + spark(112, 48, 1.1) + spark(72, 46, 0.8);
    }],
    67: ['yellow', function () { // 발목을 잡다
      return R(56, 0, 26, 60, 0, '#8FB7E8') + R(62, 58, 14, 28, 0, SKIN) + P('M56 84 h28 q18 0 18 14 h-46Z', RED)
        + L('M0 100 L44 79', GR, 11) + C(51, 74, 9, '#EFA77E') + L('M56 67 h24 M58 73 h23 M56 79 h22', '#EFA77E', 5) + T(102, 44, '!', 24, RED);
    }],
    68: ['yellow', function () { // 손발이 맞다
      return L('M44 92 L58 56 M76 92 L62 56', SKIN, 6) + g(32, 76, 0.8, per(BL, HAIR, 'happy')) + g(88, 76, 0.8, per(PK, HAIR2, 'happy')) + C(60, 53, 6, SKIN)
        + spark(60, 32, 1.4) + note(18, 38) + note(98, 40);
    }],
    69: ['blue', function () { // 입이 무겁다
      return g(56, 58, 2, C(0, 0, 18, SKIN) + P(HP, HAIR) + EY(0, -2) + CK(0, 4) + L('M-8 9 h16', INK, 2) + L('M-6 7.5 v3 M-3 7.5 v3 M0 7.5 v3 M3 7.5 v3 M6 7.5 v3', INK, 1.2))
        + L('M73 72 q0 -9 7 -9 q7 0 7 9', '#8D9AAD', 3.5) + R(68, 71, 24, 19, 4, YE) + C(80, 79, 2.6, INK) + R(79, 79, 2, 6, 1, INK);
    }],
    70: ['pink', function () { // 찬물을 끼얹다
      return g(88, 24, 1, P('M-16 -12 h32 l-5 26 h-22Z', '#9AA7B8') + E(0, -12, 16, 4, '#6F7C8F'), -120)
        + P('M74 28 Q52 30 44 50 Q40 60 28 62 Q46 72 64 60 Q72 50 80 38Z', BL) + drop(22, 76, 1) + drop(76, 72, 1) + drop(14, 56, 0.8)
        + R(84, 56, 8, 8, 2, '#fff') + R(22, 36, 7, 7, 2, '#fff') + g(48, 86, 0.85, per(YE, HAIR, 'oh'));
    }],
    71: ['green', function () { // 한술 더 뜨다
      var sp = function (h) { return L('M8 0 L34 -24', '#9AA7B8', 5) + E(0, 2, 14, 8, '#9AA7B8') + P('M-11 1 Q0 ' + (-h) + ' 11 1Z', '#fff'); };
      return g(22, 100, 1, sp(10)) + g(72, 82, 1.5, sp(30)) + T(60, 40, '+1', 24, '#F28A5B') + spark(104, 90, 1);
    }],
    72: ['purple', function () { // 간이 콩알만 해지다
      var liver = P('M-16 -5 Q-2 -14 16 -5 Q19 5 4 8 Q-10 12 -16 3Z', '#D9776A');
      return g(36, 72, 0.95, per(BL, HAIR, 'oh')) + L('M12 56 l-4 6 l4 6 M60 56 l4 6 l-4 6', '#5F6C80', 2.5)
        + op(0.6, g(92, 34, 1.4, liver)) + arrow(92, 54, 92, 80) + E(92, 94, 4.5, 3.2, '#D9776A') + spark(106, 96, 0.7);
    }],
    73: ['green', function () { // 얼굴이 두껍다
      return C(60, 64, 46, '#EFA77E') + C(60, 64, 37, '#F7C3A0') + C(60, 64, 28, SKIN) + g(60, 64, 1.55, P(HP, HAIR)) + g(60, 64, 1.5, face('happy', 0, 3));
    }],
    74: ['blue', function () { // 비행기를 태우다
      return g(20, 24, 1, cloud('#fff')) + g(100, 60, 0.9, cloud('#fff')) + g(62, 40, 0.7, head(HAIR, 'happy'))
        + g(60, 58, 1.2, P('M-34 2 L34 -10 L8 16 L0 6Z', '#FFE08A') + P('M0 6 L34 -10 L8 16Z', '#F2B93D'), -8) + L('M10 60 h14 M6 70 h18', '#fff', 3)
        + g(22, 100, 0.5, per(OR, HAIR2, 'happy')) + g(60, 94, 1, bubble(38, 20, '#fff', -1)) + T(60, 99, '최고!', 12);
    }],
    75: ['blue', function () { // 바람을 맞다
      return L('M6 34 q18 -10 34 0 q8 5 14 -2 M4 58 q14 -8 26 0 M8 84 q14 -8 26 0', '#fff', 4)
        + C(96, 26, 15, '#fff') + '<circle cx="96" cy="26" r="15" fill="none" stroke="#9AA7B8" stroke-width="2.500"/>' + L('M96 26 v-9 M96 26 h7', INK, 2.5)
        + g(68, 74, 0.9, per(PU, HAIR, 'soft')) + P('M60 88 q-16 -6 -28 4 q14 4 28 2Z', RED) + P('M22 106 q6 -8 12 0 q-6 4 -12 0Z', OR);
    }],
    76: ['green', function () { // 가슴을 치다
      return g(60, 52, 1.2, per(BL, HAIR, 'yuck')) + L('M82 82 Q94 98 68 92', SKIN, 7) + C(66, 92, 7.5, SKIN)
        + L('M50 82 l-6 -5 M48 92 h-8 M52 102 l-6 5', '#5F6C80', 2.5) + drop(90, 46, 0.9);
    }],
    77: ['yellow', function () { // 골치가 아프다
      return L('M36 34 q8 -16 20 -4 q10 -14 22 0 q10 6 0 14 q-10 8 -20 -2 q-10 10 -20 0 q-8 -4 -2 -8', '#5F6C80', 3) + g(18, 34, 0.6, bolt()) + g(102, 34, 0.6, bolt())
        + g(60, 86, 1, per(OR, HAIR, 'yuck'));
    }],
    78: ['pink', function () { // 눈코 뜰 새 없다
      return L('M48 84 L24 68 M48 90 L22 100 M72 84 L96 68 M72 90 L98 100', SKIN, 6)
        + R(12, 48, 15, 22, 3.5, '#5B6B7A') + R(14.5, 51, 10, 14, 1.5, BL) + C(18, 102, 10, '#5B6B7A') + L('M26 108 l10 8', '#5B6B7A', 4)
        + R(92, 48, 18, 22, 3, '#fff') + L('M96 55 h10 M96 60 h10 M96 65 h6', '#9AA7B8', 2) + C(102, 102, 10, YE) + L('M102 102 v-6 M102 102 h5', INK, 2)
        + g(60, 62, 0.9, per(GR, HAIR, 'oh')) + drop(38, 34, 0.9) + drop(84, 36, 0.9);
    }],
    79: ['yellow', function () { // 낯이 익다
      var bow = P('M0 -19 l-7 -5 v10Z M0 -19 l7 -5 v10Z', RED) + C(0, -19, 2.5, RED);
      return g(28, 86, 0.75, per(BL, HAIR, 'open')) + C(38, 60, 2.8, '#fff') + C(44, 51, 4.5, '#fff') + C(58, 28, 23, '#fff') + g(58, 30, 0.8, head(HAIR2, 'happy') + bow)
        + g(94, 84, 0.8, per(PK, HAIR2, 'happy') + bow) + spark(98, 42, 1.1);
    }],
    80: ['green', function () { // 몸을 사리다
      return g(82, 52, 1, head(HAIR, 'oh')) + R(52, 60, 68, 60, 0, '#C2B5A5') + L('M52 78 h68 M52 96 h68 M70 60 v18 M100 60 v18 M84 78 v18 M60 96 v24 M96 96 v24', '#A89887', 2)
        + C(62, 60, 5, SKIN) + C(102, 60, 5, SKIN) + P('M24 62 L42 94 H6Z', YE) + T(24, 90, '!', 20, INK) + drop(108, 34, 0.9);
    }],
    81: ['blue', function () { // 일석이조
      return L('M54 70 Q88 64 120 66', BR, 5) + g(70, 52, 0.85, bird(OR2)) + g(98, 50, 0.85, bird(PK))
        + L('M30 82 Q40 66 52 58', '#9AA7B8', 2.8, '0.1 7') + C(20, 90, 9, GY) + C(17, 87, 3, '#E3E7EC') + T(20, 114, '1', 16, '#5F6C80') + T(84, 28, '2', 16, '#5F6C80');
    }],
    82: ['green', function () { // 작심삼일
      var page = function (x, n, mood) { return R(x - 16, 30, 32, 44, 5, '#fff') + P('M' + (x - 16) + ' 43 v-8 q0 -5 5 -5 h22 q5 0 5 5 v8Z', RED) + T(x, 41, n + '일', 10, '#fff') + g(x, 58, 0.75, face(mood, 0, 0)); };
      var fire = P('M0 -12 Q9 0 0 10 Q-9 0 0 -12Z', OR) + P('M0 -3 Q5 3 0 9 Q-5 3 0 -3Z', YE);
      return page(22, 1, 'happy') + page(60, 2, 'soft') + page(98, 3, 'sleep') + g(22, 96, 1.3, fire) + g(60, 98, 0.7, fire) + T(98, 102, 'z z', 15, '#5F6C80');
    }],
    83: ['purple', function () { // 동문서답
      return g(28, 88, 0.72, per(BL, HAIR, 'open')) + g(92, 88, 0.72, per(OR, HAIR2, 'happy'))
        + g(34, 36, 1, bubble(46, 34, '#fff', -1)) + C(26, 36, 9, YE) + L('M26 36 v-5 M26 36 h4', INK, 2) + T(45, 43, '?', 20, '#5F6C80')
        + g(86, 36, 1, bubble(46, 34, '#fff', 1)) + g(84, 36, 0.85, fish(BL));
    }],
    84: ['green', function () { // 다다익선
      var stack = function (x, n) { var s = ''; for (var i = 0; i < n; i++) s += E(x, 106.5 - i * 7, 11, 4.5, '#E0A93A') + E(x, 104 - i * 7, 11, 4.5, YE); return s; };
      return stack(20, 1) + stack(46, 3) + stack(72, 5) + stack(98, 8) + arrow(14, 80, 72, 38, '#F28A5B') + spark(98, 38, 1.5);
    }],
    85: ['pink', function () { // 이심전심
      return g(28, 72, 0.8, per(BL, HAIR, 'happy')) + g(92, 72, 0.8, per(GR, HAIR2, 'happy')) + g(28, 98, 0.8, heart()) + g(92, 98, 0.8, heart())
        + L('M38 94 Q60 70 82 94', '#F06A8C', 2.8, '0.1 6') + g(60, 34, 1.6, heart());
    }],
    86: ['blue', function () { // 유비무환
      return g(26, 18, 1.2, cloud('#9AA7B8')) + drop(12, 48, 0.8) + drop(30, 66, 0.8) + drop(16, 90, 0.8) + drop(108, 84, 0.8) + drop(60, 14, 0.8) + drop(94, 12, 0.8)
        + g(58, 86, 0.8, per(YE, HAIR, 'happy')) + L('M76 104 V52', BR, 3) + P('M40 56 A36 30 0 0 1 112 56 Q103 49 94 56 Q85 49 76 56 Q67 49 58 56 Q49 49 40 56Z', RED);
    }],
    87: ['yellow', function () { // 죽마고우
      var kid = function (shirt, hair) { return L('M-30 52 L30 20', GR2, 5) + C(30, 20, 4.500, OR) + per(shirt, hair, 'happy'); };
      return g(36, 58, 0.85, kid(BL, HAIR)) + g(88, 58, 0.85, kid(PK, HAIR2)) + g(62, 24, 0.9, heart());
    }],
    88: ['blue', function () { // 천고마비
      return g(40, 16, 0.8, cloud('#fff')) + arrow(104, 48, 104, 16, '#8FB7E8') + R(0, 102, 120, 18, 0, '#E7D08F') + g(64, 66, 1.15, horse('#C98A5B', true))
        + P('M10 84 q6 -8 10 0 q-4 6 -10 0Z', OR) + P('M80 34 q6 -8 10 0 q-4 6 -10 0Z', RED);
    }],
    89: ['yellow', function () { // 우이독경
      return g(26, 70, 0.7, per(BL, HAIR, 'open')) + P('M12 94 L26 90 L40 94 V106 L26 102 L12 106Z', '#fff') + L('M26 90 v12', '#D6E2EF', 2)
        + L('M44 60 q5 6 0 12 M51 56 q7 10 0 20', '#5F6C80', 2.5) + g(88, 68, 1.2, cow()) + T(104, 28, '?', 24, '#5F6C80');
    }],
    90: ['purple', function () { // 사면초가
      return g(60, 52, 0.75, per(YE, HAIR, 'oh')) + arrow(60, 4, 60, 28, RED) + arrow(60, 118, 60, 94, RED) + arrow(4, 62, 32, 62, RED) + arrow(116, 62, 88, 62, RED)
        + note(14, 28) + note(96, 28) + note(14, 106) + note(96, 106);
    }],
    91: ['deep', function () { // 설상가상
      var sf = function (x, y) { return g(x, y, 1, L('M-5 0 h10 M0 -5 v10 M-3.5 -3.5 l7 7 M-3.5 3.5 l7 -7', '#fff', 2)); };
      return g(88, 18, 1.2, cloud('#9AA7B8')) + sf(18, 22) + sf(46, 14) + sf(30, 50) + sf(100, 54) + sf(84, 44) + sf(14, 76) + sf(106, 82)
        + g(56, 78, 0.9, per(RED, HAIR, 'yuck')) + E(56, 60, 19, 8, '#fff') + C(47, 55, 7, '#fff') + C(62, 53, 8, '#fff') + E(26, 114, 30, 11, '#fff') + E(92, 114, 32, 12, '#fff') + E(58, 118, 30, 8, '#fff');
    }],
    92: ['yellow', function () { // 전화위복
      return R(0, 0, 60, 120, 0, '#DDE3EC') + g(30, 44, 1.25, cloud('#9AA7B8')) + g(30, 44, 0.8, face('soft', 0, 0)) + drop(18, 76, 0.9) + drop(32, 86, 0.9) + drop(44, 74, 0.9)
        + L('M90 23 v-7 M90 69 v7 M113 46 h5 M67 46 h-4 M106 30 l5 -5 M74 30 l-5 -5 M106 62 l5 5 M74 62 l-5 5', OR, 3) + C(90, 46, 17, YE) + g(90, 46, 0.85, face('happy', 0, 0))
        + L('M92 112 v-14', GR2, 3) + C(92, 94, 6, PK) + C(92, 94, 2.500, YE) + arrow(44, 106, 76, 106);
    }],
    93: ['yellow', function () { // 조삼모사
      var ac = function (x, y) { return g(x, y, 1.1, E(0, 2, 5, 6, '#C98A5B') + P('M-6 -1 Q0 -9 6 -1Z', '#8A5A3C') + L('M0 -6 v-3', '#8A5A3C', 2)); };
      return g(60, 28, 0.95, monkey('happy')) + C(18, 72, 8, OR) + ac(44, 72) + ac(62, 72) + ac(80, 72) + T(106, 78, '3', 17, '#5F6C80')
        + C(18, 100, 8, '#8FA6D0') + C(22, 97, 7, BG.yellow) + ac(44, 100) + ac(60, 100) + ac(76, 100) + ac(92, 100) + T(108, 106, '4', 17, '#5F6C80');
    }],
    94: ['blue', function () { // 주마간산
      return P('M0 80 L24 40 L46 70 L70 30 L96 68 L108 52 L120 70 V120 H0Z', '#9FD3A8') + P('M70 30 L62 44 Q70 40 78 44Z', '#fff') + R(0, 102, 120, 18, 0, '#E7BF93')
        + L('M92 78 h22 M96 88 h20 M100 68 h14', '#fff', 3) + g(60, 48, 0.55, per(RED, HAIR, 'happy')) + g(58, 72, 0.95, horse('#C98A5B', false, true));
    }],
    95: ['peach', function () { // 고진감래
      return P('M0 120 L0 104 Q50 96 84 48 L120 48 V120Z', '#B7D9A8') + g(24, 76, 0.5, per(BL, HAIR, 'yuck')) + drop(40, 64, 0.8) + drop(10, 60, 0.8)
        + L('M40 94 Q60 82 74 60', '#fff', 3, '0.1 7') + g(94, 30, 1.2, candy(PK)) + spark(70, 20, 1) + spark(106, 10, 0.8);
    }],
    96: ['purple', function () { // 팔방미인
      var pos = [[60, 18], [90, 30], [102, 60], [90, 90], [60, 102], [30, 90], [18, 60], [30, 30]], s = '';
      pos.forEach(function (p) { s += L('M60 60 L' + p[0] + ' ' + p[1], '#fff', 2.5) + C(p[0], p[1], 12, '#fff'); });
      return s + note(57, 23) + g(90, 31, 0.75, heart()) + spark(102, 60, 1.1) + C(90, 90, 6.500, OR) + L('M84 90 h12 M90 84 v12', '#fff', 1.5)
        + R(53, 97, 14, 10, 2, BL) + L('M60 97 v10', '#fff', 1.5) + C(30, 90, 6, PK) + C(30, 90, 2.500, YE) + L('M13 65 L23 55', OR, 4) + C(13, 65, 1.500, INK)
        + C(29, 30, 5, '#5B6B7A') + L('M33 33 l5 4', '#5B6B7A', 3) + g(60, 60, 0.85, head(HAIR, 'happy'));
    }],
    97: ['blue', function () { // 구사일생
      return g(98, 22, 0.8, bolt()) + R(0, 88, 120, 32, 0, WATER) + E(60, 84, 34, 12, RED) + E(60, 82, 20, 6, '#8FB7D9') + g(60, 64, 0.9, head(HAIR, 'soft')) + drop(86, 46, 0.9)
        + P('M26 84 A34 12 0 0 0 94 84 L80 84 A20 6 0 0 1 40 84Z', RED) + L('M56 93 h8', '#fff', 6) + L('M28 85 h10 M82 85 h10', '#fff', 5) + waves(108) + spark(22, 40, 1.1);
    }],
    98: ['pink', function () { // 동병상련
      var patch = R(-5, -16, 10, 7, 2, '#fff') + L('M-2 -12.5 h4 M0 -14.5 v4', RED, 1.5);
      return L('M46 98 L60 88 M74 98 L60 88', SKIN, 6) + g(34, 72, 0.9, per(BL, HAIR, 'soft') + g(8, 2, 1, patch)) + g(86, 72, 0.9, per(GR, HAIR2, 'soft') + g(-8, 2, 1, patch)) + g(60, 34, 1.2, heart());
    }],
    99: ['yellow', function () { // 대기만성
      return g(18, 100, 0.7, bowl('#E0A56B', '#B9805A')) + g(38, 106, 0.5, bowl('#E0A56B', '#B9805A')) + g(78, 62, 1.75, jar()) + g(78, 74, 1.1, face('happy', 0, 0))
        + C(22, 30, 14, '#fff') + '<circle cx="22" cy="30" r="14" fill="none" stroke="#9AA7B8" stroke-width="2.500"/>' + L('M22 30 v-8 M22 30 h6', INK, 2.5) + spark(26, 66, 1);
    }],
    100: ['blue', function () { // 사필귀정
      return L('M12 104 Q40 108 34 84 Q28 62 52 70 Q72 78 62 54 Q58 44 68 42', '#9AA7B8', 4, '0.1 8') + C(12, 104, 5, '#9AA7B8') + C(92, 40, 24, GR) + L('M80 40 l9 10 l16 -18', '#fff', 6) + spark(108, 78, 0.9);
    }]
  };

  var cache = {};
  window.Pics = {
    has: function (id) { return !!D[id]; },
    count: function () { return Object.keys(D).length; },
    svg: function (id) {
      if (!D[id]) return null;
      if (!cache[id]) cache[id] = '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="120" height="120" rx="24" fill="' + BG[D[id][0]] + '"/>' + D[id][1]() + '</svg>';
      return cache[id];
    }
  };
})();
