(function () {
  'use strict';
  var P = window.IV_PRODUCTS || [], C = window.IV_CATS || {}, by = window.ivBySlug, esc = window.ivEsc;
  var carousel = document.getElementById('hero-carousel'), track = document.getElementById('hero-track');
  if (carousel && track) {
    var slides = [].slice.call(track.children), dots = document.getElementById('hero-dots'), current = 0, timer, paused = false, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    dots.innerHTML = slides.map(function (_, i) { return '<button type="button" aria-label="Show banner ' + (i + 1) + '"' + (i ? '' : ' aria-current="true"') + '></button>'; }).join('');
    function mark() { slides.forEach(function (slide, i) { slide.classList.toggle('is-active', i === current); }); [].forEach.call(dots.children, function (dot, i) { if (i === current) dot.setAttribute('aria-current', 'true'); else dot.removeAttribute('aria-current'); }); }
    function go(n, manual) { current = (n + slides.length) % slides.length; track.scrollTo({ left: slides[current].offsetLeft, behavior: reduce ? 'auto' : 'smooth' }); mark(); if (manual) clearInterval(timer); }
    function play() { clearInterval(timer); if (!reduce && !paused) timer = setInterval(function () { go(current + 1); }, 5600); }
    document.querySelectorAll('[data-hero]').forEach(function (button) { button.addEventListener('click', function () { go(current + Number(button.dataset.hero), true); }); });
    dots.addEventListener('click', function (event) { var button = event.target.closest('button'); if (button) go([].indexOf.call(dots.children, button), true); });
    track.addEventListener('scroll', function () { clearTimeout(track._scroll); track._scroll = setTimeout(function () { var nearest = 0, distance = Infinity; slides.forEach(function (slide, i) { var d = Math.abs(track.scrollLeft - slide.offsetLeft); if (d < distance) { distance = d; nearest = i; } }); current = nearest; mark(); }, 60); }, { passive: true });
    ['mouseenter', 'focusin', 'touchstart'].forEach(function (event) { carousel.addEventListener(event, function () { paused = true; clearInterval(timer); }, { passive: true }); });
    carousel.addEventListener('mouseleave', function () { paused = false; play(); }); carousel.addEventListener('touchend', function () { clearTimeout(carousel._t); carousel._t = setTimeout(function () { paused = false; play(); }, 4000); }, { passive: true }); carousel.addEventListener('focusout', function (event) { if (!carousel.contains(event.relatedTarget)) { paused = false; play(); } }); play();
  }
  var trust = [['trust-official', 'Official distributor', 'Nature’s Bounty in Pakistan'], ['trust-cod', 'Cash on Delivery', 'Pay after receiving your parcel'], ['trust-delivery', 'Free delivery', 'All over Pakistan'], ['trust-whatsapp', 'Easy support', 'By WhatsApp or phone']];
  var trustGrid = document.getElementById('trust-grid'); if (trustGrid) trustGrid.innerHTML = trust.map(function (x) { return '<div class="trust-item"><span class="icon3d"><img src="assets/img/icons3d/' + x[0] + '.webp" width="72" height="72" alt="" loading="lazy"></span><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></div>'; }).join('');
  // owner's own category illustrations (from the live site), all 18 categories, alphabetical like the live site
  var categoryData = ['beauty-support','bone-joint-health','brain-health','cholesterol-support','digestive-health','energy-support','eye-health','general-wellness','hair-care','heart-health','immune-antioxidant-support','mens-health','mood-stress-support','prenatal-health','sleep-support','urinary-tract-health','weight-management','womens-health'];
  var categoryGrid = document.getElementById('category-grid'); if (categoryGrid) categoryGrid.innerHTML = categoryData.filter(function (c) { return C[c]; }).map(function (c) { return '<a href="shop.html?cat=' + encodeURIComponent(c) + '"><img src="assets/img/cat-icons/' + c + '.webp" width="200" height="200" alt="" loading="lazy"><b>' + esc(C[c]) + '</b></a>'; }).join('');
  var catMore = document.getElementById('cat-more');
  if (catMore && categoryGrid) catMore.addEventListener('click', function () { var on = categoryGrid.classList.toggle('show-all'); catMore.setAttribute('aria-expanded', on); catMore.textContent = on ? 'Show fewer categories' : 'View all categories'; });
  var featured = ['nb-biotin-10000mcg-120-softgels','natures-bounty-fish-oil-1200mg-plus-omega-3-60-softgels','nb-d3-5000iu-150-rapid-release-softgels','natures-bounty-advanced-magnesium-glycinate-360-mg-90-capsules'].map(by).filter(Boolean), inStock = P.filter(function (p) { return p.stock; });
  var popular = featured.concat(inStock.filter(function (p) { return featured.indexOf(p) < 0 && !p.bundle; }).slice(0, 4));
  var fresh = inStock.filter(function (p) { return !p.bundle; }).slice(0, 8);
  var productGrid = document.getElementById('product-grid');
  var offDeal = function (p) { return p.was ? 1 - p.price / p.was : 0; };
  var discounts = inStock.filter(function (p) { return p.cats.indexOf('special-discounts') > -1 && !p.bundle; }).sort(function (a, b) { return offDeal(b) - offDeal(a); });
  var bundleList = inStock.filter(function (p) { return p.bundle; });
  function draw(which) { if (productGrid) productGrid.innerHTML = (which === 'discounts' ? discounts : which === 'bundles' ? bundleList : popular).slice(0, 8).map(window.ivCard).join(''); }
  document.querySelectorAll('[data-product-tab]').forEach(function (button) { button.addEventListener('click', function () { document.querySelectorAll('[data-product-tab]').forEach(function (item) { item.setAttribute('aria-selected', item === button ? 'true' : 'false'); }); draw(button.dataset.productTab); }); }); draw('popular');
  var bundleGrid = document.getElementById('bundle-grid'); if (bundleGrid) bundleGrid.innerHTML = inStock.filter(function (p) { return p.bundle; }).sort(function (a, b) { return (b.was ? 1 - b.price / b.was : 0) - (a.was ? 1 - a.price / a.was : 0); }).slice(0, 8).map(window.ivCard).join('');
  var blogs = (window.IV_BLOG || []).filter(function (b) { return b.img; }).slice(0, 3), journal = document.getElementById('journal-grid');
  if (journal) journal.innerHTML = blogs.map(function (b) { return '<a class="journal-card" href="' + esc(b.url) + '" target="_blank" rel="noopener"><img src="' + esc(b.img) + '" alt="" width="600" height="360" loading="lazy"><span><small>Wellness journal</small><h3>' + esc(b.t) + '</h3><em>Read article</em></span></a>'; }).join('');
}());
/* showcase video: pause/play button, and respect reduced motion */
(function(){var v=document.querySelector('.sc-video'),b=document.querySelector('.sc-toggle');if(!v||!b)return;
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){v.removeAttribute('autoplay');v.pause();b.setAttribute('aria-pressed','true');b.setAttribute('aria-label','Play video');b.firstChild.textContent='▶';}
b.addEventListener('click',function(){if(v.paused){v.play();b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Pause video');b.firstChild.textContent='❚❚';}else{v.pause();b.setAttribute('aria-pressed','true');b.setAttribute('aria-label','Play video');b.firstChild.textContent='▶';}});})();

/* Shop the Feed (Jacked Nutrition style): reel cards that play muted while on screen, a product
   thumbnail to shop, and a click that opens the reel with sound.
   REEL: the Instagram reel every card uses for now. Save its MP4 as assets/video/reels/reel-1.mp4
   (Instagram app > reel > ... > Download/Save, or from Meta Business Suite) and set REEL_MP4 below.
   Until the file exists, each card shows a short preview clip and clicking opens the reel on Instagram. */
(function () {
  // the owner's real Instagram reels (prepared by tools/prepare-reels.py from ./Reel)
  var R = 'assets/video/reels/';
  // products shown in each reel (checked frame by frame)
  var ITEMS = [
    { n: 1, slugs: ['zinc-50mg-100-caplets', 'nb-vitamin-c-1000mg-plus-rose-hips'] },
    { n: 2, slugs: ['nb-super-b-complex-with-folic-plus-vit-c-150-coated-tablets'] },
    { n: 3, slugs: ['nb-l-carnitine-500mg-30-caplets', 'natures-bounty-fish-oil-1200mg-plus-omega-3-60-softgels'] },
    { n: 4, slugs: ['natures-bounty-5-htp-100mg-60-capsules', 'natures-bounty-omega-3-cod-liver-oil-100-softgels', 'nb-apple-cider-vinegar-480mg-200-tabs', 'nb-echinacea-400mg-100-capsules'] },
    { n: 5, slugs: ['nb-l-arginine-1000mg-50-tabs'] },
    { n: 11, slugs: ['natures-bounty-hair-skin-and-nails-60-coated-caplets'] },
    { n: 10, slugs: ['natures-bounty-fish-oil-1200mg-plus-omega-3-60-softgels', 'nb-calcium-magnesium-zinc-100-tabs'] },
    { n: 12, slugs: ['nb-calcium-magnesium-zinc-100-tabs', 'natures-bounty-hair-skin-and-nails-60-coated-caplets'] },
    { n: 9, slugs: ['nb-calcium-magnesium-zinc-100-tabs', 'nb-milk-thistle-1000mg-50-rapid-release-softgels', 'acidophilus-probiotic-120-tablets', 'nb-calcium-600-plus-vitamin-d3-60s-tablets'] }
  ];
  ITEMS.forEach(function (r) { r.clip = R + 'reel-' + r.n + '-preview.mp4'; r.src = R + 'reel-' + r.n + '.mp4'; r.poster = R + 'reel-' + r.n + '.webp'; });
  var P = window.IV_PRODUCTS || [], esc = window.ivEsc || function (x) { return x; }, rs = window.ivRs || function (x) { return 'Rs ' + x; };
  var track = document.getElementById('reels-track'); if (!track) return;
  var igIco = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>';
  // repeat the reels so the strip is long enough for the scroll-driven movement on wide screens
  var LIST = ITEMS;
  track.innerHTML = LIST.map(function (r, j) {
    var i = j % ITEMS.length;
    var ps = r.products = (r.slugs || [r.slug]).map(function (sl) { return P.find(function (x) { return x.slug === sl; }); }).filter(Boolean), p = ps[0];
    return '<div class="feed-card">' +
      '<button class="feed-open" type="button" data-i="' + i + '" aria-label="Watch reel' + (p ? ': ' + esc(p.title || p.name) : '') + '">' +
        '<video muted loop playsinline preload="none" poster="' + r.poster + '" src="' + r.clip + '"></video></button>' +
      '<span class="feed-ig" aria-hidden="true">' + igIco + '</span>' +
      (ps.length ? '<div class="feed-thumbs">' + ps.slice(0, 2).map(function (q) { return '<a class="feed-thumb" href="product.html?p=' + encodeURIComponent(q.slug) + '" aria-label="Shop ' + esc(q.title || q.name) + '"><img src="' + q.img[0].replace(/-0\.webp$/, '-0-300.webp') + '" alt="" loading="lazy" decoding="async" width="56" height="56"></a>'; }).join('') +
        (ps.length > 2 ? '<button class="feed-more" type="button" data-i="' + i + '" aria-label="See all ' + ps.length + ' products">+' + (ps.length - 2) + '</button>' : '') + '</div>' : '') +
    '</div>';
  }).join('');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // previews play muted while on screen (phones too); only Save-Data users get posters. Sound only after a tap.
  var lite = !!(navigator.connection && navigator.connection.saveData);
  if (!reduce && !lite && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(function () {}); } else v.pause(); }); }, { threshold: .35 });
    track.querySelectorAll('video').forEach(function (v) { io.observe(v); });
  }
  // Shoppable video viewer: reel on the left, products on the right (bottom sheet on mobile), prev/next, mute, progress.
  var modal = document.getElementById('reel-modal'); if (!modal) return;
  var mv = modal.querySelector('.sv-video'), list = document.getElementById('rm-shop'), bar = modal.querySelector('.sv-bars i'),
      muteB = modal.querySelector('.sv-mute'), playB = modal.querySelector('.sv-play'), cur = 0, last;
  var ICON = { on: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>',
               off: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
               pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>', play: '<svg viewBox="0 0 24 24" class="fill"><path d="M8 5v14l11-7z"/></svg>' };
  function ui() { muteB.innerHTML = mv.muted ? ICON.off : ICON.on; muteB.setAttribute('aria-label', mv.muted ? 'Unmute' : 'Mute');
    playB.innerHTML = mv.paused ? ICON.play : ICON.pause; playB.setAttribute('aria-label', mv.paused ? 'Play' : 'Pause'); }
  function card(p) {
    var off = p.was ? Math.round((1 - p.price / p.was) * 100) : 0, meta = [p.strength, p.count && p.form ? p.count + ' ' + p.form : ''].filter(Boolean).join(' \u00b7 ');
    return '<article class="sv-item"><a class="sv-img" href="product.html?p=' + encodeURIComponent(p.slug) + '"><img src="' + p.img[0] + '" alt="">' + (off ? '<span>-' + off + '%</span>' : '') + '</a>' +
      '<div class="sv-info"><a href="product.html?p=' + encodeURIComponent(p.slug) + '"><b>' + esc(p.title || p.name) + '</b></a>' + (meta ? '<small>' + esc(meta) + '</small>' : '') +
      '<p><strong>' + rs(p.price) + '</strong>' + (p.was ? '<s>' + rs(p.was) + '</s>' : '') + '</p></div>' +
      '<button class="sv-add" type="button" data-add="' + p.id + '"' + (p.stock ? '' : ' disabled') + '>' + (p.stock ? 'Add to cart' : 'Sold out') + '</button></article>';
  }
  function show(i) {
    cur = (i + ITEMS.length) % ITEMS.length; var r = ITEMS[cur];
    // only one video decodes at a time: stop the feed previews behind the viewer
    track.querySelectorAll('video').forEach(function (v) { v.pause(); });
    mv.preload = 'auto';
    mv.src = r.src; mv.poster = r.poster; mv.loop = false; mv.currentTime = 0;
    list.innerHTML = r.products.map(card).join('');
    document.getElementById('sv-count').textContent = r.products.length + (r.products.length > 1 ? ' products' : ' product');
    mv.play().catch(function () { mv.muted = true; mv.play().catch(function () {}); }).then(ui); ui();
  }
  function close() { mv.pause(); mv.removeAttribute('src'); mv.load(); modal.hidden = true; document.body.style.overflow = ''; if (last) last.focus();
    if (!reduce && !lite) track.querySelectorAll('video').forEach(function (v) { var r = v.getBoundingClientRect(); if (r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight) v.play().catch(function () {}); }); }
  track.addEventListener('click', function (e) {
    var c = e.target.closest('.feed-open, .feed-more'); if (!c) return;
    last = c; mv.muted = false; modal.hidden = false; document.body.style.overflow = 'hidden'; show(+c.dataset.i);
    modal.querySelector('.sv-box').focus && setTimeout(function () { muteB.focus(); }, 50);
  });
  modal.addEventListener('click', function (e) {
    if (e.target.closest('[data-rm-close]')) return close();
    var st = e.target.closest('[data-sv-step]'); if (st) return show(cur + (+st.dataset.svStep));
    if (e.target.closest('.sv-mute')) { mv.muted = !mv.muted; return ui(); }
    if (e.target.closest('.sv-play') || e.target.closest('.sv-tap')) { if (mv.paused) mv.play(); else mv.pause(); return setTimeout(ui, 30); }
  });
  mv.addEventListener('timeupdate', function () { if (mv.duration) bar.style.width = (mv.currentTime / mv.duration * 100) + '%'; });
  mv.addEventListener('ended', function () { show(cur + 1); });
  mv.addEventListener('play', ui); mv.addEventListener('pause', ui);
  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') show(cur + 1); else if (e.key === 'ArrowLeft') show(cur - 1);
  });
})();

/* Shop the Feed: normal horizontal carousel (no scroll-pinning). Arrows on desktop, swipe/trackpad everywhere. */
(function () {
  var track = document.getElementById('reels-track'), head = document.querySelector('.feed-follow');
  if (!track || !head || head.querySelector('.feed-arrows')) return;
  var nav = document.createElement('div'); nav.className = 'feed-arrows';
  nav.innerHTML = '<button type="button" data-d="-1" aria-label="Previous videos"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" data-d="1" aria-label="Next videos"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>';
  head.appendChild(nav);
  nav.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return;
    var card = track.querySelector('.feed-card'), step = card ? card.offsetWidth + 24 : 320;
    track.scrollBy({ left: +b.dataset.d * step * 2, behavior: 'smooth' }); });
})();
