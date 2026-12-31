"""Articles: i18n/articles/<lang>.json -> articles/<slug>/index.html for every language. Called by build.py."""
import datetime, glob, hashlib, html, json, os, re
KEYS = {'fix': 'arabic-text-fixer', 'name': 'brand-name-generator', 'logo': 'free-logo-maker', 'qr': 'qr-code-with-logo', 'adhan': 'prayer-times-calendar',
        'tash': 'remove-arabic-diacritics', 'gpt': 'show-up-in-chatgpt', 'draw': 'animate-logo', 'wa': 'whatsapp-order-page', 'qibla': 'qibla-compass-online'}
NEW = ('tash', 'gpt', 'draw', 'wa', 'qibla')
DATES = {k: '2026-12-31' if k in NEW else '2026-12-29' for k in KEYS}
DATE = max(DATES.values())
SRC = {
 'fix': [('Adobe Community: Using Arabic in After Effects', 'https://community.adobe.com/t5/after-effects-discussions/using-arabic-in-after-effects-2021/m-p/11948859'), ('Adobe Community: the text engine preference and where it went', 'https://community.adobe.com/questions-529/text-engine-missing-from-my-after-effects-type-preferences-42782')],
 'name': [('WIPO Global Brand Database', 'https://branddb.wipo.int/')],
 'logo': [('SIL Open Font License', 'https://openfontlicense.org/'), ('WIPO Global Brand Database', 'https://branddb.wipo.int/')],
 'qr': [('DENSO WAVE: QR Code error correction', 'https://www.qrcode.com/en/about/error_correction.html'), ('DENSO WAVE: size and margin of a QR Code', 'https://www.qrcode.com/en/howto/code.html')],
 'adhan': [("Android Developers: exact alarms in Android 14", 'https://developer.android.com/about/versions/14/changes/schedule-exact-alarms'), ("Don't kill my app: settings for each phone maker", 'https://dontkillmyapp.com/'), ('Google Calendar: import events', 'https://support.google.com/calendar/answer/37118')],
 'tash': [('Unicode: Arabic code chart', 'https://www.unicode.org/charts/PDF/U0600.pdf'), ('MDN: String.prototype.normalize()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize')],
 'gpt': [('OpenAI: overview of OpenAI crawlers', 'https://developers.openai.com/api/docs/bots'), ('Google Search Central: AI optimization guide', 'https://developers.google.com/search/docs/fundamentals/ai-optimization-guide'), ('Schema.org: Person', 'https://schema.org/Person')],
 'draw': [('MDN: stroke-dashoffset', 'https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/stroke-dashoffset'), ('MDN: prefers-reduced-motion', 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion')],
 'wa': [('WhatsApp Help Center: how to use click to chat', 'https://faq.whatsapp.com/5913398998672934')],
 'qibla': [('NOAA: magnetic declination', 'https://www.ncei.noaa.gov/products/magnetic-declination'), ('IAGA: International Geomagnetic Reference Field', 'https://www.ncei.noaa.gov/products/international-geomagnetic-reference-field'), ('NOAA: solar calculator', 'https://gml.noaa.gov/grad/solcalc/')]}
NAMES = dict(en='English', ar='العربية', de='Deutsch', es='Español', fr='Français', it='Italiano', ja='日本語', ms='Bahasa Melayu', nl='Nederlands', no='Norsk', pt='Português', ru='Русский', sv='Svenska', tr='Türkçe', zh='中文')
esc = lambda s: html.escape(s, quote=True)
load = lambda: {os.path.basename(f)[:-5]: json.load(open(f, encoding='utf-8')) for f in glob.glob('i18n/articles/*.json')}

LAST = {}

def ver():
    h = hashlib.md5()
    for f in sorted(glob.glob('art/*.js') + glob.glob('art/*.css')): h.update(open(f, 'rb').read())
    return h.hexdigest()[:8]

def ld(x): return '<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + '</script>'

def build(site, langs):
    A = load(); langs = [l for l in langs if l in A]; v = ver(); urls = []
    ga = re.search(r"<script>window\.dataLayer=.*?</script>", open('index.html', encoding='utf-8').read(), re.S)[0]
    icon = re.search(r'<link rel="icon"[^>]*>', open('index.html', encoding='utf-8').read())[0]
    pre = lambda l: '' if l == 'en' else l + '/'
    order = list(KEYS)
    def near(key):  # four to read next: its partner from the other half first, so every article is linked from four others
        i, n = order.index(key), len(order); return [(k, KEYS[k]) for k in (order[(i + s) % n] for s in (5, 1, 6, 2))]
    def page(l, key):
        d, u = A[l], A[l]['ui']; tail = 'articles/' + (KEYS[key] + '/' if key else ''); url = site + pre(l) + tail
        up = '../' * (tail.count('/') + (l != 'en')); home = '../' * tail.count('/')
        a = d['a'][key] if key else None; title, desc = (a['t'], a['d']) if a else (u['idxT'], u['idxD'])
        img = site + f'art/og-{key or "logo"}.jpg'
        alts = ''.join(f'<link rel="alternate" hreflang="{x}" href="{site}{pre(x)}{tail}">' for x in langs) + f'<link rel="alternate" hreflang="x-default" href="{site}{tail}">'
        me = {'@type': 'Person', '@id': site + '#wisam', 'name': 'Wisam Asim', 'alternateName': 'وسام عاصم', 'url': site}
        crumbs = [('Wisam Asim', site + pre(l)), (u['arts'], site + pre(l) + 'articles/')] + ([(a['h'], url)] if a else [])
        g = [me, {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': x} for i, (n, x) in enumerate(crumbs)]}]
        if a:
            g += [{'@type': 'BlogPosting', '@id': url + '#post', 'mainEntityOfPage': url, 'headline': a['h'], 'description': desc, 'image': img, 'inLanguage': l, 'datePublished': DATES[key], 'dateModified': DATES[key], 'author': {'@id': site + '#wisam'}, 'publisher': {'@id': site + '#wisam'}, 'isPartOf': {'@id': site + '#site'}, 'citation': [x for _, x in SRC[key]]},
                  {'@type': 'WebApplication', 'name': a['th'], 'url': url + '#tool', 'applicationCategory': 'UtilitiesApplication' if key in ('fix', 'adhan', 'tash', 'gpt', 'qibla') else 'BusinessApplication' if key == 'wa' else 'DesignApplication', 'operatingSystem': 'Any', 'browserRequirements': 'JavaScript', 'inLanguage': l, 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'}, 'author': {'@id': site + '#wisam'}},
                  {'@type': 'FAQPage', '@id': url + '#faq', 'inLanguage': l, 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': r}} for q, r in a['q']]}]
        else: g += [{'@type': 'CollectionPage', '@id': url, 'url': url, 'name': title, 'description': desc, 'inLanguage': l, 'isPartOf': {'@id': site + '#site'}, 'hasPart': [{'@id': url + s + '/#post'} for s in KEYS.values()]}]
        og = {'type': 'article' if a else 'website', 'site_name': 'Wisam Asim', 'title': title, 'description': desc, 'url': url, 'image': img, 'image:width': '1200', 'image:height': '630'}
        head = f'''<!DOCTYPE html>
<html lang="{l}" dir="{'rtl' if l == 'ar' else 'ltr'}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title><meta name="description" content="{esc(desc)}"><meta name="theme-color" content="#0d0d0d">
{icon}
<link rel="canonical" href="{url}">{alts}
{''.join(f'<meta property="og:{k}" content="{esc(x)}">' for k, x in og.items())}<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="{up}art/art.css?v={v}"><script type="module" src="{up}art/page.js?v={v}"></script>
{ld({'@context': 'https://schema.org', '@graph': g})}
</head>
<body>
{ga}
<a class="skip" href="#main">{esc(u['skip'])}</a>
<header class="dk"><div class="wrap"><a class="logo" href="{home}">{esc(u['logo'])}</a><nav><a href="{home}articles/">{esc(u['arts'])}</a></nav>
<details class="lg"><summary aria-label="{esc(u['lang'])}">{l.upper()}</summary><div>{''.join(f'<a href="{up}{pre(x)}{tail}" lang="{x}" hreflang="{x}"{" aria-current=true" if x == l else ""}>{NAMES[x]}</a>' for x in langs)}</div></details></div></header>
<main id="main">'''
        card = lambda k, s, h, canvas: f'<a href="{home}articles/{s}/">' + (f'<figure data-film="{k}" data-loop="1"><canvas aria-hidden="true"></canvas></figure>' if canvas else f'<img src="{up}art/og-{k}-s.webp" width="640" height="336" loading="lazy" alt="">') + f'<{h}>{esc(d["a"][k]["h"])}</{h}><p>{esc(d["a"][k]["d"])}</p></a>'
        ask = f'<div class="wrap"><section class="ask"><p>{esc(u["ask"])}</p><a class="btn" href="{home}">{esc(u["go"])}</a></section></div>'
        foot = f'</main>\n<footer class="dk"><div class="wrap"><span>© 2026 Wisam Asim</span><span>{u["ga"]}</span></div></footer>\n</body></html>\n'
        if not a:
            return url, head + f'<div class="wrap hero"><h1>{esc(u["idxH"])}</h1><p class="lead">{esc(u["idxL"])}</p></div><div class="wrap list idx">' + ''.join(card(k, s, 'h2', True) for k, s in KEYS.items()) + '</div>' + ask + foot
        secs = ''
        for h2, *ps in a['s']:
            secs += f'<section><h2>{esc(h2)}</h2>' + ''.join('<ol>' + ''.join(f'<li><span>{esc(x)}</span></li>' for x in p) + '</ol>' if isinstance(p, list) else f'<p>{esc(p)}</p>' for p in ps) + '</section>'
        S = json.dumps({'S': a['x'], 'U': {'dl': u['dl'], 'dlf': u['dlf'], 'copy': u['copy'], 'copied': u['copied'], 'fields': u['fields']}}, ensure_ascii=False).replace('</', '<\\/')
        return url, head + f'''<article>
<div class="wrap hero"><h1>{esc(a['h'])}</h1><p class="lead">{esc(a['p'])}</p><a class="btn lime" href="#tool">{esc(a['b'])}</a><p class="by"><a href="{home}">{esc(u['by'])}</a> <time datetime="{DATES[key]}">{esc(u['date2' if key in NEW else 'date'])}</time></p></div>
<div class="wrap"><figure class="film dk" data-film="{key}"><canvas role="img" aria-label="{esc(' '.join(a['c']))}"></canvas><ol>{''.join(f'<li><button type="button">{esc(c)}</button></li>' for c in a['c'])}</ol></figure></div>
<div id="tool-s"><div class="wrap"><h2>{esc(a['th'])}</h2><div id="tool" data-tool="{key}"><noscript>JavaScript</noscript></div><script type="application/json" id="S">{S}</script></div></div>
<div class="wrap txt">{secs}
<section class="faq dk"><h2>{esc(u['faq'])}</h2>{''.join(f'<details><summary>{esc(q)}</summary><p>{esc(r)}</p></details>' for q, r in a['q'])}</section>
<section class="src"><b>{esc(u['src'])}</b><ul>{''.join(f'<li><a href="{x}" lang="en" dir="ltr">{esc(n)}</a></li>' for n, x in SRC[key])}</ul></section></div>
</article>{ask}
<div class="wrap"><h2 style="font-size:clamp(1.6rem,3vw,2.6rem);margin-bottom:26px">{esc(u['more'])}</h2></div><div class="wrap list dk">{''.join(card(k, s, 'h3', False) for k, s in near(key))}</div>''' + foot
    for l in langs:
        assert list(A[l]['a']) == list(KEYS), l
        for key in [None, *KEYS]:
            url, out = page(l, key); LAST[url] = DATES.get(key, DATE); f = url[len(site):] + 'index.html'; os.makedirs(os.path.dirname(f), exist_ok=True)
            open(f, 'w', encoding='utf-8', newline='').write(out); urls.append(url)
    return urls

def home_strings(l, A):
    """what the home page's articles section says in this language"""
    u = A[l]['ui']; return {'arN': u['arts'], 'arL': u['idxL'], 'arGo': u['all'], **{f'ar{i}': A[l]['a'][k]['h'] for i, k in enumerate(KEYS)}}
