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
  // a line is {id, q, v?}: v = variation id (expiry option) for products that have p.vars
  function varOf(p, v) { return p && p.vars ? p.vars.find(function (x) { return x.id === v; }) : null; }
  function defVar(p) { // card "Add to cart" on a product with expiry options: the option whose price the card shows
    if (!p || !p.vars) return null;
    var s = p.vars.filter(function (x) { return x.stock; });
    return (s.find(function (x) { return x.price === p.price; }) || s[0] || {}).id || null;
  }
  function keyOf(l) { return l.v ? l.id + ':' + l.v : String(l.id); }
  var cart = {
    // stored data is untrusted: keep only known product ids / variations with a sane integer quantity
    get: function () {
      var raw; try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) { raw = null; }
      if (!Array.isArray(raw)) return [];
      return raw.map(function (l) {
        var o = { id: parseInt(l && l.id, 10), q: Math.min(20, Math.max(1, parseInt(l && l.q, 10) || 1)) }, v = parseInt(l && l.v, 10);
        if (v) o.v = v; return o;
      }).filter(function (l) {
        var p = byId(l.id); if (!p || !p.stock) return false;
        if (p.vars) { if (!l.v) l.v = defVar(p); var x = varOf(p, l.v); return !!(x && x.stock); }
        delete l.v; return true;
      });
    },
    set: function (c) { localStorage.setItem(KEY, JSON.stringify(c)); renderCart(); },
    add: function (id, q, v) {
      var p = byId(id); if (p && p.vars && !varOf(p, v)) v = defVar(p);
      var n = { id: id, q: q || 1 }; if (v && p && p.vars) n.v = v;
      var c = cart.get(), k = keyOf(n), l = c.find(function (x) { return keyOf(x) === k; });
      if (l) l.q = Math.min(20, l.q + n.q); else c.push(n); cart.set(c);
    },
    qty: function (k, q) { var c = cart.get().map(function (x) { if (keyOf(x) === String(k)) x.q = Math.min(20, Math.max(1, q)); return x; }); cart.set(c); },
    rm: function (k) { cart.set(cart.get().filter(function (x) { return keyOf(x) !== String(k); })); },
    lines: function () {
      return cart.get().map(function (l) {
        var p = byId(l.id), x = varOf(p, l.v);
        if (x) p = Object.assign({}, p, { price: x.price, was: x.was, vlabel: x.label, vid: x.id });
        return p ? { p: p, q: l.q, key: keyOf(l) } : null;
      }).filter(Boolean);
    },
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
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MIDX = { January: 0, February: 1, March: 2, April: 3, May: 4, June: 5, July: 6, August: 7, September: 8, October: 9, November: 10, December: 11 };
  function shortExp(p, v) { // "Exp Dec 2026" for the option the card shows, from the expiry option label or p.expiry (MM/YYYY)
    var m = v && /([A-Za-z]+)\s+(\d{4})/.exec(v.label);
    if (m && MIDX[m[1]] != null) return 'Exp ' + MON[MIDX[m[1]]] + ' ' + m[2];
    if (v) return '';
    m = /^(\d{1,2})\/(\d{4})$/.exec(p.expiry || '');
    return m ? 'Exp ' + MON[+m[1] - 1] + ' ' + m[2] : '';
  }
  function srcset(src) { return /-0\.webp$/.test(src) ? ' srcset="' + src.replace(/\.webp$/, '-300.webp') + ' 300w, ' + src + ' 600w" sizes="(max-width:700px) 46vw, 280px"' : ''; }
  window.ivCard = function (p) {
    // One card template for every state: sale %, "From Rs X" (several expiry options), offer chip, bundle, out of stock.
    var vars = (p.vars || []).filter(function (v) { return v.stock; });
    var shown = vars.length ? vars.reduce(function (a, v) { return v.price < a.price ? v : a; }) : null;
    var price = shown ? shown.price : p.price, was = shown ? shown.was : p.was;
    var off = was && was > price ? Math.round((1 - price / was) * 100) : 0;
    var url = 'product.html?p=' + encodeURIComponent(p.slug), name = p.title || p.name;
    var facts = [p.strength, p.count && p.form ? p.count + ' ' + p.form : p.count ? p.count + ' count' : null].filter(Boolean).join(' · ');
    var exp = shortExp(p, shown), chip = [off ? off + '% off' : '', exp].filter(Boolean).join(' · ');
    var tag = !p.stock ? '<span class="pcard-tag out">Out of stock</span>' : off ? '<span class="pcard-tag sale">-' + off + '%</span>' : '';
    return '<article class="card pcard' + (p.stock ? '' : ' is-out') + '">' +
      '<div class="pcard-media">' +
        '<a href="' + url + '" class="pcard-img" tabindex="-1">' +
          (p.img[0] ? '<img src="' + p.img[0] + '"' + srcset(p.img[0]) + ' alt="' + esc(p.brand + ' ' + name) + '" loading="lazy" decoding="async" width="300" height="300">' : '') + '</a>' +
        tag + (p.bundle ? '<span class="pcard-tag bundle">Bundle</span>' : '') +
        '<button class="pcard-add" data-add="' + p.id + '"' + (p.stock ? '' : ' disabled') + '>' + ico('cart', 'ico-sm') + '<span>' + (p.stock ? 'Add to cart' : 'Out of stock') + '</span></button>' +
      '</div>' +
      '<div class="pcard-info">' +
        '<h3><a href="' + url + '">' + esc(name) + '</a></h3>' +
        (facts ? '<p class="pcard-meta">' + esc(facts) + '</p>' : '') +
        (p.stock && chip ? '<p class="pcard-chip">' + esc(chip) + '</p>' : '') +
        '<p class="pcard-price">' + (vars.length > 1 ? '<span class="pcard-from">From</span>' : '') + (off ? '<s>' + rs(was) + '</s>' : '') + '<b' + (off ? ' class="sale"' : '') + '>' + rs(price) + '</b></p>' +
      '</div></article>';
  };
  // lists: in-stock first, out-of-stock last (stable)
  window.ivStockFirst = function (list) { return list.map(function (p, i) { return [p, i]; }).sort(function (a, b) { return (b[0].stock - a[0].stock) || (a[1] - b[1]); }).map(function (x) { return x[0]; }); };


  /* ---------- layout ---------- */
  var page = document.body.getAttribute('data-page') || '';
  var NAV = [
    ['index.html', 'Home', 'home'], ['shop.html', 'All Products', 'shop'], ['shop.html?cat=special-discounts', 'Offers', 'offers'],
    ['shop.html?cat=bundles', 'Bundles', 'bundles'], ['index.html#cats', 'Shop by Need', ''], ['index.html#official', 'Official Distributor', ''],
    ['https://importedvitamins.com/blogs/', 'Wellness Blog', ''], ['contact.html', 'Contact Us', 'contact']
  ];
  var msgs = ['Official Nature\'s Bounty distributor in Pakistan', 'Free delivery all over Pakistan · Cash on Delivery'];
  var HEADER_CATS = [
    ['heart-health', 'Heart Health', 'heart'], ['bone-joint-health', 'Bone & Joint', 'bones'], ['immune-antioxidant-support', 'Immune Support', 'immune'], ['beauty-support', 'Beauty Support', 'beauty'], ['hair-care', 'Hair Care', 'hair'], ['womens-health', "Women's Health", 'women'], ['mens-health', "Men's Health", 'men'], ['prenatal-health', 'Prenatal Health', 'prenatal'], ['energy-support', 'Energy Support', 'energy'], ['sleep-support', 'Sleep Support', 'sleep'], ['brain-health', 'Brain Health', 'brain'], ['eye-health', 'Eye Health', 'eye']
  ];
  var catLink = function (c, cls) { return '<a class="' + (cls || '') + '" href="shop.html?cat=' + encodeURIComponent(c[0]) + '"><img src="assets/img/cat-icons/' + c[0] + '.webp" alt="" width="48" height="48"><span>' + esc(c[1]) + '</span></a>'; };
  var popularProducts = P.filter(function (p) { return p.stock; }).slice(0, 4);
  var megaProducts = popularProducts.map(function (p) { return '<a class="mega-product" href="product.html?p=' + encodeURIComponent(p.slug) + '"><img src="' + esc(p.img[0] || '') + '" alt="' + esc(p.brand + ' ' + (p.title || p.name)) + '" width="48" height="48" loading="lazy"><span><b>' + esc(p.title || p.name) + '</b><em>' + rs(p.price) + '</em></span></a>'; }).join('');
  var navLinks = '<li><a href="index.html"' + (page === 'home' ? ' class="on" aria-current="page"' : '') + '>Home</a></li><li><a href="shop.html"' + (page === 'shop' ? ' class="on" aria-current="page"' : '') + '>All Products</a></li><li class="nav-has-panel"><button class="nav-link" data-mega-toggle aria-expanded="false" aria-controls="need-mega">Shop by Need <svg class="nav-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></li><li><a href="shop.html?cat=special-discounts"' + (page === 'offers' ? ' class="on" aria-current="page"' : '') + '>Offers <small class="offer-pill">Up to 70%</small></a></li><li><a href="shop.html?cat=bundles"' + (page === 'bundles' ? ' class="on" aria-current="page"' : '') + '>Bundles</a></li><li class="nav-has-panel"><button class="nav-link" data-brand-toggle aria-expanded="false" aria-controls="brand-menu">Brands <svg class="nav-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="brand-menu" id="brand-menu"><a href="shop.html?q=Nature%27s%20Bounty">Nature\'s Bounty</a><a href="shop.html?q=Osteo%20Bi-Flex">Osteo Bi-Flex</a></div></li>';
  var header =
    '<div class="strip iv-utility" aria-label="Store information"><div class="wrap"><span class="notice-message" aria-live="polite">' + msgs[0] + '</span><div class="utility-links"><a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">' + ico('wa', 'ico-sm') + 'WhatsApp 0302-2012526</a><a href="https://wa.me/' + WA + '?text=' + encodeURIComponent('I want to track my order') + '" target="_blank" rel="noopener">' + ico('truck', 'ico-sm') + 'Track order</a><a href="contact.html">' + ico('info', 'ico-sm') + 'Help</a></div></div></div>' +
    '<header class="hdr"><div class="wrap hdr-row">' +
    '<button class="mobile-menu-toggle" data-open-menu aria-controls="mobile-menu">' + ico('grid', 'ico-sm') + '<span>Menu</span></button><a class="logo" href="index.html" aria-label="Imported Vitamins home"><img src="assets/img/logo.png" alt="Imported Vitamins" width="178" height="110"></a>' +
    '<form class="search iv-search" action="shop.html" role="search"><label for="q" class="sr">Search products</label>' + ico('search') + '<input id="q" name="q" type="search" placeholder="Search 110+ Nature\'s Bounty products" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="search-suggestions"><button type="submit" aria-label="Search">' + ico('search', 'ico-sm') + '</button><div class="search-suggestions" id="search-suggestions" role="listbox" hidden></div></form>' +
    '<div class="hdr-actions">' +
    '<a class="hact hide-m" href="https://wa.me/' + WA + '" target="_blank" rel="noopener"><span class="hact-ic">' + ico('wa') + '</span><span class="hact-tx"><span>WhatsApp</span><small>0302-2012526</small></span></a>' +
    '<a class="hact hide-m" href="tel:+923022012526"><span class="hact-ic">' + ico('phone') + '</span><span class="hact-tx"><span>Call us</span><small>0302-2012526</small></span></a>' +
    '<button class="hact cart-action" data-open-cart><span class="hact-ic">' + ico('cart') + '<span class="badge" data-count hidden>0</span></span><span class="hact-tx"><span>Cart</span><small data-cart-subtotal>Rs 0</small></span></button>' +
    '</div></div>' +
    '<nav class="nav" aria-label="Main"><div class="wrap nav-inner"><ul>' + navLinks + '</ul><p class="nav-trust"><img src="assets/img/icons3d/trust-official.webp" alt="" width="28" height="28">Nature\'s Bounty Sole Distributor in Pakistan</p></div><div class="mega-panel" id="need-mega" aria-label="Shop by Need"><div class="wrap mega-grid"><section class="mega-main"><p class="mega-kicker">Shop by need</p><div class="mega-cats">' + HEADER_CATS.map(function (c) { return catLink(c, 'mega-cat'); }).join('') + '</div><div class="mega-foot"><a href="shop.html">All products ' + ico('arrow', 'ico-sm') + '</a><a href="shop.html?cat=bundles">Bundles</a><a href="shop.html?cat=special-discounts">Offers · up to 70%</a></div></section><a class="mega-feature" href="shop.html?cat=hair-care"><img src="assets/img/live/life-hair-skin-nails.webp" alt="Nature&#39;s Bounty Hair, Skin and Nails" loading="lazy" width="1264" height="1920"><span><small>Featured</small><b>Hair, Skin &amp; Nails</b><em>Shop now ' + ico('arrow', 'ico-sm') + '</em></span></a></div></div></nav></header>' +
    '<div class="menu-scrim" data-close-menu></div><aside class="mobile-menu" id="mobile-menu" role="dialog" aria-modal="true" aria-labelledby="mobile-menu-title" tabindex="-1" inert><div class="mobile-menu-head"><b id="mobile-menu-title">Browse Imported Vitamins</b><button data-close-menu aria-label="Close menu">' + ico('x', 'ico-sm') + '<span>Close</span></button></div><div class="mobile-menu-body"><p class="mobile-menu-label">Shop by need</p><div class="mobile-cats">' + HEADER_CATS.map(function (c) { return catLink(c, 'mobile-cat'); }).join('') + '</div><nav class="mobile-links" aria-label="Mobile main"><a href="index.html">Home</a><a href="shop.html">All Products</a><a href="shop.html?cat=special-discounts">Offers <small>Up to 70%</small></a><a href="shop.html?cat=bundles">Bundles</a><a href="shop.html?q=Nature%27s%20Bounty">Nature\'s Bounty</a><a href="shop.html?q=Osteo%20Bi-Flex">Osteo Bi-Flex</a><a href="https://importedvitamins.com/blogs/">Wellness Blog</a><a href="contact.html">Contact</a></nav><div class="mobile-contact"><a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">' + ico('wa', 'ico-sm') + 'Order on WhatsApp</a><a href="tel:+923022012526">' + ico('phone', 'ico-sm') + 'Call 0302-2012526</a><a href="https://wa.me/' + WA + '?text=' + encodeURIComponent('I want to track my order') + '" target="_blank" rel="noopener">' + ico('truck', 'ico-sm') + 'Track order</a></div><p class="mobile-official"><img src="assets/img/icons3d/trust-official.webp" alt="" width="36" height="36">Official Nature\'s Bounty distributor</p></div></aside>';

  var footer =
    '<footer class="ftr3">' +
    '<div class="wrap f3-main">' +
      '<div class="f3-brand"><img src="assets/img/logo-white.png" alt="Imported Vitamins" width="160" height="99" loading="lazy">' +
        '<p>Nature&#39;s Bounty sole distributor in Pakistan. Original, sealed supplements with Cash on Delivery in every city.</p>' +
        '<div class="f3-social"><a href="https://www.facebook.com/importedvitaminss" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v6h4v-6h3l1-4h-4V8z"/></svg></a>' +
        '<a href="https://www.instagram.com/imported.vitamins/" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" class="st"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" class="dot"/></svg></a>' +
        '<a href="https://wa.me/' + WA + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + ico('wa') + '</a></div></div>' +
      '<nav class="f3-col" aria-label="Shop"><h4>Shop</h4><a href="shop.html">All products</a><a href="shop.html?cat=special-discounts">Offers</a><a href="shop.html?cat=bundles">Bundles</a><a href="index.html#cats">Shop by category</a></nav>' +
      '<nav class="f3-col" aria-label="Help"><h4>Help</h4><a href="https://wa.me/' + WA + '?text=' + encodeURIComponent('I want to track my order') + '" target="_blank" rel="noopener">Track your order</a><a href="https://importedvitamins.com/shipping-policy/">Shipping policy</a><a href="https://importedvitamins.com/refund-and-exchange-policy/">Refund policy</a><a href="https://importedvitamins.com/privacy-policy-2/">Privacy policy</a><a href="https://importedvitamins.com/terms-of-services/">Terms of service</a></nav>' +
      '<div class="f3-col"><h4>Contact</h4>' +
        '<a href="https://wa.me/923022012526" target="_blank" rel="noopener">' + ico('wa') + '0302-2012526</a>' +
        '<a href="tel:+923022012526">' + ico('phone') + '0302-2012526</a>' +
        '<a href="mailto:info@importedvitamins.com">' + ico('mail') + 'info@importedvitamins.com</a>' +
        '<p>' + ico('pin') + '46-E/3, Block 6, PECHS, Karachi</p></div>' +
    '</div>' +
    '<div class="f3-bottom"><div class="wrap"><p class="f3-disc">These products are dietary supplements, not medicines. They are not intended to diagnose, treat, cure or prevent any disease. Speak to your doctor before use if you are pregnant, breastfeeding, taking medicine or have a medical condition.</p>' +
      '<div class="f3-copy"><span>&copy; ' + new Date().getFullYear() + ' Imported Vitamins</span><span>Cash on Delivery &middot; Free delivery all over Pakistan</span></div></div></div>' +
    '</footer>';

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

  /* ---------- header interactions ---------- */
  var menuFocus = null;
  var menuBg = function () { return document.querySelectorAll('body > .strip, body > header, body > main, body > section, body > footer, body > .bnav'); };
  function openMenu() {
    var menu = $('.mobile-menu'); if (!menu || !menu.inert) return;
    menuFocus = document.activeElement; menu.inert = false; menuBg().forEach(function (el) { el.inert = true; }); document.body.classList.add('menu-open');
    setTimeout(function () { var close = menu.querySelector('[data-close-menu]'); (close || menu).focus(); }, 30);
  }
  function closeMenu() {
    var menu = $('.mobile-menu'); if (!menu || menu.inert) return;
    menu.inert = true; menuBg().forEach(function (el) { el.inert = false; }); document.body.classList.remove('menu-open');
    if (menuFocus && menuFocus.focus) menuFocus.focus();
  }
  function focusables(el) { return [].filter.call(el.querySelectorAll('a[href],button:not([disabled]),input:not([disabled])'), function (x) { return x.offsetParent !== null; }); }
  var megaButton = $('[data-mega-toggle]'), brandButton = $('[data-brand-toggle]');
  function setPanel(button, open) {
    if (!button) return;
    button.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle(button.hasAttribute('data-mega-toggle') ? 'mega-open' : 'brands-open', open);
  }
  if (megaButton) megaButton.addEventListener('click', function () { setPanel(megaButton, megaButton.getAttribute('aria-expanded') !== 'true'); setPanel(brandButton, false); });
  if (brandButton) brandButton.addEventListener('click', function () { setPanel(brandButton, brandButton.getAttribute('aria-expanded') !== 'true'); setPanel(megaButton, false); });
  var headerEl = $('.hdr'), navEl = $('.nav');
  function syncHeader() { if (headerEl) headerEl.classList.toggle('scrolled', window.scrollY > 80); }
  syncHeader(); window.addEventListener('scroll', syncHeader, { passive: true });
  if (navEl) {
    navEl.addEventListener('mouseover', function (e) {
      if (e.target.closest('[data-mega-toggle]')) { setPanel(megaButton, true); setPanel(brandButton, false); }
      if (e.target.closest('[data-brand-toggle]')) { setPanel(brandButton, true); setPanel(megaButton, false); }
    });
    navEl.addEventListener('mouseleave', function () { setPanel(megaButton, false); setPanel(brandButton, false); });
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-open-menu]')) { openMenu(); return; }
    if (e.target.closest('[data-close-menu]')) { closeMenu(); return; }
    if (!e.target.closest('.nav-has-panel, .mega-panel')) { setPanel(megaButton, false); setPanel(brandButton, false); }
  });

  var searchForm = $('.iv-search'), searchInput = $('#q'), searchBox = $('#search-suggestions'), searchTimer = null, searchIndex = -1;
  function searchFacts(p) { return [p.strength, p.count ? p.count + (p.form ? ' ' + p.form : ' count') : null].filter(Boolean).join(' · '); }
  function renderSuggestions() {
    if (!searchInput || !searchBox) return;
    var query = searchInput.value.trim(), term = query.toLowerCase(); searchIndex = -1;
    if (!term) {
      searchBox.innerHTML = '<div class="search-popular"><b>Popular searches</b><div>' + ['Biotin', 'Fish Oil', 'Vitamin D3', 'Magnesium', 'Melatonin', 'Zinc'].map(function (q) { return '<button type="button" data-search-chip="' + q + '">' + q + '</button>'; }).join('') + '</div></div>';
      searchBox.hidden = false; searchInput.setAttribute('aria-expanded', 'true'); return;
    }
    if (term.length < 2 || !P.length) { searchBox.hidden = true; searchInput.setAttribute('aria-expanded', 'false'); return; }
    // rank: title starts with term > a word in the title starts with term > anywhere; in-stock first
    var rank = function (p) { var t = (p.title || p.name).toLowerCase(); return (t.indexOf(term) === 0 ? 0 : (' ' + t).indexOf(' ' + term) !== -1 ? 1 : 2) + (p.stock ? 0 : 3); };
    var products = P.filter(function (p) { return (p.name + ' ' + (p.title || '') + ' ' + (p.brand || '')).toLowerCase().indexOf(term) !== -1; })
      .sort(function (a, b) { return rank(a) - rank(b); }).slice(0, 6);
    var cats = Object.keys(CATS).filter(function (key) { return CATS[key].toLowerCase().indexOf(term) !== -1; }).slice(0, 3);
    var result = products.map(function (p, i) { return '<a id="search-option-' + i + '" class="search-result" role="option" aria-selected="false" data-search-option href="product.html?p=' + encodeURIComponent(p.slug) + '"><img src="' + esc(p.img[0] || '') + '" alt="" width="44" height="44"><span><b>' + esc(p.title || p.name) + '</b><small>' + esc(searchFacts(p)) + '</small></span><em>' + rs(p.price) + '</em></a>'; }).join('');
    if (cats.length) result += '<div class="search-category-label">Categories</div>' + cats.map(function (key) { return '<a class="search-category" role="option" data-search-option href="shop.html?cat=' + encodeURIComponent(key) + '">' + ico('grid', 'ico-sm') + esc(CATS[key]) + '</a>'; }).join('');
    searchBox.innerHTML = result + '<a class="search-all" role="option" data-search-option href="shop.html?q=' + encodeURIComponent(query) + '">See all results for “' + esc(query) + '” ' + ico('arrow', 'ico-sm') + '</a>';
    searchBox.hidden = false; searchInput.setAttribute('aria-expanded', 'true');
  }
  function closeSuggestions() { if (searchBox) searchBox.hidden = true; if (searchInput) searchInput.setAttribute('aria-expanded', 'false'); searchIndex = -1; }
  if (searchInput) {
    searchInput.addEventListener('focus', renderSuggestions);
    searchInput.addEventListener('input', function () { clearTimeout(searchTimer); searchTimer = setTimeout(renderSuggestions, 120); });
    searchInput.addEventListener('keydown', function (e) {
      var options = searchBox && !searchBox.hidden ? searchBox.querySelectorAll('[data-search-option]') : [];
      if (e.key === 'Escape') { closeSuggestions(); searchInput.blur(); return; }
      if (!options.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); searchIndex = e.key === 'ArrowDown' ? (searchIndex + 1) % options.length : (searchIndex - 1 + options.length) % options.length; [].forEach.call(options, function (o, i) { o.classList.toggle('is-active', i === searchIndex); o.setAttribute('aria-selected', String(i === searchIndex)); }); searchInput.setAttribute('aria-activedescendant', options[searchIndex].id || ''); }
      else if (e.key === 'Enter' && searchIndex > -1) { e.preventDefault(); options[searchIndex].click(); }
    });
  }
  document.addEventListener('click', function (e) { var chip = e.target.closest('[data-search-chip]'); if (chip && searchInput) { searchInput.value = chip.dataset.searchChip; searchInput.focus(); renderSuggestions(); } else if (!e.target.closest('.iv-search')) { setTimeout(closeSuggestions, 100); } });

  function renderCart() {
    var n = cart.count();
    document.querySelectorAll('[data-count]').forEach(function (b) { b.textContent = n; b.hidden = !n; });
    document.querySelectorAll('[data-cart-subtotal]').forEach(function (b) { b.textContent = rs(cart.total()); });
    var box = $('[data-cart-lines]'), foot = $('[data-cart-foot]');
    if (!box) return;
    var lines = cart.lines();
    if (!lines.length) {
      box.innerHTML = '<div class="empty">' + ico('cart') + '<p>Your cart is empty.</p><a class="btn btn-ghost" href="shop.html">Browse products</a></div>';
      foot.innerHTML = ''; return;
    }
    box.innerHTML = lines.map(function (l) {
      var meta = [l.p.strength, l.p.count && l.p.form ? l.p.count + ' ' + l.p.form : '', l.p.vlabel].filter(Boolean).join(' · ');
      return '<div class="cline"><img src="' + (l.p.img[0] || '') + '" alt="' + esc(l.p.brand + ' ' + (l.p.title || l.p.name)) + '" width="64" height="64">' +
        '<div class="cl-info"><h4>' + esc(l.p.title || l.p.name) + '</h4>' + (meta ? '<small>' + esc(meta) + '</small>' : '') +
        '<div class="cl-row"><div class="cl-qty"><button data-dec="' + l.key + '" aria-label="Decrease">−</button><b>' + (l.q | 0) + '</b><button data-inc="' + l.key + '" aria-label="Increase">+</button></div>' +
        '<button class="cl-rm" data-rm="' + l.key + '" aria-label="Remove ' + esc(l.p.title || l.p.name) + '"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>Remove</button></div></div>' +
        '<b class="cl-price">' + rs(l.p.price * l.q) + '</b></div>';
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
    else if (t.dataset.inc || t.dataset.dec) {
      var k = t.dataset.inc || t.dataset.dec, l = cart.lines().find(function (x) { return x.key === k; });
      if (l) cart.qty(k, l.q + (t.dataset.inc ? 1 : -1));
    }
    else if (t.dataset.rm) cart.rm(t.dataset.rm);
    else if (t.hasAttribute('data-focus-search')) { window.scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(function () { $('#q').focus(); }, 250); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeCart(); closeMenu(); setPanel(megaButton, false); setPanel(brandButton, false); }
    if (e.key === 'Tab' && document.body.classList.contains('cart-open')) {
      var f = [].filter.call($('.drawer').querySelectorAll('a[href],button:not([disabled]),input'), function (el) { return el.offsetParent !== null; });
      if (!f.length) return; var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === $('.drawer'))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    if (e.key === 'Tab' && document.body.classList.contains('menu-open')) {
      var mf = focusables($('.mobile-menu')); if (!mf.length) return; var mfirst = mf[0], mlast = mf[mf.length - 1];
      if (e.shiftKey && (document.activeElement === mfirst || document.activeElement === $('.mobile-menu'))) { e.preventDefault(); mlast.focus(); }
      else if (!e.shiftKey && document.activeElement === mlast) { e.preventDefault(); mfirst.focus(); }
    }
  });
  var notice = $('.notice-message');
  if (notice) {
    var noticeIndex = 0;
    setInterval(function () {
      notice.classList.add('is-fading');
      setTimeout(function () { noticeIndex = (noticeIndex + 1) % msgs.length; notice.textContent = msgs[noticeIndex]; notice.classList.remove('is-fading'); }, 180);
    }, 4000);
  }
  /* prototype only: ?demo=1 fills the cart so checkout can be previewed/screenshotted */
  if (/[?&]demo=1/.test(location.search) && !cart.count() && P.length) { cart.add(P[1].id, 1); cart.add(P[4].id, 2); }

  (function () {
    var f = document.querySelector('.f2-sub'); if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var inp = f.querySelector('input'), msg = f.querySelector('.f2-msg'), v = inp.value.replace(/[\s-]/g, '');
      if (!/^(\+?92|0)?3\d{9}$/.test(v)) { msg.textContent = 'Please enter a valid mobile number.'; f.classList.add('bad'); inp.focus(); return; }
      localStorage.setItem('iv_offer_phone', v); f.classList.remove('bad'); msg.textContent = 'Thank you! You\u2019re on the list.'; inp.value = '';
    });
  })();
  /* ---------- offer popup (Seed-style). Shows once per 7 days, after 30 s or when the visitor scrolls past half the page; never on product, cart (drawer open), checkout or thank-you pages.
     ?popup=1 forces it (for previews). Prototype: the number is only kept in localStorage; WordPress will send it to the CRM/WhatsApp list. */
  (function () {
    var KEYP = 'iv_offer_popup_seen';
    var force = /[?&]popup=1/.test(location.search);
    if (!force && (/checkout|thanks|product/.test(page) || (Date.now() - (+localStorage.getItem(KEYP) || 0)) < 7 * 864e5)) return;
    var wrap = document.createElement('div');
    wrap.className = 'offer-pop';
    wrap.innerHTML =
      '<div class="op-scrim" data-op-close></div>' +
      '<div class="op-box" role="dialog" aria-modal="true" aria-labelledby="op-title" tabindex="-1">' +
        '<button class="op-close" data-op-close aria-label="Close offer">' + ico('x') + '</button>' +
        '<div class="op-art"><img src="assets/img/live/life-fish-oil.webp" alt="" width="572" height="1024"><p class="op-big"><span class="op-dot"></span>UP TO<br>70% OFF</p><p class="op-small">Nature&#39;s Bounty · Official distributor</p></div>' +
        '<div class="op-body">' +
          '<h2 id="op-title">Special Discounts</h2>' +
          '<p class="op-sub">Short-expiry Nature&#39;s Bounty stock at up to 70% off, while pieces last. Get new offers first on WhatsApp.</p>' +
          '<form class="op-form" novalidate><label class="sr" for="op-phone">WhatsApp number</label>' +
            '<input id="op-phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="WhatsApp number, e.g. 0300 1234567">' +
            '<p class="op-err" hidden>Please enter a valid Pakistani mobile number.</p>' +
            '<button class="op-cta" type="submit">Get offers on WhatsApp</button></form>' +
          '<a class="op-link" href="shop.html?cat=special-discounts">or shop the offers now →</a>' +
          '<p class="op-fine">By sharing your number you agree to receive offers from Imported Vitamins on WhatsApp. No spam; reply STOP anytime. Discounts apply to selected products only, while stock lasts.</p>' +
        '</div></div>';
    var shown = false, last = null;
    function open() {
      if (shown) return; shown = true; localStorage.setItem(KEYP, Date.now());
      last = document.activeElement; document.body.appendChild(wrap);
      requestAnimationFrame(function () { wrap.classList.add('on'); });
      document.querySelectorAll('body > *:not(.offer-pop)').forEach(function (el) { el.inert = true; });
      setTimeout(function () { var i = document.getElementById('op-phone'); if (i) i.focus(); }, 120);
    }
    function close() {
      wrap.classList.remove('on');
      document.querySelectorAll('body > *:not(.offer-pop)').forEach(function (el) { el.inert = false; });
      setTimeout(function () { wrap.remove(); if (last && last.focus) last.focus(); }, 220);
    }
    wrap.addEventListener('click', function (e) { if (e.target.closest('[data-op-close]')) close(); });
    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { var f = wrap.querySelectorAll('button,input,a[href]'), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
    wrap.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault(); var inp = document.getElementById('op-phone'), v = inp.value.replace(/[\s-]/g, ''), ok = /^(\+?92|0)?3\d{9}$/.test(v);
      wrap.querySelector('.op-err').hidden = ok; if (!ok) { inp.focus(); return; }
      localStorage.setItem('iv_offer_phone', v);
      wrap.querySelector('.op-body').innerHTML = '<h2 id="op-title">You&#39;re on the list</h2><p class="op-sub">We&#39;ll send new Nature&#39;s Bounty offers to your WhatsApp. Meanwhile, the current discounts are live.</p><a class="op-cta" href="shop.html?cat=special-discounts">Shop offers now</a>';
    });
    if (force) { setTimeout(open, 300); return; }
    function maybe() { if (document.body.classList.contains('cart-open') || document.querySelector('.drawer:not([inert])')) return; open(); }
    setTimeout(maybe, 30000);
    window.addEventListener('scroll', function onS() {
      var h = document.documentElement.scrollHeight - innerHeight;
      if (h > 0 && scrollY / h > 0.5) { window.removeEventListener('scroll', onS); maybe(); }
    }, { passive: true });
  })();
  renderCart();
})();
