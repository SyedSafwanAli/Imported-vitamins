"""Old-site products-clean.json -> frontend/assets/js/products.js (prototype data)."""
import json, re, html, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = json.load(open(os.path.join(ROOT, 'data/old-site/products-clean.json'), encoding='utf8'))

def fmt_num(m):
    n = m.group(1).replace(',', '').lstrip('0') or '0'
    unit = {'mg': 'mg', 'mcg': 'mcg', 'iu': 'IU'}[m.group(2).lower()]
    v = int(n) if n.isdigit() else n
    return (f'{v:,}' if isinstance(v, int) else v) + ' ' + unit

SMALL = {'and', 'with', 'plus', 'of', 'for', 'per'}
KEEP_UP = {'B-12','B-6','B-2','D3','K2','E','C','CO','Q-10','CLA','HTP','IU','MG','MCG','NB','OBF','L','DHA','EPA','5-HTP'}

def tidy(name):
    n = html.unescape(name).replace('�', "'").replace('’', "'")
    n = re.sub(r"\s+", ' ', n).strip()
    n = re.sub(r"^(NATURE'?S BOUNTY|Nature'?s Bounty|NB)\s+", '', n, flags=re.I)
    n = re.sub(r"^B\s+(?=Osteo)", '', n)
    words = []
    for w in n.split(' '):
        u = w.upper()
        if re.fullmatch(r"[\d.,]+(MG|MCG|IU|G)", u):
            words.append(re.sub(r'(MG|MCG|IU|G)$', lambda m: {'MG':'mg','MCG':'mcg','IU':'IU','G':'g'}[m.group(1)], u))
        elif re.fullmatch(r"\(?\d+'S\)?", u): words.append(w.replace("'S", "'s").replace("'S", "'s"))
        elif u.strip('(),&-') in KEEP_UP: words.append(u)
        elif u.lower() in SMALL and words: words.append(u.lower())
        else: words.append(w.capitalize() if w.isupper() or w.islower() else w)
    n = ' '.join(words)
    n = re.sub(r"\bNb\b", 'NB', n)
    n = re.sub(r"\(buy (\d) get", r"(Buy \1 Get", n, flags=re.I)
    n = n.replace('Bi-flex', 'Bi-Flex').replace('E-oil', 'E-Oil').replace('CO Q-10', 'CoQ-10')
    return n

def facts(name):
    u = html.unescape(name).replace('�', "'").upper()
    count = form = None
    ms = list(re.finditer(r"\b(\d+)\s*(?:'S\s*)?(SOFTGELS|CAPSULES|TABLETS|CAPLETS|TABS|COATED TABS|COATED CAPLETS|COATED TABLETS|COATED|RAPID RELEASE SOFTGELS|QUICK DISSOLVE TABLETS)", u))
    m = ms[-1] if ms else None
    if m:
        count = int(m.group(1)); f = m.group(2)
        form = 'Softgels' if 'SOFTGEL' in f else 'Capsules' if 'CAPS' in f else 'Caplets' if 'CAPLET' in f else 'Tablets'
    else:
        m = re.search(r"(\d+)\s*'S", u)
        if m: count = int(m.group(1))
    s = re.search(r"([\d,\.]+\s*(?:MG|MCG|IU))", u)
    strength = re.sub(r"([\d,.]+)\s*(mcg|mg|iu)", fmt_num, s.group(1), flags=re.I) if s else None
    return count, form, strength

def expiry(p):
    for e in p['expiry']:
        m = re.search(r"\d{1,2}/\d{4}", e)
        if m: return m.group(0)
    t = html.unescape(re.sub('<[^>]+>', ' ', p['short_description'] + ' ' + p['description']))
    m = re.search(r"expiry[^0-9]{0,12}(\d{1,2}/\d{4})", t, re.I)
    return m.group(1) if m else None

