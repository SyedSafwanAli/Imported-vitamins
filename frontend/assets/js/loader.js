/* Simple page loader: white screen with the logo and a thin green progress line, fades out when the page is ready.
   Shown once per browser session (first page view). ?loader=1 forces it.
   Load in <head> without defer so it shows before the page paints. */
(function () {
  var d = document, de = d.documentElement;
  var force = /[?&]loader=1/.test(location.search), seen = null;
  try { seen = sessionStorage.getItem('iv_loaded'); } catch (e) {}
  if (seen && !force) return;
  try { sessionStorage.setItem('iv_loaded', '1'); } catch (e) {}

  var el = d.createElement('div');
  el.id = 'iv-loader'; el.setAttribute('role', 'status'); el.setAttribute('aria-label', 'Loading');
  el.innerHTML = '<style>' +
    '#iv-loader{position:fixed;inset:0;z-index:2147483000;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;transition:opacity .35s ease}' +
    '#iv-loader.out{opacity:0;pointer-events:none}' +
    '#iv-loader img{width:120px;height:auto;animation:ivl-pulse 1.4s ease-in-out infinite}' +
    '#iv-loader .bar{width:120px;height:3px;border-radius:3px;background:#e9eee0;overflow:hidden}' +
    '#iv-loader .bar i{display:block;height:100%;width:40%;border-radius:3px;background:#627F3A;animation:ivl-slide 1s ease-in-out infinite}' +
    '@keyframes ivl-pulse{50%{opacity:.6}}@keyframes ivl-slide{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}' +
    '@media(prefers-reduced-motion:reduce){#iv-loader img,#iv-loader .bar i{animation:none}}' +
    '</style><img src="assets/img/logo.png" alt="Imported Vitamins" width="120" height="55"><div class="bar"><i></i></div>';
  de.appendChild(el);

  var t0 = Date.now(), gone = false;
  function hide() {
    if (gone) return; gone = true;
    setTimeout(function () { el.classList.add('out'); setTimeout(function () { el.remove(); }, 400); }, Math.max(0, 400 - (Date.now() - t0)));
  }
  if (d.readyState === 'complete') hide(); else window.addEventListener('load', hide);
  setTimeout(hide, 4000);   // never hold the site long on a slow network
})();
