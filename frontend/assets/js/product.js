/* Product detail page. Data: IV_PRODUCTS (+ p.vars expiry options) and IV_DETAILS (label data from the live site). */
(function () {
  var ico = ivIco, esc = ivEsc, rs = ivRs, C = IV_CATS;
  var slug = new URLSearchParams(location.search).get('p');
  var p = ivBySlug(slug) || IV_PRODUCTS.find(function (x) { return x.slug.indexOf('melatonin-1mg') === 0; }) || IV_PRODUCTS[0];
  var DET = window.IV_DETAILS || {}, D = DET[p.id] || {}, F = D.facts || {};
  // a bundle shows the label of every product inside it
  var parts = D.parts && D.parts.length ? D.parts.map(function (id) { var x = ivById(id); return { name: x ? x.brand + ' ' + (x.title || x.name) + (x.count && x.form ? ', ' + x.count + ' ' + x.form.toLowerCase() : '') : '', F: (DET[id] || {}).facts || {} }; }) : [{ name: '', F: F }];
  var multi = !!(D.parts && D.parts.length);
  var cat = p.cats.filter(function (c) { return c !== 'special-discounts' && c !== 'bundles'; })[0] || p.cats[0];
  var name = p.title || p.name, full = p.brand + ' ' + name;
  var vars = (p.vars || []).slice();
  var sel = vars.length ? (vars.find(function (v) { return v.stock && v.price === p.price; }) || vars.find(function (v) { return v.stock; }) || vars[0]) : null;

  /* ---------- helpers ---------- */
  var MONTHS = { January: 'Jan', February: 'Feb', March: 'Mar', April: 'Apr', May: 'May', June: 'Jun', July: 'Jul', August: 'Aug', September: 'Sep', October: 'Oct', November: 'Nov', December: 'Dec' };
  function varName(v) {
    if (/long expiry/i.test(v.label)) return { t: 'Long expiry', s: 'Furthest expiry date' };
    var m = v.label.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
    return m ? { t: 'Expiry ' + (MONTHS[m[2]] || m[2]) + ' ' + m[3], s: 'Use before ' + m[1] + ' ' + m[2] + ' ' + m[3] } : { t: v.label, s: '' };
  }
  function off(price, was) { return was && was > price ? Math.round((1 - price / was) * 100) : 0; }
  function cur() { return sel ? { price: sel.price, was: sel.was, stock: sel.stock && p.stock } : { price: p.price, was: p.was, stock: p.stock }; }
  function expiryText() {
    if (sel) return /long expiry/i.test(sel.label) ? 'Long expiry (date printed on the bottle)' : varName(sel).s.replace('Use before ', '');
    return p.expiry ? p.expiry : 'Printed on the bottle';
  }
  function clean(s) { return String(s || '').replace(/\s*\*+\s*$/, '').replace(/\s*\*\s*/g, ' ').trim(); }
  var qty = function () { return Math.max(1, Math.min(20, parseInt(document.getElementById('qty').value, 10) || 1)); };

  /* ---------- pieces ---------- */
  var form = [p.strength, p.count && p.form ? p.count + ' ' + p.form : null, F.size ? F.size + ' per serving' : null].filter(Boolean);
  var bullets = (D.short || []).map(clean).filter(function (s) { return s && s.length < 120 && !/^expiry[^a-z]/i.test(s); }).slice(0, 4);

  function priceHTML() {
    var c = cur(), o = off(c.price, c.was);
    return '<b class="pd-now">' + rs(c.price) + '</b>' + (o ? '<s>' + rs(c.was) + '</s><span class="pd-save">Save ' + rs(c.was - c.price) + ' · ' + o + '% off</span>' : '');
  }
  function stockHTML() {
    var c = cur();
    return '<span class="pd-dot' + (c.stock ? '' : ' out') + '"></span>' + (c.stock ? 'In stock' : 'Out of stock') + '<span class="pd-sep"></span>' + ico('truck', 'ico-sm') + 'Free delivery, 2–4 working days';
  }
  function varsHTML() {
    if (!vars.length) return p.expiry ? '<div class="pd-exp-one">' + ico('seal', 'ico-sm') + 'Expiry <b>' + esc(p.expiry) + '</b></div>' : '';
    var best = Math.min.apply(null, vars.filter(function (v) { return v.stock; }).map(function (v) { return v.price; }));
    return '<fieldset class="pd-vars"><legend>Choose expiry <small>Shorter expiry, bigger discount</small></legend>' + vars.map(function (v) {
      var n = varName(v), o = off(v.price, v.was);
      return '<label class="pd-var' + (v === sel ? ' on' : '') + (v.stock ? '' : ' na') + '"><input type="radio" name="var" value="' + v.id + '"' + (v === sel ? ' checked' : '') + (v.stock ? '' : ' disabled') + '>' +
        '<span class="pv-t">' + esc(n.t) + (v.price === best && vars.length > 1 ? '<em>Best deal</em>' : '') + '</span>' +
        '<span class="pv-s">' + esc(n.s) + '</span>' +
        (o ? '<span class="pv-off">' + o + '% OFF</span>' : '<span class="pv-off none"></span>') +
        '<span class="pv-p"><b>' + rs(v.price) + '</b>' + (o ? '<s>' + rs(v.was) + '</s>' : '') + '</span></label>';
    }).join('') + '</fieldset>';
  }

  function factsRow(r) {
    var a = r[0], b = r[1] || '', c = r[2] || '';
    if (r.length === 2 && /^[\d,.]*%?\*+$|^\d+%$/.test(b) && !/\d\s*(mg|mcg|g|iu)\b/i.test(b)) { c = b; b = ''; }
    var sub = /^(saturated|polyunsaturated|monounsaturated|trans|includes|total sugars|added)/i.test(a) || /^(EPA|DHA|provides)/.test(a);
    var m = a.length > 50 && a.match(/^(.*?(?:Blend|Complex|Formula)[®™]?)\s+(.+)$/);
    var label = m ? '<b>' + esc(m[1]) + '</b><small>' + esc(m[2]) + '</small>' : esc(a);
    return '<tr class="' + (sub ? 'sub' : '') + (m ? ' blend' : '') + '"><th scope="row">' + label + '</th><td>' + esc(b) + '</td><td>' + esc(c) + '</td></tr>';
  }
  function factsPanel(F, title) {
    var head = title ? '<p class="sf-for">' + esc(title) + '</p>' : '';
    if (!F.rows || !F.rows.length) return '<div class="sf-wrap">' + head + '<div class="sf sf-empty"><h3>Supplement Facts</h3><p>The full Supplement Facts panel is printed on the bottle. Ask us on WhatsApp for a photo of the label before you order.</p></div></div>';
    return '<div class="sf-wrap">' + head + '<div class="sf" role="region" aria-label="Supplement Facts' + (title ? ': ' + esc(title) : '') + '"><h3>Supplement Facts</h3>' +
      (F.size ? '<p class="sf-l">Serving Size <b>' + esc(F.size) + '</b></p>' : '') +
      (F.per ? '<p class="sf-l">Servings Per Container <b>' + esc(F.per) + '</b></p>' : '') +
      '<table><thead><tr><th></th><th>Amount Per Serving</th><th>% Daily Value</th></tr></thead><tbody>' + F.rows.map(factsRow).join('') + '</tbody></table>' +
      (F.notes && F.notes.length ? '<div class="sf-notes">' + F.notes.map(function (n) { return '<p>' + esc(n) + '</p>'; }).join('') + '</div>' : '') +
      '</div></div>';
  }

  var specRows = [
    ['Brand', esc(p.brand)],
    ['Strength', esc(p.strength || 'As printed on the label')],
    ['Quantity', p.count ? p.count + (p.form ? ' ' + esc(p.form.toLowerCase()) : '') : 'As printed on the label'],
    multi ? ['In this bundle', parts.map(function (x) { return esc(x.name); }).join('<br>')] : null,
    F.form ? ['Form', esc(F.form)] : null,
    F.size ? ['Serving size', esc(F.size)] : null,
    F.per ? ['Servings per container', esc(F.per)] : null,
    ['Expiry', '<b id="spec-exp">' + esc(expiryText()) + '</b>'],
    ['Made in', 'USA'],
    ['Sold by', 'Imported Vitamins, Nature’s Bounty sole distributor in Pakistan'],
    ['Category', '<a href="shop.html?cat=' + cat + '">' + esc(C[cat] || '') + '</a>']
  ].filter(Boolean);

  var desc = (D.desc && D.desc.length ? D.desc : [full + ' is a dietary supplement' + (p.count && p.form ? ' in a bottle of ' + p.count + ' ' + p.form.toLowerCase() : '') + '.']).map(clean);
  var hasWarn = parts.some(function (x) { return x.F.warn || x.F.allergen; });
  function each(fn) { return parts.map(function (x) { var h = fn(x.F); return h ? (multi ? '<div class="pd-part"><p class="pd-part-n">' + esc(x.name) + '</p>' + h + '</div>' : h) : ''; }).join(''); }
  var seenWarn = {};

  var R = D.reviews || [], avg = R.length ? R.reduce(function (a, r) { return a + r.rating; }, 0) / R.length : 0;
  function stars(n) { var h = ''; for (var i = 1; i <= 5; i++) h += '<i class="' + (n >= i - 0.25 ? 'f' : n >= i - 0.75 ? 'h' : '') + '">★</i>'; return '<span class="pd-stars" aria-label="' + n.toFixed(1) + ' out of 5">' + h + '</span>'; }
  function fdate(d) { var x = new Date(d + 'T00:00:00'); return isNaN(x) ? d : x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  var nav = [['overview', 'Overview'], ['facts', 'Supplement Facts'], ['use', 'How to use'], ['ingredients', 'Ingredients'], hasWarn ? ['warnings', 'Warnings'] : null, ['reviews', 'Reviews (' + R.length + ')']].filter(Boolean);

  /* ---------- render ---------- */
  document.title = full + ' Price in Pakistan | Imported Vitamins';
  var md = document.querySelector('meta[name=description]');
  if (md) md.content = full + ' price in Pakistan: ' + rs(cur().price) + '. Supplement Facts, directions, ingredients and expiry. Cash on Delivery, free delivery.';

  var o0 = off(cur().price, cur().was);
  var waMsg = function () { return encodeURIComponent('Assalam o Alaikum, I want to order: ' + full + (sel ? ' (' + sel.label + ')' : '') + ', ' + rs(cur().price)); };

  document.getElementById('pdp-root').innerHTML =
    '<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> / <a href="shop.html?cat=' + cat + '">' + esc(C[cat] || 'Shop') + '</a> / <span>' + esc(name) + '</span></nav></div>' +
    '<section class="wrap pd-top">' +
      '<div class="pd-gallery"><div class="pd-main">' + (o0 ? '<span class="pd-tag" id="pd-tag">Sale ' + o0 + '%</span>' : '') +
        '<img id="main-img" src="' + (p.img[0] || '') + '" alt="' + esc(full) + '" width="600" height="600" fetchpriority="high"></div>' +
        (p.img.length > 1 ? '<div class="pd-thumbs">' + p.img.map(function (s, i) { return '<button class="' + (i ? '' : 'on') + '" data-img="' + s + '" aria-label="Photo ' + (i + 1) + '"><img src="' + s + '" alt=""></button>'; }).join('') + '</div>' : '') +
        '<ul class="pd-badges" aria-label="Product credentials">' +
          '<li><img src="assets/img/live/badge-made-in-usa.webp" alt="" width="64" height="64" loading="lazy"><span><b>Made in USA</b><small>By Nature’s Bounty</small></span></li>' +
          '<li><img src="assets/img/live/badge-halal.webp" alt="" width="64" height="64" loading="lazy"><span><b>Certified Halal</b><small>Halal product</small></span></li>' +
          '<li><img src="assets/img/live/sole-distributor-badge.webp" alt="" width="64" height="64" loading="lazy"><span><b>Sole distributor</b><small>Nature’s Bounty in Pakistan</small></span></li>' +
        '</ul>' +
      '</div>' +
      '<div class="pd-info">' +
        '<a class="pd-brand" href="shop.html">' + esc(p.brand) + '</a>' +
        '<h1>' + esc(name) + '</h1>' +
        (R.length ? '<a class="pd-rating" href="#reviews">' + stars(avg) + '<b>' + avg.toFixed(1) + '</b><span>(' + R.length + ' customer review' + (R.length > 1 ? 's' : '') + ')</span></a>' : '') +
        (form.length ? '<ul class="pd-form">' + form.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="pd-price" id="pd-price">' + priceHTML() + '</div>' +
        '<p class="pd-stock" id="pd-stock">' + stockHTML() + '</p>' +
        (bullets.length ? '<ul class="pd-points">' + bullets.map(function (b) { return '<li>' + ico('check', 'ico-sm') + esc(b) + '</li>'; }).join('') + '</ul>' : '') +
        varsHTML() +
        '<div class="pd-buy"><div class="pd-qty"><button type="button" data-q="-1" aria-label="Decrease quantity">−</button><input id="qty" value="1" inputmode="numeric" aria-label="Quantity"><button type="button" data-q="1" aria-label="Increase quantity">+</button></div>' +
          '<button class="pd-btn pd-btn-main" id="add">' + ico('cart') + 'Add to cart</button></div>' +
        '<div class="pd-buy2"><button class="pd-btn pd-btn-line" id="buynow">' + ico('cash') + 'Buy now · Cash on Delivery</button>' +
          '<a class="pd-btn pd-btn-wa" id="wa" href="https://wa.me/' + ivWA + '?text=' + waMsg() + '" target="_blank" rel="noopener">' + ico('wa') + 'Order on WhatsApp</a></div>' +
        '<ul class="pd-trust">' +
          '<li><img src="assets/img/icons3d/trust-cod.webp" alt="" width="40" height="40"><span><b>Cash on Delivery</b><small>Pay when it arrives</small></span></li>' +
          '<li><img src="assets/img/icons3d/trust-delivery.webp" alt="" width="40" height="40"><span><b>Free delivery</b><small>2–4 working days</small></span></li>' +
          '<li><img src="assets/img/icons3d/trust-official.webp" alt="" width="40" height="40"><span><b>100% original</b><small>Direct from the sole distributor</small></span></li>' +
        '</ul>' +
      '</div>' +
    '</section>' +

    '<nav class="pd-nav" aria-label="Product information"><div class="wrap"><ul>' + nav.map(function (n, i) { return '<li><a href="#' + n[0] + '"' + (i ? '' : ' class="on"') + '>' + n[1] + '</a></li>'; }).join('') + '</ul></div></nav>' +

    '<div class="wrap pd-body">' +
      '<section class="pd-sec pd-overview" id="overview"><div>' +
        '<h2>Overview</h2>' + desc.map(function (d) { return '<p>' + esc(d) + '</p>'; }).join('') +
        '<p class="pd-disc">This product is a dietary supplement, not a medicine. It is not intended to diagnose, treat, cure or prevent any disease.</p>' +
      '</div><div><h3 class="pd-h3">Product details</h3><table class="pd-spec">' + specRows.map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</table></div></section>' +

      '<section class="pd-sec pd-facts' + (multi ? ' multi' : '') + '" id="facts"><div class="pd-facts-copy"><h2>Supplement Facts</h2><p>' + (multi ? 'This bundle has ' + parts.length + ' different products. Here is the label of each one. ' : 'From the product label. ') + 'Please also check the label on your bottle, as formulas can change between batches.</p>' +
        (multi ? '' : '<ul class="pd-mini">' + (F.size ? '<li><small>Serving size</small><b>' + esc(F.size) + '</b></li>' : '') + (F.per ? '<li><small>Servings per container</small><b>' + esc(F.per) + '</b></li>' : '') + (p.count ? '<li><small>In the bottle</small><b>' + p.count + ' ' + esc((p.form || '').toLowerCase()) + '</b></li>' : '') + '</ul>') +
      '</div><div class="sf-grid">' + parts.map(function (x) { return factsPanel(x.F, multi ? x.name : ''); }).join('') + '</div></section>' +

      '<section class="pd-sec pd-grid2">' +
        '<div class="pd-card" id="use"><h2>How to use</h2>' + each(function (F) { return '<p class="pd-dir">' + esc(F.dir || 'Follow the directions printed on the label.') + '</p>'; }) +
          '<ul class="pd-list"><li>Do not exceed the recommended dose.</li>' + (parts[0].F.store ? '<li>' + esc(parts[0].F.store) + '</li>' : '<li>Store in a cool, dry place.</li>') + '<li>Keep out of reach of children.</li></ul></div>' +
        '<div class="pd-card" id="ingredients"><h2>Ingredients</h2>' + each(function (F) { return '' +
          (F.ing ? '<p><b>Other ingredients:</b> ' + esc(F.ing) + '</p>' : '<p>Active ingredients are listed in the Supplement Facts. Other ingredients are printed on the label.</p>') +
          (F.allergen ? '<p class="pd-allergen">' + ico('info', 'ico-sm') + esc(F.allergen) + '</p>' : '') +
          (F.free && F.free.length ? '<h3 class="pd-h3">Free from</h3><ul class="pd-chips">' + F.free.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''); }) +
        '</div>' +
      '</section>' +

      (hasWarn ? '<section class="pd-sec pd-warn" id="warnings"><div class="pd-warn-ic">' + ico('info') + '</div><div><h2>Warnings</h2>' + each(function (F) { var w = [F.allergen && multi ? F.allergen : '', F.warn || ''].filter(Boolean).join(' '); if (!w || seenWarn[w]) return ''; seenWarn[w] = 1; return '<p>' + esc(w) + '</p>'; }) + '</div></section>' : '') +

      '<section class="pd-check-strip"><h2>Check your parcel</h2><ul>' +
        '<li>' + ico('seal') + '<span>Foil seal under the cap is intact</span></li>' +
        '<li>' + ico('check') + '<span>Expiry matches the option you chose</span></li>' +
        '<li>' + ico('doc') + '<span>Batch / lot number is on the label</span></li>' +
        '<li>' + ico('wa') + '<span>Something wrong? WhatsApp us a photo before opening</span></li></ul></section>' +

      '<section class="pd-sec pd-rv" id="reviews">' +
        '<aside class="rv-side"><h2>Customer reviews</h2>' +
          '<div class="rv-score"><b>' + (R.length ? avg.toFixed(1) : '0.0') + '</b><div>' + stars(avg) + '<span>' + (R.length ? 'Based on ' + R.length + ' review' + (R.length > 1 ? 's' : '') : 'No reviews yet') + '</span></div></div>' +
          '<ul class="rv-bars">' + [5, 4, 3, 2, 1].map(function (n) { var c = R.filter(function (r) { return r.rating === n; }).length; return '<li><span>' + n + ' ★</span><i><em style="width:' + (R.length ? Math.round(c / R.length * 100) : 0) + '%"></em></i><span>' + c + '</span></li>'; }).join('') + '</ul>' +
          '<div class="rv-cta"><h3>Used this product?</h3><p>Share your experience to help other customers.</p><button class="pd-btn pd-btn-main" type="button" id="rv-open">' + ico('doc') + 'Write a review</button></div>' +
        '</aside>' +
        '<div class="rv-main">' +
          '<form class="rv-form" id="rv-form" hidden novalidate>' +
            '<div class="rv-form-h"><h3>Write a review</h3><button type="button" class="rv-x" id="rv-close" aria-label="Close">' + ico('x') + '</button></div>' +
            '<p class="rv-for">' + esc(full) + '</p>' +
            '<fieldset class="rv-stars"><legend>Your rating <b>*</b></legend><div class="rv-pick">' + [5, 4, 3, 2, 1].map(function (n) { return '<input type="radio" name="rating" id="rv-s' + n + '" value="' + n + '"><label for="rv-s' + n + '" title="' + n + ' star' + (n > 1 ? 's' : '') + '">★</label>'; }).join('') + '</div><span class="rv-hint" id="rv-hint">Tap a star</span></fieldset>' +
            '<div class="rv-row"><label class="rv-fld"><span>Your name <b>*</b></span><input name="name" maxlength="60" autocomplete="name" required></label>' +
            '<label class="rv-fld"><span>Phone (not shown publicly)</span><input name="phone" inputmode="tel" maxlength="15" autocomplete="tel" placeholder="03XX XXXXXXX"></label></div>' +
            '<label class="rv-fld"><span>Your review <b>*</b></span><textarea name="text" rows="4" maxlength="1000" required placeholder="How was the product, packaging and delivery?"></textarea></label>' +
            '<p class="rv-note">' + ico('info', 'ico-sm') + 'We read every review before it goes live and we publish good and bad reviews alike. Please do not write about treating or curing an illness.</p>' +
            '<p class="rv-err" id="rv-err" role="alert"></p>' +
            '<button class="pd-btn pd-btn-main" type="submit">Submit review</button>' +
          '</form>' +
          '<div class="rv-done" id="rv-done" hidden>' + ico('check') + '<div><b>Thank you! Your review was received.</b><p>It will appear here after we check it.</p></div></div>' +
          (R.length ? '<div class="rv-tools"><span>' + R.length + ' review' + (R.length > 1 ? 's' : '') + '</span><label>Sort <select id="rv-sort"><option value="new">Newest</option><option value="high">Highest rating</option><option value="low">Lowest rating</option></select></label></div><ul class="pd-reviews" id="rv-list"></ul>'
            : '<div class="rv-empty">' + ico('doc') + '<b>No reviews yet</b><p>Be the first to review this product.</p></div>') +
        '</div>' +
      '</section>' +
    '</div>' +

    '<div class="pd-sticky"><div class="p"><b id="st-price">' + rs(cur().price) + '</b><small id="st-sub">' + esc(sel ? varName(sel).t : 'Cash on Delivery') + '</small></div><button class="pd-btn pd-btn-main" id="add2">' + ico('cart', 'ico-sm') + 'Add to cart</button></div>';

  /* ---------- structured data (no ratings: there are no reviews yet) ---------- */
  var ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Product', name: full, image: p.img.map(function (s) { return new URL(s, location.href).href; }),
    brand: { '@type': 'Brand', name: p.brand }, description: desc.join(' ').slice(0, 300), sku: String(p.id),
    aggregateRating: R.length ? { '@type': 'AggregateRating', ratingValue: avg.toFixed(1), reviewCount: R.length } : undefined,
    offers: { '@type': 'Offer', priceCurrency: 'PKR', price: cur().price, availability: 'https://schema.org/' + (cur().stock ? 'InStock' : 'OutOfStock'), url: location.href }
  });
  document.head.appendChild(ld);

  /* ---------- state updates ---------- */
  function refresh() {
    var c = cur(), o = off(c.price, c.was);
    document.getElementById('pd-price').innerHTML = priceHTML();
    document.getElementById('pd-stock').innerHTML = stockHTML();
    document.getElementById('st-price').textContent = rs(c.price);
    document.getElementById('st-sub').textContent = sel ? varName(sel).t : 'Cash on Delivery';
    var se = document.getElementById('spec-exp'); if (se) se.textContent = expiryText();
    var tag = document.getElementById('pd-tag'); if (tag) { tag.textContent = 'Sale ' + o + '%'; tag.hidden = !o; }
    ['add', 'add2', 'buynow'].forEach(function (id) { var b = document.getElementById(id); b.disabled = !c.stock; });
    document.getElementById('wa').href = 'https://wa.me/' + ivWA + '?text=' + waMsg();
    document.querySelectorAll('.pd-var').forEach(function (l) { l.classList.toggle('on', l.querySelector('input').checked); });
  }
  refresh();

  document.addEventListener('change', function (e) {
    if (e.target.name === 'var') { sel = vars.find(function (v) { return v.id === +e.target.value; }) || sel; refresh(); }
  });
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-q],[data-img],#add,#add2,#buynow'); if (!t) return;
    if (t.dataset.q) { document.getElementById('qty').value = Math.max(1, Math.min(20, qty() + +t.dataset.q)); }
    else if (t.dataset.img) { document.getElementById('main-img').src = t.dataset.img; document.querySelectorAll('.pd-thumbs button').forEach(function (b) { b.classList.toggle('on', b === t); }); }
    else if (t.id === 'add' || t.id === 'add2') { ivCart.add(p.id, t.id === 'add' ? qty() : 1, sel && sel.id); ivToast('Added to cart'); ivOpenCart(); }
    else if (t.id === 'buynow') { ivCart.add(p.id, qty(), sel && sel.id); location.href = 'checkout.html'; }
  });

  /* sticky offsets follow the real header height */
  function hdrH() { var h = document.querySelector('.hdr'); if (h) document.documentElement.style.setProperty('--hdr', h.getBoundingClientRect().height + 'px'); }
  hdrH(); window.addEventListener('resize', hdrH);

  /* mobile buy bar: only once the main Add to cart button has scrolled away */
  var bar = document.querySelector('.pd-sticky');
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { bar.classList.toggle('show', !es[0].isIntersecting && es[0].boundingClientRect.top < 0); }).observe(document.getElementById('add'));
  else bar.classList.add('show');

  /* reviews: list, sort, write form (prototype keeps submissions in localStorage; the WordPress theme posts them as pending WooCommerce reviews) */
  function drawReviews(mode) {
    var list = document.getElementById('rv-list'); if (!list) return;
    var L = R.slice().sort(function (a, b) { return mode === 'high' ? b.rating - a.rating || (a.date < b.date ? 1 : -1) : mode === 'low' ? a.rating - b.rating || (a.date < b.date ? 1 : -1) : (a.date < b.date ? 1 : -1); });
    list.innerHTML = L.map(function (r) { return '<li><div class="pr-h"><span class="pr-av">' + esc((r.name || '?').trim().charAt(0).toUpperCase()) + '</span><span><b>' + esc(r.name) + '</b><small>' + fdate(r.date) + '</small></span>' + stars(r.rating) + '</div><p>' + esc(r.text).replace(/\n+/g, '<br>') + '</p></li>'; }).join('');
  }
  drawReviews('new');
  var rvSort = document.getElementById('rv-sort'); if (rvSort) rvSort.addEventListener('change', function () { drawReviews(rvSort.value); });
  var rvForm = document.getElementById('rv-form'), rvDone = document.getElementById('rv-done');
  var HINT = ['Tap a star', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
  document.getElementById('rv-open').addEventListener('click', function () { rvForm.hidden = false; rvDone.hidden = true; rvForm.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(function () { rvForm.querySelector('#rv-s5').focus(); }, 350); });
  document.getElementById('rv-close').addEventListener('click', function () { rvForm.hidden = true; });
  rvForm.addEventListener('input', function () { document.getElementById('rv-err').textContent = ''; });
  rvForm.addEventListener('change', function (e) { if (e.target.name === 'rating') document.getElementById('rv-hint').textContent = HINT[+e.target.value]; });
  rvForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = rvForm, rating = +((f.querySelector('[name=rating]:checked') || {}).value || 0), nm = f.name.value.trim(), tx = f.text.value.trim(), ph = f.phone.value.replace(/[^\d+]/g, '');
    var err = !rating ? 'Please choose a star rating.' : nm.length < 2 ? 'Please write your name.' : tx.length < 10 ? 'Please write a few words (at least 10 characters).' : ph && !/^(\+92|0)3\d{9}$/.test(ph) ? 'Please check the phone number (03XX XXXXXXX).' : '';
    document.getElementById('rv-err').textContent = err;
    if (err) return;
    try { var q = JSON.parse(localStorage.getItem('iv_reviews_pending') || '[]'); q.push({ product: p.id, rating: rating, name: nm, phone: ph, text: tx, date: new Date().toISOString().slice(0, 10) }); localStorage.setItem('iv_reviews_pending', JSON.stringify(q.slice(-50))); } catch (x) {}
    f.reset(); document.getElementById('rv-hint').textContent = HINT[0]; f.hidden = true; rvDone.hidden = false;
  });

  /* sub-nav: highlight the section in view */
  var links = [].slice.call(document.querySelectorAll('.pd-nav a'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    nav.forEach(function (n) { var s = document.getElementById(n[0]); if (s) io.observe(s); });
  }

  var rel = IV_PRODUCTS.filter(function (x) { return x.id !== p.id && x.stock && x.cats.indexOf(cat) >= 0; });
  IV_PRODUCTS.forEach(function (x) { if (rel.length < 4 && x.id !== p.id && x.stock && !x.bundle && rel.indexOf(x) < 0 && x.cats.indexOf('special-discounts') >= 0) rel.push(x); });
  document.getElementById('related').innerHTML = rel.slice(0, 4).map(ivCard).join('');
})();
