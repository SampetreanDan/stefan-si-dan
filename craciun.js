/* Tema de Craciun pentru stefan-si-dan.com
   - se activeaza singura intre 1 decembrie si 6 ianuarie
   - ?craciun=1 o forteaza oricand, ?craciun=0 o opreste
   - nu modifica nimic din site: doar adauga zapada si beculete deasupra
   - nu blocheaza click-urile (pointer-events: none) */
(function () {
  'use strict';

  var params = new URLSearchParams(location.search);
  var force = params.get('craciun');
  if (force === '0') return;

  var now = new Date();
  var inSeason = now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);
  if (!inSeason && force !== '1') return;

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- stiluri ---------- */
  var css = [
    '#crcLights{position:fixed;top:0;left:0;width:100%;height:34px;z-index:55;pointer-events:none;overflow:visible}',
    '#crcLights svg{display:block;width:100%;height:34px;overflow:visible}',
    '.crc-bulb{animation:crcBlink 2.4s ease-in-out infinite}',
    '.crc-glow{animation:crcGlow 2.4s ease-in-out infinite}',
    '@keyframes crcBlink{0%,100%{opacity:1}50%{opacity:.55}}',
    '@keyframes crcGlow{0%,100%{opacity:.38}50%{opacity:.12}}',
    '#crcSnow{position:fixed;inset:0;width:100%;height:100%;z-index:55;pointer-events:none}',
    '@media (prefers-reduced-motion: reduce){.crc-bulb,.crc-glow{animation:none}}'
  ].join('\n');
  var styleEl = document.createElement('style');
  styleEl.id = 'crcStyle';
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  /* ---------- beculete ---------- */
  var COLORS = ['#E5566A', '#F2C14E', '#5FB37C', '#6FA8DC'];
  var lightsWrap = document.createElement('div');
  lightsWrap.id = 'crcLights';
  lightsWrap.setAttribute('aria-hidden', 'true');
  document.body.appendChild(lightsWrap);

  function buildLights() {
    var w = Math.max(window.innerWidth, 320);
    var step = w < 600 ? 56 : 76;
    var n = Math.ceil(w / step);
    var segW = w / n;
    var sag = 11;
    var wire = 'M0,2';
    var bulbs = '';
    for (var i = 0; i < n; i++) {
      var x0 = i * segW, x1 = (i + 1) * segW;
      wire += ' Q' + ((x0 + x1) / 2) + ',' + (2 + sag * 2) + ' ' + x1 + ',2';
      var bx = (x0 + x1) / 2;
      var by = 2 + sag + 1;
      var c = COLORS[i % COLORS.length];
      var delay = ((i * 0.37) % 2.4).toFixed(2);
      bulbs +=
        '<circle class="crc-glow" cx="' + bx + '" cy="' + (by + 6) + '" r="9" fill="' + c +
        '" style="animation-delay:-' + delay + 's"/>' +
        '<rect x="' + (bx - 1.6) + '" y="' + (by - 3) + '" width="3.2" height="4" rx="1" fill="#6b5a8a"/>' +
        '<ellipse class="crc-bulb" cx="' + bx + '" cy="' + (by + 5) + '" rx="3.4" ry="5" fill="' + c +
        '" style="animation-delay:-' + delay + 's"/>';
    }
    lightsWrap.innerHTML =
      '<svg viewBox="0 0 ' + w + ' 34" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="' + wire + '" fill="none" stroke="#6b5a8a" stroke-width="1.4" stroke-linecap="round"/>' +
      bulbs + '</svg>';
  }
  buildLights();

  /* beculetele atarna de marginea de jos a meniului, ca sa nu acopere linkurile */
  var nav = document.getElementById('mainNav');
  function placeLights() {
    lightsWrap.style.top = (nav ? nav.offsetHeight : 0) + 'px';
  }
  placeLights();
  if (nav && window.ResizeObserver) new ResizeObserver(placeLights).observe(nav);

  var resizeT;
  window.addEventListener('resize', function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () { buildLights(); placeLights(); }, 200);
  });

  /* ---------- zapada ---------- */
  if (reduceMotion) return;

  var canvas = document.createElement('canvas');
  canvas.id = 'crcSnow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, dpr = 1, flakes = [];

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.max(28, Math.min(70, Math.round(W / 24)));
    while (flakes.length < count) flakes.push(makeFlake(true));
    flakes.length = count;
  }
  function makeFlake(randomY) {
    return {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : -10,
      r: 1.4 + Math.random() * 2.6,
      vy: 0.35 + Math.random() * 0.75,
      drift: Math.random() * Math.PI * 2,
      sway: 0.3 + Math.random() * 0.7
    };
  }
  window.addEventListener('resize', size);
  size();

  var running = true;
  document.addEventListener('visibilitychange', function () {
    running = !document.hidden;
    if (running) requestAnimationFrame(tick);
  });

  function tick() {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.strokeStyle = 'rgba(124,92,191,0.45)';
    ctx.lineWidth = 1;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy;
      f.drift += 0.012;
      f.x += Math.sin(f.drift) * f.sway;
      if (f.y > H + 10) { flakes[i] = makeFlake(false); continue; }
      if (f.x < -10) f.x = W + 10;
      if (f.x > W + 10) f.x = -10;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      ctx.fill();
      ctx.stroke();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
