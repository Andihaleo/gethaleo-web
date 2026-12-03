/* Haleo — gethaleo.com
   Hero night city (canvas), word-by-word statement, sticky phone features, reveals.
   No cookies, no tracking, no third-party requests. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var mqMobile = window.matchMedia('(max-width: 960px)');
  var isMobile = function () { return mqMobile.matches; };

  /* ---------- scroll dispatcher ---------- */
  var onScroll = [];
  var ticking = false;
  function runScroll() { ticking = false; for (var i = 0; i < onScroll.length; i++) onScroll[i](); }
  function requestScroll() { if (!ticking) { ticking = true; requestAnimationFrame(runScroll); } }
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);

  /* ---------- nav ---------- */
  var nav = $('#nav');
  if (nav) onScroll.push(function () { nav.classList.toggle('is-scrolled', window.scrollY > 24); });

  /* ---------- reveal on scroll ---------- */
  if ('IntersectionObserver' in window) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); rio.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach(function (el) { rio.observe(el); });
  } else {
    $$('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- statement: words light up while scrolling ---------- */
  (function () {
    var st = $('#statementText');
    if (!st) return;
    var words = [];
    (function split(node, hl) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement('span');
            s.className = 'w' + (hl ? ' hl' : '');
            s.textContent = part;
            frag.appendChild(s);
            words.push(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          split(n, true);
        }
      });
    })(st, false);
    if (reduce) { words.forEach(function (w) { w.style.opacity = 1; }); return; }
    var sec = st.closest('.statement');
    var last = [];
    onScroll.push(function () {
      var r = sec.getBoundingClientRect();
      var vh = window.innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      var p;
      if (isMobile()) {
        var tr = st.getBoundingClientRect();
        p = clamp((vh * 0.82 - tr.top) / (vh * 0.5), 0, 1);
      } else {
        var total = r.height - vh;
        p = clamp((vh * 0.55 - r.top) / (total + vh * 0.25), 0, 1);
      }
      var count = p * words.length * 1.08;
      for (var i = 0; i < words.length; i++) {
        var o = 0.14 + 0.86 * clamp(count - i, 0, 1);
        o = Math.round(o * 100) / 100;
        if (last[i] !== o) { words[i].style.opacity = o; last[i] = o; }
      }
    });
  })();

  /* ---------- phone map (shared symbol) ---------- */
  (function buildPhoneMap() {
    var sym = $('#cityMap');
    if (!sym) return;
    var NS = 'http://www.w3.org/2000/svg';
    function el(tag, attrs) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      sym.appendChild(e);
      return e;
    }
    var VX = [20, 80, 150, 215, 270];
    var HY = [70, 140, 200, 265, 330, 400, 470, 540, 610];
    var park = { x0: 80, x1: 215, y0: 200, y1: 330 };
    var seed = 11;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

    el('rect', { width: 300, height: 650, fill: '#0A0E1C' });
    var bx = [-10].concat(VX, [310]);
    var by = [-10].concat(HY, [660]);
    for (var i = 0; i < bx.length - 1; i++) {
      for (var j = 0; j < by.length - 1; j++) {
        var x0 = bx[i], x1 = bx[i + 1], y0 = by[j], y1 = by[j + 1];
        if (x0 >= park.x0 && x1 <= park.x1 && y0 >= park.y0 && y1 <= park.y1) continue;
        el('rect', { x: x0 + 5, y: y0 + 5, width: x1 - x0 - 10, height: y1 - y0 - 10, rx: 3, fill: '#0F1427' });
      }
    }
    el('rect', { x: park.x0 + 4, y: park.y0 + 4, width: park.x1 - park.x0 - 8, height: park.y1 - park.y0 - 8, rx: 9, fill: '#0B1A16' });
    for (var t = 0; t < 30; t++) {
      el('circle', { cx: park.x0 + 12 + rnd() * (park.x1 - park.x0 - 24), cy: park.y0 + 12 + rnd() * (park.y1 - park.y0 - 24), r: 4 + rnd() * 6, fill: '#11261F', opacity: 0.9 });
    }
    el('path', { d: 'M86 318 C120 300 130 250 170 240 S205 214 210 206', fill: 'none', stroke: '#16302A', 'stroke-width': 2.2, 'stroke-dasharray': '3 4' });

    var segs = [];
    VX.forEach(function (x) {
      if (x === 150) { segs.push([x, -5, x, park.y0]); segs.push([x, park.y1, x, 655]); }
      else segs.push([x, -5, x, 655]);
    });
    HY.forEach(function (y) {
      if (y === 265) { segs.push([-5, y, park.x0, y]); segs.push([park.x1, y, 305, y]); }
      else segs.push([-5, y, 305, y]);
    });
    function isMain(s) { return (s[0] === 270 && s[2] === 270) || (s[1] === 400 && s[3] === 400) || (s[1] === 140 && s[3] === 140); }
    segs.forEach(function (s) {
      el('line', { x1: s[0], y1: s[1], x2: s[2], y2: s[3], stroke: isMain(s) ? '#1D2440' : '#161C31', 'stroke-width': isMain(s) ? 7 : 4.5, 'stroke-linecap': 'round' });
    });
    function inPark(x, y) { return x > park.x0 - 2 && x < park.x1 + 2 && y > park.y0 - 2 && y < park.y1 + 2; }
    segs.forEach(function (s) {
      var main = isMain(s);
      var len = Math.hypot(s[2] - s[0], s[3] - s[1]);
      var step = main ? 24 : 38;
      var vert = s[0] === s[2];
      var side = 1;
      for (var d = 10; d < len; d += step) {
        side = -side;
        var x = s[0] + (s[2] - s[0]) * d / len + (vert ? side * 5 : 0);
        var y = s[1] + (s[3] - s[1]) * d / len + (vert ? 0 : side * 5);
        if (inPark(x, y)) continue;
        if (!main && rnd() < 0.25) continue;
        el('circle', { cx: x, cy: y, r: main ? 9 : 6.5, fill: 'url(#lampGlow)' });
        el('circle', { cx: x, cy: y, r: main ? 1.5 : 1.15, fill: '#FFE3B8', opacity: main ? 1 : 0.8 });
      }
    });
    [[283, 330], [160, 413], [283, 222]].forEach(function (p) {
      el('circle', { cx: p[0], cy: p[1], r: 7, fill: '#A78BFA', opacity: 0.2 });
      el('circle', { cx: p[0], cy: p[1], r: 3.4, fill: '#C4B5FD' });
    });
  })();

  /* ---------- features: sticky phone ---------- */
  (function () {
    var feat = $('#funktionen');
    if (!feat) return;
    var items = $$('.feature', feat);
    var screens = $$('.screen', feat);
    var bars = $$('.progress i', feat);
    var active = -1;
    var visible = false;

    // live screen: dot walks along the route
    var live = (function () {
      var path = $('#liveRoute'), walked = $('#liveWalked'), dot = $('#liveDot');
      if (!path || !walked || !dot) return {};
      var L = path.getTotalLength();
      var raf = 0, t0 = 0;
      walked.style.strokeDasharray = '0 ' + L;
      function frame(now) {
        if (!t0) t0 = now;
        var u = ((now - t0) / 9000) % 1;
        var e = u < 0.9 ? u / 0.9 : 1;
        var p = path.getPointAtLength(L * e);
        dot.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
        walked.style.strokeDasharray = (L * e).toFixed(1) + ' ' + L;
        raf = requestAnimationFrame(frame);
      }
      return {
        start: function () { if (reduce) { var p = path.getPointAtLength(L * 0.55); dot.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')'); walked.style.strokeDasharray = (L * 0.55) + ' ' + L; return; } cancelAnimationFrame(raf); t0 = 0; raf = requestAnimationFrame(frame); },
        stop: function () { cancelAnimationFrame(raf); raf = 0; }
      };
    })();

    // fall screen: 30-second countdown
    var fall = (function () {
      var num = $('#fallNum'); var iv = 0;
      return {
        start: function () { var n = 30; num.textContent = n; clearInterval(iv); iv = setInterval(function () { n = Math.max(0, n - 1); num.textContent = n; if (!n) clearInterval(iv); }, 1000); },
        stop: function () { clearInterval(iv); num.textContent = 30; }
      };
    })();

    // SOS screen: 3-2-1 → sent → seen
    var sos = (function () {
      var scr = $('[data-screen="sos"]'); var core = $('#sosCore'); var label = $('#sosLabel');
      var rows = $$('.s5-row', scr); var timers = [];
      function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
      function reset() {
        timers.forEach(clearTimeout); timers = [];
        scr.classList.remove('run');
        core.innerHTML = '<div><b>3</b><span>SOS</span></div>';
        label.textContent = 'Alarm an deine Leute';
        rows.forEach(function (r) { r.classList.remove('in', 'seen'); r.querySelector('em').textContent = 'Zugestellt'; });
      }
      return {
        start: function () {
          reset();
          void scr.offsetWidth;
          scr.classList.add('run');
          later(1000, function () { core.querySelector('b').textContent = '2'; });
          later(2000, function () { core.querySelector('b').textContent = '1'; });
          later(3000, function () {
            core.innerHTML = '<div><svg><use href="#i-check"/></svg><span>GESENDET</span></div>';
            label.textContent = 'Deine Leute wissen Bescheid';
          });
          rows.forEach(function (r, i) { later(3300 + i * 220, function () { r.classList.add('in'); }); });
          rows.forEach(function (r, i) {
            if (!r.hasAttribute('data-seen')) return;
            later(4500 + i * 900, function () { r.classList.add('seen'); r.querySelector('em').textContent = 'Gesehen'; });
          });
        },
        stop: reset
      };
    })();

    var hooks = { live: live, fall: fall, sos: sos };
    function hookFor(i) { var s = screens[i]; return s ? hooks[s.getAttribute('data-screen')] : null; }

    function setActive(i) {
      if (i === active) return;
      var prev = active;
      active = i;
      items.forEach(function (el, k) {
        el.classList.toggle('is-active', k === i);
        el.querySelector('.feature-head').setAttribute('aria-expanded', k === i ? 'true' : 'false');
      });
      screens.forEach(function (el, k) { el.classList.toggle('is-active', k === i); });
      var hp = hookFor(prev); if (hp && hp.stop) hp.stop();
      var hn = hookFor(i); if (visible && hn && hn.start) hn.start();
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        var h = hookFor(active);
        if (h) { if (visible && h.start) h.start(); else if (!visible && h.stop) h.stop(); }
        if (isMobile()) { if (visible) autoplay(); else pause(); }
      }, { threshold: 0.35 }).observe(feat.querySelector('.features-visual'));
    }

    /* desktop: the scroll position picks the feature */
    onScroll.push(function () {
      if (isMobile()) return;
      var r = feat.getBoundingClientRect();
      var total = r.height - window.innerHeight;
      if (total <= 0) return;
      var p = clamp(-r.top / total, 0, 0.9999);
      var f = p * items.length;
      setActive(Math.floor(f));
      bars.forEach(function (b, k) { b.style.setProperty('--p', clamp(f - k, 0, 1).toFixed(3)); });
    });

    /* phone: stories — swipe, tap or wait */
    var DUR = 7000, tStart = 0, playRaf = 0, elapsed = 0;
    function paintBars(frac) {
      bars.forEach(function (b, k) { b.style.setProperty('--p', k < active ? 1 : k > active ? 0 : frac.toFixed(3)); });
    }
    function tick(now) {
      playRaf = 0;
      if (!isMobile() || !visible || document.hidden) return;
      if (!tStart) tStart = now - elapsed;
      elapsed = now - tStart;
      var frac = clamp(elapsed / DUR, 0, 1);
      paintBars(frac);
      if (frac >= 1) { go(active + 1); return; }
      playRaf = requestAnimationFrame(tick);
    }
    function autoplay() { if (!playRaf && !reduce) { tStart = 0; playRaf = requestAnimationFrame(tick); } }
    function pause() { if (playRaf) cancelAnimationFrame(playRaf); playRaf = 0; }
    var countEl = $('.feat-count', feat);
    function go(i) {
      var n = items.length;
      setActive(((i % n) + n) % n);
      if (countEl) countEl.textContent = (active + 1) + ' / ' + n;
      elapsed = 0; tStart = 0; paintBars(0);
      pause(); if (visible) autoplay();
    }

    var grid = $('.features-grid', feat);
    var sx = 0, sy = 0, down = false, swiped = false;
    grid.addEventListener('pointerdown', function (e) { if (!isMobile()) return; down = true; swiped = false; sx = e.clientX; sy = e.clientY; });
    grid.addEventListener('pointerup', function (e) {
      if (!isMobile() || !down) return;
      down = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.2) { swiped = true; go(active + (dx < 0 ? 1 : -1)); }
    });
    grid.addEventListener('pointercancel', function () { down = false; });
    var phone = $('.phone', feat);
    phone.addEventListener('click', function (e) {
      if (!isMobile() || swiped) return;
      var r = phone.getBoundingClientRect();
      go(active + (e.clientX < r.left + r.width * 0.33 ? -1 : 1));
    });
    $$('.feat-nav button', feat).forEach(function (b) {
      b.addEventListener('click', function () { go(active + (b.classList.contains('prev') ? -1 : 1)); });
    });

    items.forEach(function (el, k) {
      el.querySelector('.feature-head').addEventListener('click', function () {
        if (isMobile()) return;
        var r = feat.getBoundingClientRect();
        var total = r.height - window.innerHeight;
        var y = window.scrollY + r.top + total * ((k + 0.3) / items.length);
        window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
      });
    });

    function onMode() { if (isMobile()) { go(active < 0 ? 0 : active); } else { pause(); requestScroll(); } }
    if (mqMobile.addEventListener) mqMobile.addEventListener('change', onMode); else if (mqMobile.addListener) mqMobile.addListener(onMode);
    document.addEventListener('visibilitychange', function () { if (isMobile() && !document.hidden && visible) autoplay(); });
    if (isMobile()) go(0);
  })();

  /* ---------- hero: night city ---------- */
  (function () {
    var cv = $('#city');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var hero = cv.closest('.hero');
    var stage = $('#heroStage');
    var chip = $('#heroChip');

    var W = 0, H = 0, DPR = 1, S = 1, ox = 0, oy = 0, cosA = 1, sinA = 0;
    var lamps = [], route = [], segLen = [], routeLen = 0, home = null;
    var layer = null, lctx = null, baked = false, introEnd = 3.2;
    var start = performance.now(), raf = 0, running = true, chipW = 170, textTop = 0;

    function rng(a) {
      return function () {
        a |= 0; a = a + 0x6D2B79F5 | 0;
        var t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }
    function sprite(stops) {
      var c = document.createElement('canvas'); c.width = c.height = 64;
      var g = c.getContext('2d'); var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); });
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
    }
    var warm = sprite([[0, 'rgba(255,236,205,1)'], [0.1, 'rgba(255,216,160,.6)'], [0.38, 'rgba(255,184,112,.14)'], [1, 'rgba(255,170,100,0)']]);
    var violet = sprite([[0, 'rgba(235,225,255,1)'], [0.15, 'rgba(167,139,250,.55)'], [0.45, 'rgba(124,92,245,.16)'], [1, 'rgba(124,92,245,0)']]);

    function tx(x, y) { return [ox + x * cosA - y * sinA, oy + x * sinA + y * cosA]; }

    function build() {
      var rect = hero.getBoundingClientRect();
      W = Math.max(320, Math.round(rect.width));
      H = Math.max(480, Math.round(rect.height));
      DPR = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      var mobile = W < 760;
      S = mobile ? clamp(W / 600, 0.56, 0.8) : clamp(Math.min(W, H * 1.3) / 1180, 0.7, 1.2);
      ox = W * (mobile ? 0.47 : 0.69);
      oy = H * (mobile ? 0.25 : 0.43);
      var inner = $('.hero-inner', hero), eb = $('.eyebrow', hero);
      textTop = mobile && inner && eb ? inner.offsetTop + eb.offsetTop : H;
      var ang = -0.21; cosA = Math.cos(ang); sinA = Math.sin(ang);

      var rand = rng(20261203);
      var R = Math.hypot(W, H) * 1.1;
      function gen(lo, hi) {
        var pos = [0], v = 0, neg = [], n = 0;
        while (v < R) { v += (lo + rand() * (hi - lo)) * S; pos.push(v); }
        while (n > -R) { n -= (lo + rand() * (hi - lo)) * S; neg.push(n); }
        return neg.reverse().concat(pos);
      }
      var xs = gen(86, 122), ys = gen(70, 104);
      var iz = xs.indexOf(0), jz = ys.indexOf(0);
      function X(i) { return xs[iz + i]; }
      function Y(j) { return ys[jz + j]; }
      var park = { x0: X(-1), x1: X(1), y0: Y(-1), y1: Y(1) };
      var mainX = [X(2), X(-3), X(5)], mainY = [Y(2), Y(-2), Y(5), Y(-5)];
      function isMainX(x) { return mainX.indexOf(x) >= 0; }
      function isMainY(y) { return mainY.indexOf(y) >= 0; }

      route = [[X(-2), Y(2)], [X(2), Y(2)], [X(2), Y(-2)], [X(3), Y(-2)]].map(function (p) { return tx(p[0], p[1]); });
      segLen = []; routeLen = 0;
      for (var k = 1; k < route.length; k++) { var l = Math.hypot(route[k][0] - route[k - 1][0], route[k][1] - route[k - 1][1]); segLen.push(l); routeLen += l; }
      home = route[route.length - 1];

      function onScreen(p, m) { return p[0] > -m && p[0] < W + m && p[1] > -m && p[1] < H + m; }
      function inPark(x, y, pad) { return x > park.x0 + pad && x < park.x1 - pad && y > park.y0 + pad && y < park.y1 - pad; }

      // segments
      var segs = [];
      xs.forEach(function (x) {
        for (var j = 0; j < ys.length - 1; j++) {
          var a = ys[j], b = ys[j + 1];
          if (x > park.x0 && x < park.x1 && a >= park.y0 && b <= park.y1) continue;
          if (!isMainX(x) && Math.abs(x) > 1 && rand() < 0.1 && !(x === X(-2) || x === X(3))) continue;
          segs.push({ x1: x, y1: a, x2: x, y2: b, main: isMainX(x) });
        }
      });
      ys.forEach(function (y) {
        for (var i = 0; i < xs.length - 1; i++) {
          var a = xs[i], b = xs[i + 1];
          if (y > park.y0 && y < park.y1 && a >= park.x0 && b <= park.x1) continue;
          if (!isMainY(y) && rand() < 0.1) continue;
          segs.push({ x1: a, y1: y, x2: b, y2: y, main: isMainY(y) });
        }
      });

      layer = document.createElement('canvas');
      layer.width = cv.width; layer.height = cv.height;
      lctx = layer.getContext('2d');
      lctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      lctx.fillStyle = '#050309'; lctx.fillRect(0, 0, W, H);
      var amb = lctx.createRadialGradient(ox, oy, 0, ox, oy, Math.max(W, H) * 0.65);
      amb.addColorStop(0, 'rgba(70,44,150,0.16)'); amb.addColorStop(1, 'rgba(70,44,150,0)');
      lctx.fillStyle = amb; lctx.fillRect(0, 0, W, H);

      // park
      var pc = [[park.x0, park.y0], [park.x1, park.y0], [park.x1, park.y1], [park.x0, park.y1]].map(function (p) { return tx(p[0], p[1]); });
      lctx.beginPath(); pc.forEach(function (p, i) { if (i) lctx.lineTo(p[0], p[1]); else lctx.moveTo(p[0], p[1]); }); lctx.closePath();
      lctx.lineJoin = 'round'; lctx.lineWidth = 14 * S;
      lctx.fillStyle = 'rgba(12,26,21,0.62)'; lctx.strokeStyle = 'rgba(12,26,21,0.62)';
      lctx.fill(); lctx.stroke();
      for (var tr = 0; tr < 70; tr++) {
        var px = park.x0 + 8 * S + rand() * (park.x1 - park.x0 - 16 * S);
        var py = park.y0 + 8 * S + rand() * (park.y1 - park.y0 - 16 * S);
        var pp = tx(px, py);
        lctx.beginPath(); lctx.arc(pp[0], pp[1], (3 + rand() * 7) * S, 0, Math.PI * 2);
        lctx.fillStyle = 'rgba(26,54,42,' + (0.18 + rand() * 0.22).toFixed(2) + ')'; lctx.fill();
      }

      // streets
      lctx.lineCap = 'round';
      segs.forEach(function (s) {
        var a = tx(s.x1, s.y1), b = tx(s.x2, s.y2);
        if (!onScreen(a, 400) && !onScreen(b, 400)) return;
        lctx.beginPath(); lctx.moveTo(a[0], a[1]); lctx.lineTo(b[0], b[1]);
        lctx.strokeStyle = s.main ? 'rgba(196,184,255,0.13)' : 'rgba(186,176,255,0.07)';
        lctx.lineWidth = (s.main ? 2.2 : 1.1) * S;
        lctx.stroke();
      });

      // lit windows
      for (var bi = 0; bi < xs.length - 1; bi++) {
        for (var bj = 0; bj < ys.length - 1; bj++) {
          var cx0 = xs[bi], cx1 = xs[bi + 1], cy0 = ys[bj], cy1 = ys[bj + 1];
          if (cx0 >= park.x0 && cx1 <= park.x1 && cy0 >= park.y0 && cy1 <= park.y1) continue;
          var probe = tx((cx0 + cx1) / 2, (cy0 + cy1) / 2);
          if (!onScreen(probe, 80)) continue;
          var n = Math.floor(rand() * 7);
          for (var w = 0; w < n; w++) {
            var wx = cx0 + 9 * S + rand() * (cx1 - cx0 - 18 * S);
            var wy = cy0 + 9 * S + rand() * (cy1 - cy0 - 18 * S);
            var wp = tx(wx, wy);
            var warmW = rand() < 0.75;
            lctx.fillStyle = warmW ? 'rgba(255,214,160,' + (0.18 + rand() * 0.32).toFixed(2) + ')' : 'rgba(176,190,255,' + (0.14 + rand() * 0.2).toFixed(2) + ')';
            var sz = (1 + rand() * 1.3) * S;
            lctx.fillRect(wp[0], wp[1], sz, sz);
          }
        }
      }

      // lamps
      lamps = [];
      var c0 = tx(0, 0);
      segs.forEach(function (s) {
        var len = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
        var step = (s.main ? 25 : 42) * S;
        var vert = s.x1 === s.x2;
        var off = (s.main ? 4.5 : 3.2) * S;
        var side = 1;
        for (var d = step * 0.5; d < len; d += step * (0.7 + rand() * 0.6)) {
          side = -side;
          var gx = s.x1 + (s.x2 - s.x1) * d / len + (vert ? side * off : 0);
          var gy = s.y1 + (s.y2 - s.y1) * d / len + (vert ? 0 : side * off);
          if (inPark(gx, gy, -1.5 * S)) continue;
          if (!s.main && rand() < 0.22) continue;
          var p = tx(gx, gy);
          if (!onScreen(p, 30)) continue;
          var dist = Math.hypot(p[0] - c0[0], p[1] - c0[1]);
          lamps.push({
            x: p[0], y: p[1],
            r: (s.main ? 15 : 10.5) * S * (0.85 + rand() * 0.3),
            a: s.main ? 0.75 + rand() * 0.25 : 0.35 + rand() * 0.5,
            d: 0.15 + dist / Math.max(W, H) * 2.2 + rand() * 0.35
          });
        }
      });
      introEnd = 0;
      lamps.forEach(function (l) { if (l.d > introEnd) introEnd = l.d; });
      introEnd += 0.5;
      baked = false;
    }

    function drawLamps(c, t, all) {
      c.globalCompositeOperation = 'lighter';
      for (var i = 0; i < lamps.length; i++) {
        var l = lamps[i];
        var k = all ? 1 : clamp((t - l.d) / 0.45, 0, 1);
        if (!k) continue;
        c.globalAlpha = l.a * k;
        c.drawImage(warm, l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
    }

    function pointAt(dist) {
      var acc = 0;
      for (var i = 0; i < segLen.length; i++) {
        if (acc + segLen[i] >= dist) {
          var f = (dist - acc) / segLen[i];
          return [route[i][0] + (route[i + 1][0] - route[i][0]) * f, route[i][1] + (route[i + 1][1] - route[i][1]) * f];
        }
        acc += segLen[i];
      }
      return route[route.length - 1].slice();
    }
    function strokeRoute(to, width, style) {
      var acc = 0;
      ctx.beginPath(); ctx.moveTo(route[0][0], route[0][1]);
      for (var i = 0; i < segLen.length; i++) {
        if (acc + segLen[i] >= to) { var p = pointAt(to); ctx.lineTo(p[0], p[1]); break; }
        ctx.lineTo(route[i + 1][0], route[i + 1][1]);
        acc += segLen[i];
      }
      ctx.lineWidth = width; ctx.strokeStyle = style; ctx.stroke();
    }
    var ease = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var easeS = function (x) { return -(Math.cos(Math.PI * x) - 1) / 2; };

    function draw(t) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(layer, 0, 0);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      if (!baked) {
        if (t > introEnd) { drawLamps(lctx, 0, true); baked = true; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(layer, 0, 0); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
        else drawLamps(ctx, t, false);
      }

      var pr = ease(clamp((t - 1.0) / 2.4, 0, 1));
      var CYCLE = 13, HOLD = 2.4;
      var local = Math.max(0, t - 3.6) % (CYCLE + HOLD);
      var u = t < 3.6 ? 0 : easeS(clamp(local / CYCLE, 0, 1));
      if (reduce) { pr = 1; u = 0.55; }

      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (pr > 0) {
        var to = routeLen * pr;
        strokeRoute(to, 18 * S, 'rgba(167,139,250,0.12)');
        strokeRoute(to, 8 * S, 'rgba(167,139,250,0.32)');
        strokeRoute(to, 2.8 * S, 'rgba(196,181,253,0.95)');
      }
      var walked = routeLen * u;
      if (u > 0) {
        strokeRoute(walked, 9 * S, 'rgba(237,230,255,0.22)');
        strokeRoute(walked, 3.2 * S, 'rgba(250,247,255,1)');
      }

      // home
      if (pr > 0.6) {
        var ha = clamp((pr - 0.6) / 0.4, 0, 1);
        ctx.globalAlpha = ha;
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(violet, home[0] - 44 * S, home[1] - 44 * S, 88 * S, 88 * S);
        ctx.globalCompositeOperation = 'source-over';
        ctx.beginPath(); ctx.arc(home[0], home[1], 10.5 * S, 0, Math.PI * 2); ctx.fillStyle = '#DFCCFA'; ctx.fill();
        var hs = 5.2 * S;
        ctx.beginPath();
        ctx.moveTo(home[0] - hs, home[1] - hs * 0.05);
        ctx.lineTo(home[0], home[1] - hs * 0.95);
        ctx.lineTo(home[0] + hs, home[1] - hs * 0.05);
        ctx.lineTo(home[0] + hs * 0.72, home[1] - hs * 0.05);
        ctx.lineTo(home[0] + hs * 0.72, home[1] + hs * 0.8);
        ctx.lineTo(home[0] - hs * 0.72, home[1] + hs * 0.8);
        ctx.lineTo(home[0] - hs * 0.72, home[1] - hs * 0.05);
        ctx.closePath(); ctx.fillStyle = '#241452'; ctx.fill();
        ctx.globalAlpha = 1;
      }
      // arrival burst
      if (!reduce && t > 3.6 && local > CYCLE) {
        var bp = (local - CYCLE) / HOLD;
        ctx.beginPath(); ctx.arc(home[0], home[1], (12 + bp * 60) * S, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(223,204,250,' + (0.6 * (1 - bp)).toFixed(3) + ')'; ctx.lineWidth = 1.5 * S; ctx.stroke();
      }

      // walker + lamps around her
      var dotA = clamp((t - 0.5) / 0.8, 0, 1);
      var p = pointAt(walked);
      if (dotA > 0) {
        ctx.globalCompositeOperation = 'lighter';
        var R = 95 * S;
        for (var i = 0; i < lamps.length; i++) {
          var l = lamps[i];
          var dx = l.x - p[0], dy = l.y - p[1];
          if (dx > R || dx < -R || dy > R || dy < -R) continue;
          var dd = Math.sqrt(dx * dx + dy * dy);
          if (dd > R) continue;
          ctx.globalAlpha = (1 - dd / R) * 0.85 * dotA;
          ctx.drawImage(warm, l.x - l.r * 1.7, l.y - l.r * 1.7, l.r * 3.4, l.r * 3.4);
        }
        ctx.globalAlpha = 0.75 * dotA;
        ctx.drawImage(violet, p[0] - 42 * S, p[1] - 42 * S, 84 * S, 84 * S);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        if (!reduce) {
          var ph = (t % 2) / 2;
          ctx.beginPath(); ctx.arc(p[0], p[1], (7 + ph * 24) * S, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(167,139,250,' + (0.55 * (1 - ph) * dotA).toFixed(3) + ')'; ctx.lineWidth = 1.4 * S; ctx.stroke();
        }
        ctx.globalAlpha = dotA;
        ctx.beginPath(); ctx.arc(p[0], p[1], 6.5 * S, 0, Math.PI * 2); ctx.fillStyle = '#FFFFFF'; ctx.fill();
        ctx.beginPath(); ctx.arc(p[0], p[1], 3.8 * S, 0, Math.PI * 2); ctx.fillStyle = '#7C5CF5'; ctx.fill();
        ctx.globalAlpha = 1;
      }

      // "Lena & Mia schauen zu" chip follows the walker
      if (chip) {
        var cx = clamp(p[0] + 16, 12, W - chipW - 12);
        var cy = clamp(p[1] - 52, 70, Math.min(H - 60, textTop - 46));
        chip.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
        if (pr >= 1 && !chip.classList.contains('is-on')) { chipW = chip.offsetWidth || chipW; chip.classList.add('is-on'); }
      }
    }

    function loop(now) {
      raf = 0;
      if (!running) return;
      draw((now - start) / 1000);
      raf = requestAnimationFrame(loop);
    }
    function play() { if (!raf && running && !reduce) raf = requestAnimationFrame(loop); }

    build();
    if (reduce) { draw(99); } else { play(); }

    var lastW = W, lastH = H, rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        var r = hero.getBoundingClientRect();
        if (Math.abs(r.width - lastW) < 2 && Math.abs(r.height - lastH) < 140) return;
        build(); lastW = W; lastH = H;
        var t = (performance.now() - start) / 1000;
        if (reduce || t > introEnd) { drawLamps(lctx, 0, true); baked = true; }
        if (reduce) draw(99);
      }, 160);
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        running = e[0].isIntersecting && !document.hidden;
        if (running) play();
      }).observe(hero);
    }
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden && hero.getBoundingClientRect().bottom > 0;
      if (running) play();
    });

    if (!reduce) {
      onScroll.push(function () {
        var y = window.scrollY;
        if (y > H * 1.2) return;
        stage.style.transform = 'translate3d(0,' + (y * 0.32).toFixed(1) + 'px,0)';
        stage.style.opacity = clamp(1 - y / (H * 0.95), 0, 1).toFixed(3);
      });
    }
  })();

  runScroll();
})();
