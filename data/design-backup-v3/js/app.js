/* Imported Vitamins — prototype app shell (vanilla JS, no libraries).
   In the WordPress theme, header/footer/cards become PHP templates; this file only powers the static design. */
(function () {
  'use strict';
  var WA = '923022012526';
  var P = window.IV_PRODUCTS || [], CATS = window.IV_CATS || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var rs = function (n) { return 'Rs ' + Number(n).toLocaleString('en-PK'); };

  /* ---------- icons (stroke, 24px grid) ---------- */
  var I = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    cart: '<path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L20.5 8H6.2"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>',
    wa: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-1 .8a4 4 0 0 1-2.1-2.1l.8-1-1-2z"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
    truck: '<path d="M2 6h12v10H2z"/><path d="M14 9h4l3 3.5V16h-7"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    seal: '<circle cx="12" cy="12" r="8"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    barcode: '<path d="M4 5v14M7 5v14M11 5v14M14 5v14M17 5v14M20 5v14"/>',
    doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8S10.5 3.5 8 4.5 9 8 12 8zm0 0s1.5-4.5 4-3.5S15 8 12 8z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6z"/><path d="m9 12 2 2 4-4"/>',
    leaf: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19c3-4 6-6 10-8"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10z"/>',
    bone: '<path d="M8.5 6.5a2.5 2.5 0 1 0-3 3l9 9a2.5 2.5 0 1 0 3-3z"/><path d="M15.5 6.5a2.5 2.5 0 1 1 3 3M8.5 17.5a2.5 2.5 0 1 1-3-3"/>',
    brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h1V4z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h-1V4z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    baby: '<circle cx="12" cy="8" r="4"/><path d="M6 21c0-3.5 2.7-6 6-6s6 2.5 6 6"/><path d="M10.5 8h.01M13.5 8h.01"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    scale: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 9a5 5 0 0 1 8 0l-2.5 2.5"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
    shieldp: '<path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6z"/><path d="M12 9v6M9 12h6"/>',
    flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/>',
    hair: '<path d="M7 21c-2-5-2-12 5-16 7 4 7 11 5 16"/><path d="M12 5v16"/>'
  };
  var ico = function (n, cls) { return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (I[n] || '') + '</svg>'; };
  window.ivIco = ico;

  var CAT_ICON = {
    'heart-health': 'heart', 'bone-joint-health': 'bone', 'immune-antioxidant-support': 'shieldp', 'beauty-support': 'sparkle',
    'hair-care': 'hair', 'womens-health': 'user', 'mens-health': 'user', 'prenatal-health': 'baby', 'energy-support': 'sun',
    'sleep-support': 'moon', 'brain-health': 'brain', 'mood-stress-support': 'smile', 'eye-health': 'eye', 'digestive-health': 'leaf',
    'cholesterol-support': 'drop', 'weight-management': 'scale', 'general-wellness': 'leaf', 'urinary-tract-health': 'drop',
    'bundles': 'gift', 'special-discounts': 'tag'
  };
  window.ivCatIcon = function (s) { return CAT_ICON[s] || 'leaf'; };

  /* ---------- cart (localStorage) ---------- */
  var KEY = 'iv_cart_v1';
  var cart = {
    // stored data is untrusted: keep only known product ids with a sane integer quantity
    get: function () {
      var raw; try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) { raw = null; }
      if (!Array.isArray(raw)) return [];
      return raw.map(function (l) { return { id: parseInt(l && l.id, 10), q: Math.min(20, Math.max(1, parseInt(l && l.q, 10) || 1)) }; })
        .filter(function (l) { var p = byId(l.id); return p && p.stock; });
    },
    set: function (c) { localStorage.setItem(KEY, JSON.stringify(c)); renderCart(); },
    add: function (id, q) { var c = cart.get(), l = c.find(function (x) { return x.id === id; }); if (l) l.q = Math.min(20, l.q + (q || 1)); else c.push({ id: id, q: q || 1 }); cart.set(c); },
    qty: function (id, q) { var c = cart.get().map(function (x) { if (x.id === id) x.q = Math.min(20, Math.max(1, q)); return x; }); cart.set(c); },
    rm: function (id) { cart.set(cart.get().filter(function (x) { return x.id !== id; })); },
    lines: function () { return cart.get().map(function (l) { var p = byId(l.id); return p ? { p: p, q: l.q } : null; }).filter(Boolean); },
    total: function () { return cart.lines().reduce(function (s, l) { return s + l.p.price * l.q; }, 0); },
    count: function () { return cart.get().reduce(function (s, l) { return s + l.q; }, 0); },
    clear: function () { cart.set([]); }
  };
  window.ivCart = cart;
  function byId(id) { return P.find(function (p) { return p.id === id; }); }
  window.ivById = byId;
  window.ivBySlug = function (s) { return P.find(function (p) { return p.slug === s; }); };
  window.ivRs = rs; window.ivEsc = esc; window.ivWA = WA;

  /* ---------- product card ---------- */
  window.ivCard = function (p) {
    var off = p.was ? Math.round((1 - p.price / p.was) * 100) : 0;
    var facts = [p.strength, p.count && p.form ? p.count + ' ' + p.form : p.count ? p.count + ' count' : null].filter(Boolean)
      .map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('');
    if (p.expiry) facts += '<span class="exp">Exp ' + esc(p.expiry) + '</span>';
    return '<article class="card">' +
      '<a class="pic" href="product.html?p=' + encodeURIComponent(p.slug) + '">' +
      (p.img[0] ? '<img src="' + p.img[0] + '" alt="' + esc(p.brand + ' ' + p.name) + '" loading="lazy" width="300" height="300">' : '') +
      (!p.stock ? '<span class="tag tag-out">Out of stock</span>' : off ? '<span class="tag tag-off">' + off + '% off</span>' : '') +
      (p.bundle ? '<span class="tag tag-bundle">Bundle</span>' : '') + '</a>' +
      '<div class="body"><span class="brand">' + esc(p.brand) + '</span>' +
      '<h3><a href="product.html?p=' + encodeURIComponent(p.slug) + '">' + esc(p.name) + '</a></h3>' +
      (facts ? '<div class="facts">' + facts + '</div>' : '') +
      '<div class="price"><b>' + rs(p.price) + '</b>' + (p.was ? '<s>' + rs(p.was) + '</s>' : '') + '</div>' +
      '<button class="btn btn-primary add" data-add="' + p.id + '"' + (p.stock ? '' : ' disabled') + '>' + ico('cart', 'ico-sm') + (p.stock ? 'Add to cart' : 'Sold out') + '</button>' +
      '</div></article>';
  };

  /* ---------- layout ---------- */
  var page = document.body.getAttribute('data-page') || '';
  var NAV = [
    ['index.html', 'Home', 'home'], ['shop.html', 'All Products', 'shop'], ['shop.html?cat=special-discounts', 'Offers', 'offers'],
    ['shop.html?cat=bundles', 'Bundles', 'bundles'], ['index.html#cats', 'Shop by Need', ''], ['index.html#official', 'Official Distributor', ''],
    ['index.html#blog', 'Wellness Blog', ''], ['contact.html', 'Contact Us', 'contact']
  ];
  var msgs = [['shield', 'Official Nature&#39;s Bounty distributor in Pakistan'], ['truck', 'Free delivery all over Pakistan'], ['cash', 'Cash on Delivery'], ['swap', '15-day exchange on sealed items']];
  var strip = msgs.map(function (m) { return '<span>' + ico(m[0]) + m[1] + '</span>'; }).join('');
  var header =
    '<div class="strip" aria-label="Store information"><div class="marquee"><div class="mq-track">' + strip + '<span class="mq-dup" aria-hidden="true">' + strip + '</span></div></div><button class="mq-pause" type="button" aria-pressed="false">Pause</button></div>' +
    '<header class="hdr"><div class="wrap hdr-row">' +
    '<a class="logo" href="index.html" aria-label="Imported Vitamins home"><img src="assets/img/logo.png" alt="Imported Vitamins" width="178" height="110"></a>' +
    '<form class="search" action="shop.html" role="search"><label for="q" class="sr">Search products</label>' + ico('search') +
    '<input id="q" name="q" type="search" placeholder="Search the store" autocomplete="off">' +
    '<button type="submit">' + ico('search', 'ico-sm') + '<span>Search</span></button></form>' +
    '<div class="hdr-actions">' +
    '<a class="hact hide-m" href="https://wa.me/' + WA + '" target="_blank" rel="noopener">' + ico('wa') + 'WhatsApp</a>' +
    '<a class="hact hide-m" href="tel:+' + WA + '">' + ico('phone') + 'Call us</a>' +
    '<button class="hact" data-open-cart>' + ico('cart') + 'Cart<span class="badge" data-count hidden>0</span></button>' +
    '</div></div>' +
    '<nav class="nav" aria-label="Main"><div class="wrap"><ul>' +
    NAV.map(function (n) { return '<li><a href="' + n[0] + '"' + (n[2] && n[2] === page ? ' class="on" aria-current="page"' : '') + '>' + n[1] + '</a></li>'; }).join('') +
    '</ul></div></nav></header>';

  var footer =
    '<footer class="ftr"><div class="wrap"><div class="ftr-grid">' +
    '<div><span class="ftr-logo"><img src="assets/img/logo.png" alt="Imported Vitamins" width="65" height="40"></span>' +
    '<p>Imported Nature\'s Bounty vitamins and supplements, delivered across Pakistan with Cash on Delivery.</p></div>' +
    '<div><h4>Shop</h4><ul><li><a href="shop.html">All products</a></li><li><a href="shop.html?cat=bundles">Bundles</a></li><li><a href="shop.html?cat=special-discounts">Offers</a></li><li><a href="index.html#cats">Shop by need</a></li></ul></div>' +
    '<div><h4>Help</h4><ul><li><a href="#">Shipping policy</a></li><li><a href="#">Refund &amp; exchange</a></li><li><a href="#">Privacy policy</a></li><li><a href="#">Terms of service</a></li><li><a href="#">About us</a></li></ul></div>' +
    '<div><h4>Contact</h4><ul>' +
    '<li>' + ico('wa') + '<a href="https://wa.me/923022012526">0302-2012526</a></li>' +
    '<li>' + ico('phone') + '<a href="tel:+923332750875">0333-2750875</a></li>' +
    '<li>' + ico('mail') + '<a href="mailto:info@importedvitamins.com">info@importedvitamins.com</a></li>' +
    '<li>' + ico('pin') + '<span>46-E/3, Block 6, PECHS, Karachi</span></li></ul></div>' +
    '</div><p class="disclaimer">These products are dietary supplements, not medicines. They are not intended to diagnose, treat, cure or prevent any disease. Speak to your doctor before use if you are pregnant, breastfeeding, taking medicine or have a medical condition. Keep out of reach of children.<br>© ' + new Date().getFullYear() + ' Imported Vitamins</p></div></footer>';

  var bnav =
    '<nav class="bnav" aria-label="Quick">' +
    '<a href="index.html"' + (page === 'home' ? ' class="on"' : '') + '>' + ico('home') + 'Home</a>' +
    '<a href="shop.html"' + (page === 'shop' ? ' class="on"' : '') + '>' + ico('grid') + 'Shop</a>' +
    '<button data-focus-search>' + ico('search') + 'Search</button>' +
    '<button data-open-cart>' + ico('cart') + 'Cart<span class="badge" data-count hidden>0</span></button>' +
    '<a class="wa" href="https://wa.me/' + WA + '" target="_blank" rel="noopener">' + ico('wa') + 'WhatsApp</a></nav>';

  var drawer =
    '<div class="scrim" data-close-cart></div><aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" tabindex="-1" inert>' +
    '<div class="drawer-h"><h2 id="cart-title">Your cart</h2><button class="x" data-close-cart>' + ico('x', 'ico-sm') + 'Close</button></div>' +
    '<div class="drawer-b" data-cart-lines></div><div class="drawer-f" data-cart-foot></div></aside><div class="toast" role="status"></div>';

  var hs = $('#site-header'), fs = $('#site-footer');
  if (hs) hs.outerHTML = header;
  if (fs) fs.outerHTML = footer + bnav + drawer;

  function renderCart() {
    var n = cart.count();
    document.querySelectorAll('[data-count]').forEach(function (b) { b.textContent = n; b.hidden = !n; });
    var box = $('[data-cart-lines]'), foot = $('[data-cart-foot]');
    if (!box) return;
    var lines = cart.lines();
    if (!lines.length) {
      box.innerHTML = '<div class="empty">' + ico('cart') + '<p>Your cart is empty.</p><a class="btn btn-ghost" href="shop.html">Browse products</a></div>';
      foot.innerHTML = ''; return;
    }
    box.innerHTML = lines.map(function (l) {
      return '<div class="line"><img src="' + (l.p.img[0] || '') + '" alt=""><div><h4>' + esc(l.p.name) + '</h4>' +
        '<div class="q"><button data-dec="' + l.p.id + '" aria-label="Decrease">−</button><b>' + (l.q | 0) + '</b><button data-inc="' + l.p.id + '" aria-label="Increase">+</button>' +
        '<button class="rm" data-rm="' + l.p.id + '" aria-label="Remove ' + esc(l.p.name) + '">Remove</button></div></div><b>' + rs(l.p.price * l.q) + '</b></div>';
    }).join('');
    foot.innerHTML = '<div class="tot"><span>Subtotal</span><b>' + rs(cart.total()) + '</b></div>' +
      '<div class="tot"><span>Delivery</span><span class="free">Free</span></div>' +
      '<div class="tot big"><span>Total</span><span>' + rs(cart.total()) + '</span></div>' +
      '<a class="btn btn-primary btn-lg btn-block" href="checkout.html">' + ico('cash') + 'Checkout — Cash on Delivery</a>' +
      '<p class="note" style="margin:0;text-align:center">No account needed. Pay the rider when your parcel arrives.</p>';
  }
  window.ivRenderCart = renderCart;

  function toast(msg) {
    var t = $('.toast'); if (!t) return;
    t.innerHTML = ico('check', 'ico-sm') + esc(msg); t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  window.ivToast = toast;
  // drawer: inert when closed, background inert while open, focus moved in and restored on close
  var lastFocus = null;
  var bg = function () { return document.querySelectorAll('body > header, body > .strip, body > main, body > section, body > footer, body > .bnav'); };
  var openCart = function () {
    var d = $('.drawer'); if (!d || !d.inert) return;
    lastFocus = document.activeElement; d.inert = false; document.body.classList.add('cart-open');
    bg().forEach(function (el) { el.inert = true; }); setTimeout(function () { var x = d.querySelector('[data-close-cart]'); (x || d).focus(); }, 30);
  };
  var closeCart = function () {
    var d = $('.drawer'); if (!d || d.inert) return;
    d.inert = true; document.body.classList.remove('cart-open'); bg().forEach(function (el) { el.inert = false; });
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };
  window.ivOpenCart = openCart;

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-add],[data-open-cart],[data-close-cart],[data-inc],[data-dec],[data-rm],[data-focus-search]');
    if (!t) return;
    if (t.dataset.add) { cart.add(+t.dataset.add, 1); toast('Added to cart'); }
    else if (t.hasAttribute('data-open-cart')) openCart();
    else if (t.hasAttribute('data-close-cart')) closeCart();
    else if (t.dataset.inc) { var l = cart.get().find(function (x) { return x.id === +t.dataset.inc; }); cart.qty(+t.dataset.inc, l.q + 1); }
    else if (t.dataset.dec) { var d = cart.get().find(function (x) { return x.id === +t.dataset.dec; }); cart.qty(+t.dataset.dec, d.q - 1); }
    else if (t.dataset.rm) cart.rm(+t.dataset.rm);
    else if (t.hasAttribute('data-focus-search')) { window.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(function () { $('#q').focus(); }, 250); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeCart();
    if (e.key === 'Tab' && document.body.classList.contains('cart-open')) {
      var f = [].filter.call($('.drawer').querySelectorAll('a[href],button:not([disabled]),input'), function (el) { return el.offsetParent !== null; });
      if (!f.length) return; var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === $('.drawer'))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  var mqb = $('.mq-pause');
  if (mqb) mqb.onclick = function () { var st = $('.strip').classList.toggle('stopped'); mqb.setAttribute('aria-pressed', st ? 'true' : 'false'); mqb.textContent = st ? 'Play' : 'Pause'; };
  /* prototype only: ?demo=1 fills the cart so checkout can be previewed/screenshotted */
  if (/[?&]demo=1/.test(location.search) && !cart.count() && P.length) { cart.add(P[1].id, 1); cart.add(P[4].id, 2); }
  renderCart();
})();
