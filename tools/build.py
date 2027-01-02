"""Bakes one finished page per language (ar/index.html ...), the search data and the sitemap from index.html + i18n/*.json.
Search and AI crawlers read these without running any script. Run from the site folder after every change: python tools/build.py"""
import datetime, glob, html, json, os, re
import articles

SITE = 'https://wisam-apps.github.io/portfolio/'
src = open('index.html', encoding='utf-8', newline='').read().replace('\r\n', '\n')
D = {os.path.basename(f)[:-5]: json.load(open(f, encoding='utf-8')) for f in sorted(glob.glob('i18n/*.json'))}
A = articles.load()
for l in D:  # the articles section speaks with the articles' own titles, so they are written once
    new = {**D[l], **articles.home_strings(l, A)}
    if new != D[l]: D[l] = new; json.dump(new, open(f'i18n/{l}.json', 'w', encoding='utf-8', newline=''), ensure_ascii=False, separators=(',', ':'))
esc = lambda s: html.escape(s, quote=True)

def spans(page):
    """(start, end, key) of the inside of every element with data-i18n; same-named tags may nest."""
    for m in re.finditer(r'<(\w+)\b[^>]*?\sdata-i18n="(\w+)"[^>]*>', page):
        depth = 1
        for t in re.compile(r'<(/?)%s\b[^>]*>' % m[1]).finditer(page, m.end()):
            depth += -1 if t[1] else 1
            if not depth: yield m.end(), t.start(), m[2]; break
        else: raise SystemExit('never closed: ' + m[0])

EN = {k: src[a:b] for a, b, k in spans(src)}
EN['desc'] = re.search(r'<meta name="description" content="([^"]*)"', src)[1]
text = lambda s: html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', s))).strip()

def head(lang):
    w = lambda k: D.get(lang, {}).get(k, EN[k])
    url = SITE + ('' if lang == 'en' else lang + '/')
    me, web = {'@id': SITE + '#wisam'}, SITE + '#site'
    graph = [
        {'@type': 'ProfilePage', '@id': url, 'url': url, 'name': text(w('title')), 'description': text(w('desc')), 'inLanguage': lang, 'mainEntity': me, 'isPartOf': {'@id': web}},
        {'@type': 'WebSite', '@id': web, 'url': SITE, 'name': 'Wisam Asim', 'alternateName': 'وسام عاصم', 'publisher': me},
        {'@type': 'Person', **me, 'name': 'Wisam Asim', 'givenName': 'Wisam', 'familyName': 'Asim', 'alternateName': ['وسام عاصم', 'Wesam Asim'],
         'url': SITE, 'image': SITE + 'img/og.jpg', 'jobTitle': text(w('kick')), 'description': text(w('a1')),
         'worksFor': [{'@type': 'Organization', 'name': n} for n in ('Focus Academy', 'Focus Behaviour', 'KUN Academy')], 'knowsLanguage': ['ar', 'en'],
         'knowsAbout': [text(w(k)) for k in ('pkb', 'pkv', 'pkw', 'pka', 'pkc', 'mkH')],
         'sameAs': ['https://www.linkedin.com/in/wisam-asim-647594336', 'https://github.com/wisam-apps', 'https://www.instagram.com/wisam_app7/', 'https://www.facebook.com/wisam.app7']},
        {'@type': 'Organization', 'name': 'Wamory', 'alternateName': 'واموري', 'url': 'https://wamory.com', 'founder': me},
        {'@type': 'MobileApplication', 'name': 'Yabqa', 'alternateName': 'يبقى', 'url': 'https://wisam-apps.github.io/yabqa/', 'operatingSystem': 'Android', 'applicationCategory': 'LifestyleApplication', 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'}, 'author': me},
        {'@type': 'FAQPage', '@id': url + '#faq', 'inLanguage': lang, 'mainEntity': [
            {'@type': 'Question', 'name': text(w(f'q{i}')), 'acceptedAnswer': {'@type': 'Answer', 'text': text(w(f'a{i}'))}} for i in range(1, 6)]},
    ]
    og = {'type': 'profile', 'site_name': 'Wisam Asim', 'title': text(w('title')), 'description': text(w('desc')), 'url': url, 'image': SITE + 'img/og.jpg', 'image:width': '1200', 'image:height': '630'}
    ld = json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    return '\n'.join([f'<link rel="canonical" href="{url}">', *(f'<meta property="og:{k}" content="{esc(v)}">' for k, v in og.items()),
        '<meta name="twitter:card" content="summary_large_image">', *(f'<link rel="alternate" hreflang="{l}" href="{SITE}{"" if l == "en" else l + "/"}">' for l in ['en', *D]),
        f'<link rel="alternate" hreflang="x-default" href="{SITE}">', f'<script type="application/ld+json">{ld}</script>'])

def bake(lang):
    page, W = src, D.get(lang, {})
    for a, b, k in reversed(list(spans(src))):
        if k in W: page = page[:a] + W[k] + page[b:]
    page, n = re.subn(r'<!--seo-->.*?<!--/seo-->', lambda _: '<!--seo-->\n' + head(lang) + '\n<!--/seo-->', page, flags=re.S); assert n == 1
    if lang == 'en': return page
    page = page.replace('<html lang="en" dir="ltr">', f'<html lang="{lang}" dir="{"rtl" if lang == "ar" else "ltr"}">', 1)
    page = page.replace(f'<meta name="description" content="{EN["desc"]}">', f'<meta name="description" content="{esc(W["desc"])}">', 1)
    page = re.sub(r'(alt|aria-label)="[^"]*"([^>]*? data-i18n-(alt|aria)="(\w+)")', lambda m: f'{m[1]}="{esc(text(W[m[4]]))}"{m[2]}' if m[4] in W else m[0], page)
    page = re.sub(r'((?:src|href|data-full|poster)=")(?!https?:|#|mailto:|data:|\?|articles/)', r'\1../', page)
    return page.replace('url(font/', 'url(../font/')

assert all(EN[k] == v for k, v in articles.home_strings('en', A).items()), 'index.html and i18n/articles/en.json say different things'
for lang in ['en', *D]:
    out = 'index.html' if lang == 'en' else f'{lang}/index.html'
    if lang != 'en': os.makedirs(lang, exist_ok=True)
    page = bake(lang)
    assert page.count('<h1') == 1 and json.loads(re.search(r'ld\+json">(.*?)</script>', page, re.S)[1])
    open(out, 'w', encoding='utf-8', newline='').write(page)
posts = articles.build(SITE, ['en', *D])
today = datetime.date.today().isoformat()
open('sitemap.xml', 'w', encoding='utf-8', newline='').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'<url><loc>{SITE}{"" if l == "en" else l + "/"}</loc><lastmod>{today}</lastmod></url>\n' for l in ['en', *D])
    + ''.join(f'<url><loc>{u}</loc><lastmod>{articles.LAST[u]}</lastmod></url>\n' for u in posts) + '</urlset>\n')
# the same list as plain text: Search Console would not fetch the xml one
open('sitemap.txt', 'w', encoding='utf-8', newline='').write(''.join(u + '\n' for u in re.findall('<loc>(.*?)</loc>', open('sitemap.xml', encoding='utf-8').read())))
print('built', 1 + len(D), 'pages and', len(posts), 'article pages')
