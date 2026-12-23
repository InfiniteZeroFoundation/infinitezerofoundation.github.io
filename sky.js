// Supporters: each name becomes a logo when logo-<name>.png or .svg sits next to this page.
// Logos with a clear background are shown in white, so they match; anything else is left as it is.
(function () {
  document.querySelectorAll('[data-logo]').forEach(function (el) {
    var name = el.textContent.replace(/\u00a0/g, ' '), kinds = ['png', 'svg'];
    (function next() {
      var kind = kinds.shift(); if (!kind) return;
      var img = new Image();
      img.onerror = next;
      img.onload = function () {
        img.alt = name; img.className = 'backed-logo';
        try {
          var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 40;
          x.drawImage(img, 0, 0, 40, 40);
          if ([[0, 0], [39, 0], [0, 39], [39, 39]].every(function (p) { return x.getImageData(p[0], p[1], 1, 1).data[3] < 40; })) img.className += ' is-clear';
        } catch (e) {}
        if (el.hasAttribute('data-keep-name')) { img.alt = ''; el.insertBefore(img, el.firstChild); el.classList.add('has-mark'); return; }
        el.textContent = ''; el.appendChild(img); el.title = name; el.classList.add('is-logo');
      };
      img.src = 'logo-' + el.getAttribute('data-logo') + '.' + kind;
    })();
  });
})();

// Hero starfield: drawn once, and again only when the window is resized.
// Nothing here animates; the loop mark is a static inline SVG.
(function () {
  document.documentElement.classList.add('js');

  var menu = document.querySelector('.menu');
  if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.open = false; });

  var cv = document.getElementById('sky'), copy = document.querySelector('.hero-copy');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');

  function smooth(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  function draw() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = cv.getBoundingClientRect(), W = r.width, H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var c = copy.getBoundingClientRect(), stacked = W < 1024;
    var edge = stacked ? c.bottom - r.top : c.left - r.left + Math.min(c.width, 640);
    var seed = 11;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    var n = Math.round(W * H / 1500);
    for (var i = 0; i < n; i++) {
      var m = Math.pow(rnd(), 3.2), x = rnd() * W, y = rnd() * H, col = rnd() < 0.2 ? '178,204,255' : '232,240,255';
      // keep the text on clean ground: stars live behind the graphic (below the copy when stacked)
      var k = stacked ? smooth(edge + 24, edge + 140, y) : smooth(edge + 40, edge + 260, x);
      k *= smooth(64, 140, y); // keep the nav band clean
      if (k <= 0.02) continue;
      var rad = 0.35 + m * 1.1, a = (0.22 + m * 0.7) * k;
      ctx.fillStyle = 'rgba(' + col + ',' + a.toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.2832); ctx.fill();
    }
  }

  draw();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(draw, 150); });
})();