TITLE_OVERRIDE = {
    292: 'Calcium 600 mg + Vitamin D3', 290: 'Calcium 600 mg + Vitamin D3', 4440: 'B-12 2,500 mcg Quick Dissolve',
    294: 'Calcium Magnesium Zinc', 305: 'Hair, Skin & Nails 3,000 mcg', 307: 'Hair, Skin & Nails 5,000 mcg',
    3488: 'Advanced Magnesium Citrate + D3', 3495: 'Cinnamon 1,500 mg', 3493: 'Metabolism Booster',
    3491: 'Hair Growth Advanced Hair Complex', 6521: 'Salmon Oil — Buy 2, Get Cod Liver Oil Free',
    4266: 'E-Oil 30,000 IU — Buy 1 Get 1 Free', 3510: 'K2 + D3 100 mcg', 4810: 'Fish Oil 1,200 mg',
    900: 'Fish Oil 1,200 mg + Vitamin D3', 3919: 'Vitamin C 1,000 mg + Rose Hips', 642: 'Super B Complex + Folic Acid & Vitamin C',
    663: 'B-12 1,000 mcg Methylcobalamin', 836: 'CLA Tonalin 1,000 mg', 2924: 'Anxiety & Stress Relief',
}

def short_title(pid, name):
    """Clean display title: units spaced, count/form removed (shown as chips instead)."""
    if pid in TITLE_OVERRIDE: return TITLE_OVERRIDE[pid]
    t = name.replace(' & NB ', ' + ').replace('–', '-')
    t = re.sub(r"\(\s*\d+'s\s*\)", '', t)
    t = re.sub(r"\b\d+'s\b", '', t)
    t = re.sub(r"\(?\b\d+\s*(Rapid Release |Quick Dissolve |Coated |Odourless )?(Softgels|Capsules|Caplets|Tablets|Tabs)\)?", '', t, flags=re.I)
    t = re.sub(r"\(twin Pack\)", '(Twin Pack)', t, flags=re.I)
    t = re.sub(r"([\d,.]+)\s*(mcg|mg|iu)\b", fmt_num, t, flags=re.I)
    t = re.sub(r"\bplus\b", '+', t)
    t = re.sub(r"\bL-(\w)", lambda m: 'L-' + m.group(1).upper(), t)
    t = re.sub(r"\s*-\s*$|\s*,\s*$", '', t)
    t = re.sub(r"\s{2,}", ' ', t).strip(' -,')
    t = re.sub(r"^D3-", 'Vitamin D3 ', t)
    t = t.replace('Quick Dissolve Melatonin', 'Melatonin Quick Dissolve').replace('Vitamin C 1,000 mg-', 'Vitamin C 1,000 mg')
    return t

CAT_SLUG = lambda c: re.sub(r'[^a-z0-9]+', '-', html.unescape(c).lower().replace("'", '')).strip('-')
out, seen = [], set()
# expiry options (variations) scraped by scrape-product-details.py: [{id,label,price,was,stock}]
_det = os.path.join(ROOT, 'data/old-site/product-details.json')
VARS = {int(k): v['variations'] for k, v in json.load(open(_det, encoding='utf8')).items() if v.get('variations')} if os.path.exists(_det) else {}
for p in P:
    c, f, s = facts(p['name'])
    brand = 'Osteo Bi-Flex' if 'OSTEO' in p['name'].upper() else "Nature's Bounty"
    out.append(dict(
        id=p['id'], slug=p['slug'], name=tidy(p['name']), title=short_title(p['id'], tidy(p['name'])), brand=brand,
        price=p['price'], was=p['regular_price'] if p['regular_price'] > p['price'] else None,
        stock=p['in_stock'], cats=[CAT_SLUG(x) for x in p['categories']],
        bundle='Bundles' in p['categories'] or ' & ' in p['name'],
        count=c, form=f, strength=s, expiry=expiry(p),
        img=['assets/products/' + i for i in p.get('local_images', [])],
        variable=p['type'] == 'variable', **({'vars': [{'id': v['id'], 'label': 'Long expiry' if 'long expiry' in v['label'].lower() else v['label'], 'price': v['price'], 'was': v['was'] if v['was'] > v['price'] else None, 'stock': v['stock']} for v in VARS[p['id']]]} if p['id'] in VARS else {})))
cats = {}
for p in P:
    for x in p['categories']: cats[CAT_SLUG(x)] = html.unescape(x).replace('&amp;', '&')
js = 'window.IV_PRODUCTS=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\nwindow.IV_CATS=' + json.dumps(cats, ensure_ascii=False) + ';\n'
open(os.path.join(ROOT, 'frontend/assets/js/products.js'), 'w', encoding='utf8').write(js)
print(len(out), 'products;', sum(1 for o in out if o['expiry']), 'with expiry;', len(js)//1024, 'KB')
for o in out[:12]: print(o['name'], '|', o['strength'], o['count'], o['form'], o['expiry'])
