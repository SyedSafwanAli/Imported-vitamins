"""Build frontend/assets/js/details.js (window.IV_DETAILS) for the product page from
data/old-site/product-details.json (made by scrape-product-details.py).

- Splits the live-site "Other ingredients" blob into: other ingredients, allergen line, free-from list,
  warning, storage line and footnotes.
- Description and short bullets come from the live site. Sentences with disease / cure / clinical
  claims are dropped (rule: no medical claims) and written to data/review/pdp-claims-removed.txt so
  the owner can check them.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'data' / 'old-site' / 'product-details.json'
OUT = ROOT / 'frontend' / 'assets' / 'js' / 'details.js'
REVIEW = ROOT / 'data' / 'review' / 'pdp-claims-removed.txt'

CLAIM = re.compile(
    r'disease|coronary|cure|treat|prevent|heal\b|healing|reduce[sd]? (the )?risk|risk of|clinical|laborator|'
    r'improve|cancer|diabet|blood pressure|blood sugar|cholesterol level|fight|guarantee|miracle|'
    r'weight loss|lose weight|burn|detox|anti-?aging|sleeplessness|insomnia|depress|arthritis|infection',
    re.I)


def tidy(s):
    s = re.sub(r'\.(?=[A-Z†*])', '. ', s or '')
    s = re.sub(r'(?<=[a-z])(?=Serving)', ' · ', s)
    return re.sub(r'\s+', ' ', s).strip()


def sentences(text):
    return [x.strip() for x in re.split(r'(?<=[.!?])\s+(?=[A-Za-z])', text) if x.strip()]


removed = []


def clean_text(pid, paras):
    out, dropped = [], False
    for p in paras:
        keep = []
        for s in sentences(tidy(p)):
            if dropped and s[:1].islower():
                removed.append(f'{pid}: {s}  (follows a removed sentence)'); continue
            dropped = False
            if re.search(r'Rs\.? ?[\d,]+', s):
                continue  # old prices inside the text go stale
            if CLAIM.search(s):
                removed.append(f'{pid}: {s}'); dropped = True
            else:
                keep.append(s)
        if keep:
            out.append(' '.join(keep))
    return out


def split_ingredients(f):
    blob = tidy(f.get('other_ingredients') or '')
    warn = f.get('warning')
    m = re.search(r'WARNINGS?:', blob)
    if m:
        warn, blob = blob[m.end():].strip(), blob[:m.start()].strip()
    free = f.get('free_from')
    m = re.search(r'Non-GMO|No Artificial|Gluten[- ]Free|Free of|Contains no\b', blob)
    if m:
        free, blob = blob[m.start():].strip(), blob[:m.start()].strip()
    allergen = None
    m = re.search(r'Contains? (?!<)[^.]*?ingredients?[^.]*\.', blob)
    if m:
        allergen, blob = m.group(0).strip(), (blob[:m.start()] + blob[m.end():]).strip()
    notes = list(f.get('notes') or [])
    m = re.search(r'[†‡][^.]*$', blob)
    if m:
        notes.append(m.group(0).strip()); blob = blob[:m.start()].strip()
    store = None
    if warn:
        m = re.search(r'(Store [^.]*\.)', warn)
        if m: store = m.group(1)
        warn = re.split(r'\s*★?\s*Made In The USA', warn, flags=re.I)[0].strip()
    chips = []
    if free:
        for part in re.split(r',\s*|\.\s*', free):
            part = part.strip(' .')
            if part and len(part) < 40: chips.append(part)
    return blob.rstrip(' ,') or None, allergen, chips, warn, store, [n.strip() for n in notes if n.strip()]


def serving(f):
    s = tidy(f.get('serving') or '')
    per = f.get('servings_per')
    m = re.search(r'Servings? Per Container\s*([\w,]+)', s, re.I)
    if m:
        per = per or m.group(0); s = s[:m.start()].strip(' ·')
    s = re.sub(r'^Serving Size\s*', '', s, flags=re.I)
    per = re.sub(r'^Servings? Per Container\s*', '', tidy(per or ''), flags=re.I)
    return s or None, per or None


# bundles: the live site has no Supplement Facts tab for most of them, so show each product's own panel
BUNDLE_PARTS = {
    6521: [906, 4227], 4113: [305, 3919], 4110: [3499, 687], 3677: [4227], 3676: [296], 3675: [731],
    3674: [736, 711], 3673: [694, 3080], 3672: [4658, 4810], 3670: [736, 705], 3669: [736, 708],
    3668: [997, 642], 3660: [968, 900], 3665: [321, 323], 3659: [728, 736, 711], 3655: [728, 736],
    3654: [642, 294], 3652: [2924, 3485],
}


def main():
    D = json.load(open(SRC, encoding='utf8'))
    out = {}
    for pid, d in D.items():
        rec = {'short': clean_text(pid, d.get('short') or []), 'desc': clean_text(pid, d.get('description') or [])}
        f = d.get('facts')
        if f:
            ing, allergen, chips, warn, store, notes = split_ingredients(f)
            size, per = serving(f)
            feat = f.get('feature')
            rec['facts'] = {k: v for k, v in {
                'dir': tidy(f.get('directions') or '') or None, 'size': size, 'per': per,
                'rows': [[tidy(c) for c in r] for r in f.get('rows') or [] if not CLAIM.search(' '.join(r))],
                'notes': notes, 'ing': ing, 'allergen': allergen, 'free': chips, 'warn': warn, 'store': store,
                'form': feat.title() if feat and feat.isupper() else feat,
            }.items() if v}
        out[int(pid)] = rec
    for b, parts in BUNDLE_PARTS.items():
        out[b]['parts'] = [x for x in parts if out.get(x, {}).get('facts')]
        out[b].pop('facts', None)
    # real customer reviews from the live site (Woo Store API), unchanged
    rv = ROOT / 'data' / 'old-site' / 'reviews.json'
    if rv.exists():
        import html as H
        for r in json.load(open(rv, encoding='utf8')):
            if r['product_id'] in out:
                txt = H.unescape(re.sub(r'<[^>]+>', ' ', r['review'].replace('<br />', '\n')))
                out[r['product_id']].setdefault('reviews', []).append({'name': H.unescape(r['reviewer']), 'rating': r['rating'], 'date': r['date_created'][:10], 'text': re.sub(r'[ \t]+', ' ', txt).strip(), 'verified': r.get('verified', False)})
    js = 'window.IV_DETAILS=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
    OUT.write_text(js, encoding='utf8')
    REVIEW.parent.mkdir(parents=True, exist_ok=True)
    REVIEW.write_text('Sentences removed from product descriptions (medical / disease / clinical claims):\n\n' + '\n'.join(removed) + '\n', encoding='utf8')
    print(len(out), 'products ->', OUT.name, len(js) // 1024, 'KB;', len(removed), 'claim sentences removed')


if __name__ == '__main__':
    main()
