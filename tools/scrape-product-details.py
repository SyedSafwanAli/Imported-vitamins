"""Pull full product details from the live site for the new product page.

For every product (data/old-site/products-clean.json):
  - variations (Expiry options) with their own price / regular price / stock, via the Woo Store API
  - the "Supplement Facts" custom tab from the product page HTML: directions, facts table rows,
    serving size, other ingredients, free-from line, warnings, origin line, form feature
  - short description + description (already in the API data), as clean paragraphs
Output: data/old-site/product-details.json  (raw pages cached in data/old-site/pages/)
"""
import html as H
import json
import re
import time
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OLD = ROOT / 'data' / 'old-site'
PAGES = OLD / 'pages'
PAGES.mkdir(exist_ok=True)
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131 Safari/537.36'}


def get(url, tries=3):
    for k in range(tries):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read().decode('utf8', 'replace')
        except Exception as e:
            if k == tries - 1:
                print('  fail', url, e)
                return ''
            time.sleep(2 + k * 3)


class Block(HTMLParser):
    """Collect table rows (as cell text lists) and paragraphs/headings text from a fragment."""
    def __init__(self):
        super().__init__(); self.rows, self.paras, self.h3 = [], [], []
        self._row = None; self._cell = None; self._p = None; self._h3 = None; self.depth_table = 0

    def handle_starttag(self, t, a):
        if t == 'table': self.depth_table += 1
        if t == 'tr': self._row = []
        if t in ('td', 'th'): self._cell = []
        if t == 'p' and self._cell is None: self._p = []
        if t == 'h3': self._h3 = []
        if t == 'br':
            for buf in (self._cell, self._p):
                if buf is not None: buf.append(' ')

    def handle_endtag(self, t):
        if t in ('td', 'th') and self._cell is not None and self._row is not None:
            self._row.append(clean(''.join(self._cell))); self._cell = None
        if t == 'tr' and self._row is not None:
            if any(self._row): self.rows.append(self._row)
            self._row = None
        if t == 'p' and self._p is not None:
            txt = clean(''.join(self._p))
            if txt: self.paras.append(txt)
            self._p = None
        if t == 'h3' and self._h3 is not None:
            txt = clean(''.join(self._h3))
            if txt: self.h3.append(txt)
            self._h3 = None
        if t == 'table': self.depth_table -= 1

    def handle_data(self, d):
        for buf in (self._cell, self._p, self._h3):
            if buf is not None: buf.append(d)


def clean(s):
    return re.sub(r'\s+', ' ', H.unescape(s)).strip()


def paras(html_text):
    out = [clean(re.sub('<[^>]+>', ' ', x)) for x in re.split(r'</p>|<br\s*/?>', html_text or '')]
    return [x for x in out if x]


def supplement_tab(page):
    i = page.find('yikes-custom-woo-tab-title-supplement-facts')
    if i < 0:
        return None
    j = page.find('<div class="et_pb_tab ', i)
    frag = page[i:j if j > 0 else i + 40000]
    b = Block(); b.feed(frag)
    info = {'directions': None, 'serving': None, 'rows': [], 'notes': [], 'other_ingredients': None,
            'free_from': None, 'warning': None, 'origin': None, 'feature': None}
    # paragraphs outside tables
    for p in b.paras:
        u = p.upper()
        if u.startswith('DIRECTIONS'): info['directions'] = p.split(':', 1)[-1].strip()
        elif u.startswith('OTHER INGREDIENTS'): info['other_ingredients'] = p.split(':', 1)[-1].strip()
        elif u.startswith('WARNING'): info['warning'] = p.split(':', 1)[-1].strip()
        elif 'NON-GMO' in u or u.startswith('NO ') or 'GLUTEN' in u: info['free_from'] = p
        elif 'MADE IN' in u: info['origin'] = p.strip('★ ').strip()
        elif u.startswith('SERVING SIZE'): info['serving'] = p
        elif 'SUPPLEMENT FACTS' in u: pass
    # table cells
    for r in b.rows:
        joined = ' '.join(r)
        ju = joined.upper()
        if 'SUPPLEMENT FACTS' in ju:
            m = re.search(r'(Serving Size[^|]*?)(?:Servings|$)', joined, re.I)
            if m and not info['serving']: info['serving'] = clean(m.group(1))
            m = re.search(r'(Servings? Per Container[^|]*)', joined, re.I)
            if m: info['servings_per'] = clean(m.group(1))
            continue
        if ju.startswith('OTHER INGREDIENTS') and not info['other_ingredients']:
            info['other_ingredients'] = joined.split(':', 1)[-1].strip(); continue
        if 'AMOUNT PER SERVING' in ju: continue
        if joined.startswith('*') or 'DAILY VALUE' in ju and len(r) == 1:
            info['notes'].append(joined); continue
        cells = [c for c in r if c]
        # long rows are blends ("X Blend" + its herbs) when the amount / %DV cells are short
        if len(cells) >= 2 and (len(joined) < 160 or (len(cells) == 3 and len(cells[1]) < 30 and len(cells[2]) < 12 and len(cells[0]) < 500)):
            info['rows'].append(cells[:3])
    # fallback: labels kept in a free-text cell next to the quality icons
    txt = clean(re.sub(r'<[^>]+>', ' ', frag))
    if not info['other_ingredients']:
        m = re.search(r'Other Ingredients:\s*(.*?)(?=$)', txt)
        if m: info['other_ingredients'] = m.group(1)[:1500]
    # the left column h3 items: keep only the physical-form one, not quality claims
    forms = [h for h in b.h3 if re.search(r'tablet|capsule|caplet|softgel|gumm|liquid|powder', h, re.I)]
    info['feature'] = forms[0] if forms else None
    return info


def main():
    P = json.load(open(OLD / 'products-clean.json', encoding='utf8'))
    raw = {x['id']: x for x in json.load(open(OLD / 'p1.json', encoding='utf8')) + json.load(open(OLD / 'p2.json', encoding='utf8'))}
    out = {}
    for n, p in enumerate(P, 1):
        r = raw[p['id']]
        d = {'short': paras(r['short_description']), 'description': paras(r['description']), 'variations': [], 'facts': None}
        # variations
        for v in r.get('variations') or []:
            vj = get(f"https://importedvitamins.com/wp-json/wc/store/v1/products/{v['id']}")
            try:
                vd = json.loads(vj)
            except Exception:
                continue
            f = 10 ** vd['prices']['currency_minor_unit']
            label = ', '.join(H.unescape(a.get('value', '')) for a in vd.get('variation', []) if isinstance(a, dict)) if isinstance(vd.get('variation'), list) else H.unescape(str(vd.get('variation', '')))
            label = re.sub(r'^Expiry:\s*', '', label)
            d['variations'].append({'id': v['id'], 'label': label, 'price': int(vd['prices']['price']) // f,
                                    'was': int(vd['prices']['regular_price']) // f, 'stock': vd['is_in_stock']})
            time.sleep(0.3)
        # page
        cache = PAGES / f"{p['slug']}.html"
        page = cache.read_text(encoding='utf8') if cache.exists() else get(p['old_url'])
        if page and not cache.exists():
            cache.write_text(page, encoding='utf8'); time.sleep(0.6)
        d['facts'] = supplement_tab(page) if page else None
        out[p['id']] = d
        print(f"{n:3}/{len(P)} {p['slug'][:50]:50} var={len(d['variations'])} facts={'yes' if d['facts'] else 'no'} rows={len(d['facts']['rows']) if d['facts'] else 0}")
    json.dump(out, open(OLD / 'product-details.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
