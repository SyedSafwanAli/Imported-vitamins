/* Page loader: deep green screen, a supplement bottle is drawn by its stroke, the cap lifts, capsules drop in
   and stack up with the real page load. When the page is ready the cap closes, the label appears and the screen slides away.
   Shown once per browser session (first page view), skipped for prefers-reduced-motion. ?loader=1 forces it.
   Load this file in <head> without defer so it shows before the page paints. */
(function () {
  var d = document, de = d.documentElement;
  var force = /[?&]loader=1/.test(location.search), seen = null;
  try { seen = sessionStorage.getItem('iv_loaded'); } catch (e) {}
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ((seen || reduce) && !force) return;
  try { sessionStorage.setItem('iv_loaded', '1'); } catch (e) {}

  var css =
    'html.ivl-lock,html.ivl-lock body{overflow:hidden!important}' +
    '#iv-loader{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;' +
      'background:radial-gradient(120% 90% at 50% 40%,#6f8c42 0%,#627F3A 38%,#3E5424 100%);transition:transform .8s cubic-bezier(.76,0,.24,1)}' +
    '#iv-loader.out{transform:translateY(-100%)}' +
    '#iv-loader svg{width:min(52vw,220px);height:auto;overflow:visible;transition:transform .6s cubic-bezier(.34,1.5,.64,1);filter:drop-shadow(0 22px 30px rgba(20,30,10,.28))}' +
    '#iv-loader.full svg{transform:scale(1.05)}' +
    '#iv-loader .st{fill:none;stroke:#fff;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;animation:ivl-draw 1s cubic-bezier(.65,0,.35,1) forwards}' +
    '#iv-loader .s2{animation-delay:.3s}' +
    '#iv-loader .glass{opacity:0;animation:ivl-in .5s ease .8s forwards}' +
    '#iv-loader .lid{transition:transform .5s cubic-bezier(.34,1.4,.64,1)}' +
    '#iv-loader .lid{transform-box:view-box;transform-origin:40px 58px}#iv-loader.open .lid{transform:translate(-46px,-6px) rotate(-22deg)}' +
    '#iv-loader .cp{opacity:0;transition:transform .55s cubic-bezier(.5,0,.7,1.18),opacity .1s}' +
    '#iv-loader .cp.in{opacity:1}' +
    '#iv-loader .lbl{opacity:0;transform:translateY(8px);transition:opacity .45s ease,transform .45s ease}' +
    '#iv-loader.full .lbl{opacity:1;transform:none}' +
    '#iv-loader .ivl-bar{width:150px;height:3px;border-radius:3px;background:rgba(255,255,255,.22);overflow:hidden;opacity:0;animation:ivl-in .5s ease .6s forwards}' +
    '#iv-loader .ivl-bar i{display:block;height:100%;width:0;background:#fff;border-radius:3px;transition:width .2s linear}' +
    '@keyframes ivl-draw{to{stroke-dashoffset:0}}@keyframes ivl-in{to{opacity:1}}';

  // squat supplement bottle: neck x 46..94, body x 22..118, walls straight from y 92 to 196, bottom y 214
  var body = 'M47 58v8c0 6-5 9-12 12-9 4-13 10-13 20v98c0 10 8 18 18 18h60c10 0 18-8 18-18V98c0-10-4-16-13-20-7-3-12-6-12-12v-8z';

  // capsules stacked like bricks from the bottom up
  var slots = [], rnd = function (a, b) { return a + Math.random() * (b - a); };
  for (var y = 204, row = 0; y > 74; y -= 11, row++) {
    var x0 = y > 96 ? 36 : y > 84 ? 46 : 58, x1 = y > 96 ? 104 : y > 84 ? 94 : 82;
    var n = Math.max(1, Math.round((x1 - x0) / 23) + 1), step = n > 1 ? (x1 - x0) / (n - 1) : 0;
    for (var i = 0; i < n; i++) slots.push({ x: (n > 1 ? x0 + i * step : (x0 + x1) / 2) + (row % 2 ? 5 : -5) + rnd(-2, 2), y: y + rnd(-1, 1), r: rnd(-14, 14) });
  }
  var caps = slots.map(function (s, k) {
    var dark = k % 3 === 1;
    return '<g class="cp" style="transform:translate(70px,-60px) rotate(' + Math.round(rnd(-70, 70)) + 'deg)">' +
      '<path d="M0-5H-5.2a5 5 0 0 0 0 10H0z" fill="' + (dark ? '#3E5424' : '#9DBA47') + '"/>' +
      '<path d="M0-5H5.2a5 5 0 0 1 0 10H0z" fill="#FFFFFF"/>' +
      '<rect x="-4.4" y="-3.2" width="7" height="1.4" rx=".7" fill="#fff" opacity=".45"/></g>';
  }).join('');

  var svg =
    '<svg viewBox="0 0 140 220" aria-hidden="true"><defs>' +
      '<clipPath id="ivl-clip"><path d="' + body + '"/><rect x="40" y="-90" width="60" height="150"/></clipPath>' +
      '<linearGradient id="ivl-g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>' +
    '</defs>' +
    '<path class="glass" d="' + body + '" fill="url(#ivl-g)"/>' +
    '<g clip-path="url(#ivl-clip)">' + caps + '</g>' +
    '<path class="glass" d="M32 104v80" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>' +
    '<g class="lbl"><rect x="22" y="128" width="96" height="52" fill="#fff"/><image href="assets/img/logo.png" x="40" y="133" width="60" height="42" preserveAspectRatio="xMidYMid meet"/></g>' +
    '<path class="st" pathLength="1" d="' + body + '"/>' +
    '<g class="lid"><rect class="glass" x="40" y="22" width="60" height="36" rx="8" fill="#4f6a2d"/>' +
      '<rect class="st s2" pathLength="1" x="40" y="22" width="60" height="36" rx="8"/>' +
      '<path class="glass" d="M50 29v22M58 29v22M66 29v22M74 29v22M82 29v22M90 29v22" stroke="#fff" stroke-opacity=".45" stroke-width="2.2" stroke-linecap="round"/></g>' +
    '</svg>';

  var el = d.createElement('div');
  el.id = 'iv-loader'; el.setAttribute('role', 'status'); el.setAttribute('aria-label', 'Loading Imported Vitamins');
  el.innerHTML = '<style>' + css + '</style>' + svg + '<div class="ivl-bar"><i id="ivl-bar"></i></div>';
  de.appendChild(el);
  de.classList.add('ivl-lock');

  var nodes = el.querySelectorAll('.cp'), bar = el.querySelector('#ivl-bar'), N = nodes.length;
  var level = 0, target = 0.1, dropped = 0, t0 = Date.now(), ready = false, finished = false;
  setTimeout(function () { el.classList.add('open'); }, 1050);   // cap lifts after the outline is drawn

  function drop() {
    var s = slots[dropped], g = nodes[dropped];
    g.classList.add('in');
    requestAnimationFrame(function () { g.style.transform = 'translate(' + s.x.toFixed(1) + 'px,' + s.y.toFixed(1) + 'px) rotate(' + s.r.toFixed(0) + 'deg)'; });
    dropped++;
  }
  // progress: DOM parsed -> 50%, creep while images/fonts load, 100% on window load
  var tick = setInterval(function () {
    if (Date.now() - t0 < 1350) return;
    var goal = ready ? 1 : Math.min(0.85, target + (Date.now() - t0) / 9000);
    level += (goal - level) * (ready ? 0.2 : 0.07);
    if (ready && level > 0.99) level = 1;
    if (dropped < Math.round(level * N)) drop();        // one capsule per tick so it pours, not jumps
    bar.style.width = Math.round(dropped / N * 100) + '%';
    if (dropped === N) done();
  }, 60);
  d.addEventListener('DOMContentLoaded', function () { target = 0.5; });
  function markReady() { setTimeout(function () { ready = true; }, Math.max(0, 1600 - (Date.now() - t0))); }
  if (d.readyState === 'complete') markReady(); else window.addEventListener('load', markReady);
  setTimeout(function () { ready = true; }, 7000);   // never hold the site long on a slow network

  function done() {
    if (finished) return; finished = true; clearInterval(tick);
    setTimeout(function () { el.classList.remove('open'); }, 550);          // last capsule lands, cap closes
    setTimeout(function () { el.classList.add('full'); }, 900);             // label appears
    setTimeout(function () {
      el.classList.add('out'); de.classList.remove('ivl-lock');
      setTimeout(function () { el.remove(); }, 900);
    }, 1700);
  }
})();
