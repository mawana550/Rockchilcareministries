/* Holiday pop-up: used by the website (shows it) and admin.html (controls it). */
(function () {
  'use strict';
  var AUTO = [
    { id: 'christmas', name: 'Christmas', when: '20 to 26 December', effect: 'snow', title: 'Merry Christmas! 🎄', message: 'From all of us at Rock ChildCare Ministries, may your home be filled with joy, peace and hope.' },
    { id: 'newyear', name: 'New Year', when: '31 December to 2 January', effect: 'stars', title: 'Happy New Year! 🎉', message: 'Thank you for standing with our children. May the new year bring you many blessings.' },
    { id: 'easter', name: 'Easter', when: 'Good Friday to Easter Monday (date worked out every year)', effect: 'stars', title: 'Happy Easter! ✝️', message: 'He is risen. We wish you and your family a blessed Easter.' },
    { id: 'independence', name: 'Uganda Independence Day', when: '9 October', effect: 'stars', title: 'Happy Independence Day! 🇺🇬', message: 'For God and my country.' }
  ];
  function easter(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30,
      l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return new Date(y, Math.floor(n / 31) - 1, n % 31 + 1);
  }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function between(x, a, b) { return a <= b ? x >= a && x <= b : x >= a || x <= b; }
  function autoOn(id, d) {
    var md = iso(d).slice(5);
    if (id === 'christmas') return between(md, '12-20', '12-26');
    if (id === 'newyear') return between(md, '12-31', '01-02');
    if (id === 'independence') return md === '10-09';
    var e = easter(d.getFullYear()), at = function (n) { return iso(new Date(e.getFullYear(), e.getMonth(), e.getDate() + n)); };
    return between(iso(d), at(-2), at(1));
  }
  function merged(cfg, h) { return Object.assign({ on: true }, h, ((cfg || {}).auto || {})[h.id] || {}); }
  /* Order: "show now" first, then your own days, then the automatic ones. */
  function current(cfg, d) {
    cfg = cfg || {}; d = d || new Date();
    if (cfg.enabled === false) return null;
    var list = cfg.custom || [], today = iso(d), i, c;
    for (i = 0; i < list.length; i++) if (list[i].now) return list[i];
    for (i = 0; i < list.length; i++) {
      c = list[i]; if (!c.from) continue;
      var to = c.to || c.from;
      if (c.yearly ? between(today.slice(5), c.from.slice(5), to.slice(5)) : between(today, c.from, to) && c.from <= to) return c;
    }
    for (i = 0; i < AUTO.length; i++) { c = merged(cfg, AUTO[i]); if (c.on && autoOn(c.id, d)) return c; }
    return null;
  }

  function fall(effect) {
    if (effect === 'none' || matchMedia('(prefers-reduced-motion: reduce)').matches) return function () {};
    var cv = document.createElement('canvas'), x = cv.getContext('2d'), W, H, raf, last = 0;
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:6450';
    document.body.appendChild(cv);
    function size() { var r = window.devicePixelRatio || 1; W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); }
    size(); addEventListener('resize', size);
    var kinds = effect === 'snow' ? ['flake', 'flake', 'flake', 'star', 'dot'] : ['star', 'star', 'dot', 'bit'];
    var colors = ['#e0313f', '#1fa855', '#ff6b00', '#d6336c'];
    var P = [], n = Math.min(70, Math.round(W / 18));
    for (var i = 0; i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * H - H, s: 3 + Math.random() * 6, v: 25 + Math.random() * 40, a: Math.random() * 6.3, k: kinds[i % kinds.length], c: colors[i % colors.length] });
    function draw(p) {
      x.save(); x.translate(p.x, p.y); x.rotate(p.a);
      x.beginPath();
      if (p.k === 'flake') {
        x.strokeStyle = '#8fb8e0'; x.lineWidth = 1;
        for (var j = 0; j < 6; j++) { x.rotate(Math.PI / 3); x.moveTo(0, 0); x.lineTo(0, -p.s); x.moveTo(0, -p.s * .55); x.lineTo(p.s * .28, -p.s * .82); x.moveTo(0, -p.s * .55); x.lineTo(-p.s * .28, -p.s * .82); }
        x.stroke();
      } else if (p.k === 'star') {
        for (var q = 0; q < 10; q++) { var r = q % 2 ? p.s * .32 : p.s * .8, t = q * Math.PI / 5; x.lineTo(r * Math.sin(t), -r * Math.cos(t)); }
        x.fillStyle = '#f5b819'; x.fill();
      } else if (p.k === 'dot') { x.arc(0, 0, p.s * .4, 0, 6.3); x.fillStyle = p.c; x.fill(); }
      else { x.fillStyle = p.c; x.fillRect(-p.s * .4, -p.s * .2, p.s * .8, p.s * .4); }
      x.restore();
    }
    function step(t) {
      var dt = Math.min((t - last) / 1000, .05); last = t; x.clearRect(0, 0, W, H);
      P.forEach(function (p) { p.y += p.v * dt; p.a += dt * .5; p.x += Math.sin(p.a * 2) * 12 * dt; if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; } draw(p); });
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return function () { cancelAnimationFrame(raf); removeEventListener('resize', size); cv.remove(); };
  }

  var stopLast;
  function show(h) {
    var old = document.getElementById('holidayPop'); if (old) old.remove();
    if (stopLast) stopLast();
    var back = document.createElement('div'); back.id = 'holidayPop'; back.setAttribute('data-cms-lock', '');
    back.style.cssText = 'position:fixed;inset:0;z-index:6400;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:20px';
    back.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="hpT" style="width:100%;max-width:440px;max-height:90vh;overflow:auto;text-align:center;padding:38px 28px 28px;border-radius:22px;border:1px solid #f5b819;color:#fff;background:radial-gradient(circle at 15% 20%,#173d27,transparent 55%),radial-gradient(circle at 90% 85%,#45141a,transparent 55%),#0b0d0c">' +
      '<h2 id="hpT" style="color:#ffd566;font-size:1.9rem;line-height:1.25;margin:0 0 12px"></h2><p style="margin:0 0 22px;line-height:1.6"></p>' +
      '<button type="button" style="border:0;border-radius:50px;padding:12px 30px;font:700 1rem inherit;font-family:inherit;cursor:pointer;background:var(--orange,#ff6b00);color:#fff">Continue to website</button></div>';
    back.querySelector('h2').textContent = h.title || h.name || '';
    back.querySelector('p').textContent = h.message || '';
    document.body.appendChild(back);
    var stop = stopLast = fall(h.effect || 'snow'), btn = back.querySelector('button');
    function close() { back.remove(); document.removeEventListener('keydown', key); setTimeout(stop, 12000); }
    function key(e) { if (e.key === 'Escape') close(); }
    btn.onclick = close; back.onclick = function (e) { if (e.target === back) close(); };
    document.addEventListener('keydown', key); btn.focus();
  }

  window.HOLIDAYS = { AUTO: AUTO, merged: merged, current: current, show: show };
  if (!window.CMS_ADMIN) ((window.CMS && window.CMS.ready) || Promise.resolve()).then(function () {
    if (window.CMS && window.CMS.editing) return;
    var h = current(window.CMS && window.CMS.data && window.CMS.data.popup);
    if (h) show(h);
  });
})();
