// 관용 표현 — 그림(직접 그린 SVG). 어느 휴대폰에서나 똑같이 보입니다.
// friendSVG(key, step) : 꽃 친구. step 0 씨앗 · 1 새싹 · 2 꽃 · 3 나비꽃
(function () {
  var INK = '#2E2A35';

  // 모든 그림이 같이 쓰는 얼굴: 점 눈 + 분홍 볼 + 작은 웃음
  function face(cx, cy, mood) {
    var s = '';
    if (mood === 'sleep') {
      s += '<path d="M' + (cx - 10) + ' ' + (cy - 1) + ' q3 3 6 0 M' + (cx + 4) + ' ' + (cy - 1) + ' q3 3 6 0" stroke="' + INK + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
    } else if (mood === 'happy') {
      s += '<path d="M' + (cx - 10) + ' ' + (cy - 1) + ' q3 -4 6 0 M' + (cx + 4) + ' ' + (cy - 1) + ' q3 -4 6 0" stroke="' + INK + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    } else {
      s += '<circle cx="' + (cx - 7) + '" cy="' + (cy - 2) + '" r="2.6" fill="' + INK + '"/><circle cx="' + (cx + 7) + '" cy="' + (cy - 2) + '" r="2.6" fill="' + INK + '"/>';
    }
    s += '<ellipse cx="' + (cx - 12) + '" cy="' + (cy + 4) + '" rx="3.4" ry="2.3" fill="#FF8FA3" opacity=".75"/><ellipse cx="' + (cx + 12) + '" cy="' + (cy + 4) + '" rx="3.4" ry="2.3" fill="#FF8FA3" opacity=".75"/>';
    if (mood === 'soft') {
      s += '<path d="M' + (cx - 3.5) + ' ' + (cy + 6) + ' q3.5 2 7 0" stroke="' + INK + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
    } else {
      s += '<path d="M' + (cx - 4) + ' ' + (cy + 4) + ' q4 4.5 8 0" stroke="' + INK + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
    }
    return s;
  }

  function ring(n, rx, ry, dist, colors, cx, cy, extra) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var c = Array.isArray(colors) ? colors[i % colors.length] : colors;
      s += '<ellipse cx="' + cx + '" cy="' + (cy - dist) + '" rx="' + rx + '" ry="' + ry + '" fill="' + c + '"' + (extra || '') + ' transform="rotate(' + (360 / n * i) + ' ' + cx + ' ' + cy + ')"/>';
    }
    return s;
  }

  function stem(top) {
    return '<path d="M60 150 Q57 ' + ((150 + top) / 2) + ' 60 ' + top + '" stroke="#5DB27A" stroke-width="6" fill="none" stroke-linecap="round"/>'
      + '<path d="M59 122 Q38 118 34 100 Q54 100 59 122Z" fill="#7CCB8F"/>'
      + '<path d="M61 130 Q82 126 88 108 Q67 108 61 130Z" fill="#6BC082"/>';
  }

  function head(key, mood) {
    var cx = 60, cy = 56, s = '';
    if (key === 'tulip') {
      s += '<path d="M33 42 Q37 22 47 38 Q60 12 73 38 Q83 22 87 42 Q92 84 60 88 Q28 84 33 42Z" fill="#F78FB0"/>'
        + '<path d="M47 38 Q60 30 73 38" stroke="#E86E96" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
        + face(cx, 62, mood);
    } else if (key === 'sun') {
      s += ring(14, 7.5, 15, 27, '#FFCB3D', cx, cy) + '<circle cx="60" cy="56" r="21" fill="#E9A85B"/>' + face(cx, cy, mood);
    } else if (key === 'cherry') {
      s += ring(5, 15, 17, 21, '#FFC2D4', cx, cy) + '<circle cx="60" cy="56" r="18" fill="#FFF3F6"/>' + face(cx, cy, mood);
    } else if (key === 'mugung') {
      s += ring(5, 17, 19, 21, '#F27FB0', cx, cy) + '<circle cx="60" cy="56" r="22" fill="#D9558C" opacity=".35"/><circle cx="60" cy="56" r="18" fill="#FFE9F1"/>' + face(cx, cy, mood);
    } else if (key === 'rose') {
      s += '<circle cx="60" cy="54" r="33" fill="#F57E66"/>'
        + '<path d="M34 46 Q44 20 66 26 Q86 30 88 50" stroke="#DB5A45" stroke-width="3" fill="none" stroke-linecap="round"/>'
        + '<path d="M46 40 Q56 28 70 36 Q76 40 74 46" stroke="#DB5A45" stroke-width="3" fill="none" stroke-linecap="round"/>'
        + '<circle cx="60" cy="62" r="19" fill="#FFD9CF"/>' + face(cx, 62, mood);
    } else if (key === 'daisy') {
      s += ring(12, 7, 16, 26, '#FFFFFF', cx, cy, ' stroke="#C9DCEF" stroke-width="1.6"') + '<circle cx="60" cy="56" r="19" fill="#FFD45C"/>' + face(cx, cy, mood);
    } else if (key === 'cosmos') {
      s += ring(8, 11, 17, 24, '#C5A1F0', cx, cy) + '<circle cx="60" cy="56" r="18" fill="#FFEAA6"/>' + face(cx, cy, mood);
    } else if (key === 'lav') {
      [18, 30, 42, 54, 66, 78].forEach(function (y, i) {
        var w = i === 0 ? 0 : 11;
        s += '<circle cx="' + (60 - w) + '" cy="' + y + '" r="12" fill="#B6A2F0"/><circle cx="' + (60 + w) + '" cy="' + y + '" r="12" fill="#A892EC"/>';
      });
      s += '<ellipse cx="60" cy="58" rx="19" ry="17" fill="#EFEAFF"/>' + face(cx, 58, mood);
    } else if (key === 'clover') {
      [0, 90, 180, 270].forEach(function (a) {
        s += '<g transform="rotate(' + a + ' 60 56)"><circle cx="50" cy="30" r="14" fill="#6FC987"/><circle cx="70" cy="30" r="14" fill="#62BF7B"/><path d="M38 34 L60 58 L82 34Z" fill="#69C481"/></g>';
      });
      s += '<circle cx="60" cy="56" r="18" fill="#D8F3DE"/>' + face(cx, cy, mood);
    } else {
      s += ring(7, 12, 17, 23, ['#FF9AA8', '#FFBE7A', '#FFE27A', '#9FE0A5', '#8FD0F5', '#A9A8F5', '#D6A4F0'], cx, cy)
        + '<circle cx="60" cy="56" r="18" fill="#FFF8E1"/>' + face(cx, cy, mood);
    }
    return s;
  }

  function butterfly(x, y, rot) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot == null ? 18 : rot) + ')"><g class="bfly">'
      + '<ellipse cx="-8" cy="-5" rx="9" ry="7" fill="#8FD0F5"/><ellipse cx="8" cy="-5" rx="9" ry="7" fill="#8FD0F5"/>'
      + '<ellipse cx="-6" cy="6" rx="6.5" ry="5" fill="#FFBE7A"/><ellipse cx="6" cy="6" rx="6.5" ry="5" fill="#FFBE7A"/>'
      + '<rect x="-1.6" y="-10" width="3.2" height="20" rx="1.6" fill="' + INK + '"/></g></g>';
  }

  function soil() {
    return '<ellipse cx="60" cy="140" rx="44" ry="11" fill="#C99C74"/><ellipse cx="60" cy="137" rx="38" ry="7" fill="#DDB38C"/>';
  }

  // mood 를 주면 그 표정으로(꽃일 때만): 'open' 보통, 'happy' 웃는 눈, 'soft' 다독이는 얼굴
  function friendSVG(key, step, mood) {
    var s = '<svg viewBox="0 0 120 152" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    if (step <= 0) {
      s += soil() + '<path d="M60 96 Q84 112 78 130 Q70 142 60 142 Q50 142 42 130 Q36 112 60 96Z" fill="#E7BF93"/>' + face(60, 124, 'sleep');
    } else if (step === 1) {
      s += soil()
        + '<path d="M60 112 Q58 96 60 80" stroke="#5DB27A" stroke-width="6" fill="none" stroke-linecap="round"/>'
        + '<path d="M60 84 Q36 84 30 62 Q54 58 60 84Z" fill="#7CCB8F"/><path d="M60 84 Q84 84 90 62 Q66 58 60 84Z" fill="#6BC082"/>'
        + '<path d="M60 104 Q82 118 77 132 Q70 142 60 142 Q50 142 43 132 Q38 118 60 104Z" fill="#E7BF93"/>' + face(60, 126, 'open');
    } else {
      s += stem(84) + '<g class="fhead">' + head(key, mood || (step === 3 ? 'happy' : 'open')) + '</g>';
      if (step === 3) s += butterfly(98, 22);
    }
    return s + '</svg>';
  }

  // 씨앗만(수첩에서 아직 안 만난 칸)
  function seedSVG() {
    return '<svg viewBox="10 90 100 62" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + soil()
      + '<path d="M60 96 Q84 112 78 130 Q70 142 60 142 Q50 142 42 130 Q36 112 60 96Z" fill="#E7BF93"/>' + face(60, 124, 'sleep') + '</svg>';
  }

  // 얼굴만 크게(설명 카드·말풍선 옆에 쓰는 작은 그림)
  function headSVG(key, mood) {
    return '<svg viewBox="14 8 92 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + head(key, mood || 'open') + '</svg>';
  }

  // 정원 머리말 꾸밈: 무지개(꽃 10송이), 해(나비 10마리)
  function rainbowSVG() {
    var cols = ['#FF9AA8', '#FFBE7A', '#FFE27A', '#9FE0A5', '#8FD0F5', '#C5A1F0'], s = '<svg viewBox="0 0 200 104" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    cols.forEach(function (c, i) {
      var r = 92 - i * 9;
      s += '<path d="M' + (100 - r) + ' 100 A' + r + ' ' + r + ' 0 0 1 ' + (100 + r) + ' 100" stroke="' + c + '" stroke-width="9" fill="none" stroke-linecap="round"/>';
    });
    return s + '<ellipse cx="18" cy="96" rx="20" ry="9" fill="#fff"/><ellipse cx="182" cy="96" rx="20" ry="9" fill="#fff"/></svg>';
  }
  function sunSVG() {
    var s = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    for (var i = 0; i < 10; i++) s += '<rect x="47" y="4" width="6" height="16" rx="3" fill="#FFCB3D" transform="rotate(' + (36 * i) + ' 50 50)"/>';
    return s + '<circle cx="50" cy="50" r="26" fill="#FFD45C"/>' + face(50, 50, 'happy') + '</svg>';
  }

  var ICON = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" fill="currentColor"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" stroke="currentColor" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.6" fill="none" stroke="currentColor" stroke-width="4.4" stroke-dasharray="3.3 2.67"/><circle cx="12" cy="12" r="6" fill="currentColor"/><circle cx="12" cy="12" r="2.6" fill="#fff"/></svg>',
    sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.500-4H4z" fill="currentColor"/><path d="M15 9q2.200 3 0 6M17.500 6.500q4.500 5.500 0 11" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    flower: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="12" cy="6.2" r="3.6"/><circle cx="17.5" cy="10.2" r="3.6"/><circle cx="15.4" cy="16.6" r="3.6"/><circle cx="8.6" cy="16.6" r="3.6"/><circle cx="6.5" cy="10.2" r="3.6"/></g><circle cx="12" cy="12" r="3" fill="#fff"/></svg>'
  };

  window.Art = { seedSVG: seedSVG, face: face, headInner: head, friendSVG: friendSVG, headSVG: headSVG, rainbowSVG: rainbowSVG, sunSVG: sunSVG, butterfly: butterfly, ICON: ICON };
})();
