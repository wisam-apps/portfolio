"""Articles: i18n/articles/<lang>.json -> articles/<slug>/index.html for every language. Called by build.py."""
import datetime, glob, hashlib, html, json, os, re
KEYS = {'fix': 'arabic-text-fixer', 'name': 'brand-name-generator', 'logo': 'free-logo-maker', 'qr': 'qr-code-with-logo', 'adhan': 'prayer-times-calendar',
        'tash': 'remove-arabic-diacritics', 'gpt': 'show-up-in-chatgpt', 'draw': 'animate-logo', 'wa': 'whatsapp-order-page', 'qibla': 'qibla-compass-online',
        'cost': 'product-cost-calculator', 'ads': 'ad-clicks-but-no-sales', 'app': 'turn-website-into-app', 'ae': 'after-effects-expressions', 'lang': 'hreflang-generator'}
NEW = ('tash', 'gpt', 'draw', 'wa', 'qibla')
NEW3 = ('cost', 'ads', 'app', 'ae', 'lang')
DATES = {k: '2027-01-02' if k in NEW3 else '2026-12-31' if k in NEW else '2026-12-29' for k in KEYS}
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
 'qibla': [('NOAA: magnetic declination', 'https://www.ncei.noaa.gov/products/magnetic-declination'), ('IAGA: International Geomagnetic Reference Field', 'https://www.ncei.noaa.gov/products/international-geomagnetic-reference-field'), ('NOAA: solar calculator', 'https://gml.noaa.gov/grad/solcalc/')],
 'cost': [('U.S. Small Business Administration: break-even point', 'https://www.sba.gov/counseling/plan-your-business/#breakeven-point')],
 'ads': [('Meta Business Help Center: landing page view optimisation', 'https://www.facebook.com/business/help/203012060587398'), ('Meta Business Help Center: clicks and link clicks', 'https://www.facebook.com/business/help/674769555983979')],
 'app': [('MDN: making PWAs installable', 'https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable'), ('web.dev: adding a web app to Google Play', 'https://web.dev/codelabs/pwa-in-play'), ('Play Console Help: testing requirements for new personal accounts', 'https://support.google.com/googleplay/android-developer/answer/14151465')],
 'ae': [('Adobe: expression language reference', 'https://helpx.adobe.com/after-effects/using/expression-language-reference.html'), ('Adobe: expression examples', 'https://helpx.adobe.com/after-effects/using/expression-examples.html')],
 'lang': [('Google Search Central: localized versions of your pages', 'https://developers.google.com/search/docs/specialty/international/localized-versions'), ('Google Search Central: x-default', 'https://developers.google.com/search/blog/2023/05/x-default')]}
NAMES = dict(en='English', ar='العربية', de='Deutsch', es='Español', fr='Français', it='Italiano', ja='日本語', ms='Bahasa Melayu', nl='Nederlands', no='Norsk', pt='Português', ru='Русский', sv='Svenska', tr='Türkçe', zh='中文')
esc = lambda s: html.escape(s, quote=True)
load = lambda: {os.path.basename(f)[:-5]: json.load(open(f, encoding='utf-8')) for f in glob.glob('i18n/articles/*.json')}

LAST = {}

# the moving picture on each tool card, in the order the cards stand
ART = {
    'logo': '<svg viewBox="0 0 100 100"><circle class="a" cx="36" cy="50" r="22"/><rect class="b" x="44" y="28" width="44" height="44" rx="6"/></svg>',
    'fix': '<p dir="ltr" lang="ar"><s>م ا س و</s><em>وسام</em></p>',
    'name': '<p class="tl-sl"><span>Nora<br>Luma<br>Zest<br>Nora</span></p>',
    'qr': '<svg viewBox="0 0 90 90"><rect x="1" y="1" width="9" height="9" style="--d:0"/><rect x="11" y="1" width="9" height="9" style="--d:7"/><rect x="21" y="1" width="9" height="9" style="--d:5"/><rect x="41" y="1" width="9" height="9" style="--d:1"/><rect x="61" y="1" width="9" height="9" style="--d:6"/><rect x="71" y="1" width="9" height="9" style="--d:4"/><rect x="81" y="1" width="9" height="9" style="--d:2"/><rect x="1" y="11" width="9" height="9" style="--d:5"/><rect x="21" y="11" width="9" height="9" style="--d:1"/><rect x="61" y="11" width="9" height="9" style="--d:2"/><rect x="81" y="11" width="9" height="9" style="--d:7"/><rect x="1" y="21" width="9" height="9" style="--d:1"/><rect x="11" y="21" width="9" height="9" style="--d:8"/><rect x="21" y="21" width="9" height="9" style="--d:6"/><rect x="61" y="21" width="9" height="9" style="--d:7"/><rect x="71" y="21" width="9" height="9" style="--d:5"/><rect x="81" y="21" width="9" height="9" style="--d:3"/><rect x="41" y="31" width="9" height="9" style="--d:7"/><rect x="21" y="41" width="9" height="9" style="--d:7"/><rect x="51" y="41" width="9" height="9" style="--d:1"/><rect x="81" y="41" width="9" height="9" style="--d:4"/><rect x="1" y="61" width="9" height="9" style="--d:3"/><rect x="11" y="61" width="9" height="9" style="--d:1"/><rect x="21" y="61" width="9" height="9" style="--d:8"/><rect x="41" y="61" width="9" height="9" style="--d:4"/><rect x="71" y="61" width="9" height="9" style="--d:7"/><rect x="1" y="71" width="9" height="9" style="--d:8"/><rect x="21" y="71" width="9" height="9" style="--d:4"/><rect x="51" y="71" width="9" height="9" style="--d:7"/><rect x="81" y="71" width="9" height="9" style="--d:1"/><rect x="1" y="81" width="9" height="9" style="--d:4"/><rect x="11" y="81" width="9" height="9" style="--d:2"/><rect x="21" y="81" width="9" height="9" style="--d:0"/></svg>',
    'wa': '<p class="tl-od"><span>☕ × 2</span><span>🍰 × 1</span><em>✓✓</em></p>',
    'draw': '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round" class="tl-dr"><path pathLength="1" d="M50 12l11 25 27 3-20 18 6 27-24-14-24 14 6-27-20-18 27-3z"/></svg>',
    'adhan': '<svg viewBox="0 0 120 80"><path d="M8 66a52 52 0 0 1 104 0M2 66h116" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/><g class="tl-sun"><circle cx="60" cy="14" r="10"/></g></svg>',
    'qibla': '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="2 9"/><path class="tl-nd" d="M50 14l11 36H39z"/><circle cx="50" cy="50" r="7"/></svg>',
    'tash': '<p dir="rtl" lang="ar" class="tl-ts"><span>سلام</span><i>َ</i><i>َ</i><i>ٌ</i></p>',
    'cost': '<p class="tl-co"><i></i><i></i><i></i><i></i></p>',
    'ads': '<svg viewBox="0 0 100 100" class="tl-fu"><path d="M6 8h88L62 52v40H38V52z"/><circle cx="44" cy="0" r="6"/><circle cx="56" cy="0" r="6"/><circle cx="50" cy="0" r="6"/></svg>',
    'app': '<svg viewBox="0 0 100 100" class="tl-ap"><rect x="22" y="0" width="56" height="100" rx="11"/><rect x="27" y="6" width="46" height="88" rx="7" fill="#d4ff3f"/></svg>',
    'ae': '<svg viewBox="0 0 90 90" class="tl-ex"><path pathLength="1" d="M4 20Q12 20 18 74Q32 2 46 74Q60 42 78 74"/><circle r="8"/></svg>',
    'lang': '<p class="tl-la"><span>Hello<br>مرحباً<br>你好<br>Hello</span></p>',
    'gpt': '<p class="tl-ch"><span dir="ltr">Wisam Asim?</span><em><i></i><i></i><i></i></em></p>',
}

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
                  {'@type': 'WebApplication', 'name': a['th'], 'url': url + '#tool', 'applicationCategory': 'UtilitiesApplication' if key in ('fix', 'adhan', 'tash', 'gpt', 'qibla') else 'DeveloperApplication' if key in ('app', 'lang') else 'BusinessApplication' if key in ('wa', 'cost', 'ads') else 'DesignApplication', 'operatingSystem': 'Any', 'browserRequirements': 'JavaScript', 'inLanguage': l, 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'}, 'author': {'@id': site + '#wisam'}},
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
        foot = f'</main>\n<footer class="dk"><div class="wrap"><span>© 2027 Wisam Asim</span><span>{u["ga"]}</span></div></footer>\n</body></html>\n'
        if not a:
            return url, head + f'<div class="wrap hero"><h1>{esc(u["idxH"])}</h1><p class="lead">{esc(u["idxL"])}</p></div><div class="wrap"><section class="tools-h" id="tools"><h2>{esc(u["tl"])}</h2><p>{esc(u["tlS"])}</p></section><div class="kit">' + ''.join(f'<article class="t-{k}"><a class="tl-a" href="{home}articles/{KEYS[k]}/#tool" tabindex="-1" aria-hidden="true">{x}</a><h3>{esc(d["a"][k]["th"])}</h3><div><a class="tl-u" href="{home}articles/{KEYS[k]}/#tool">{esc(u["tlU"])}</a><a class="tl-r" href="{home}articles/{KEYS[k]}/">{esc(u["tlA"])}</a></div></article>' for k, x in ART.items()) + '</div></div><div class="wrap list idx">' + ''.join(card(k, s, 'h2', True) for k, s in KEYS.items()) + '</div>' + ask + foot
        secs = ''
        for h2, *ps in a['s']:
            secs += f'<section><h2>{esc(h2)}</h2>' + ''.join('<ol>' + ''.join(f'<li><span>{esc(x)}</span></li>' for x in p) + '</ol>' if isinstance(p, list) else f'<p>{esc(p)}</p>' for p in ps) + '</section>'
        S = json.dumps({'S': a['x'], 'U': {'dl': u['dl'], 'dlf': u['dlf'], 'copy': u['copy'], 'copied': u['copied'], 'fields': u['fields']}}, ensure_ascii=False).replace('</', '<\\/')
        return url, head + f'''<article>
<div class="wrap hero"><h1>{esc(a['h'])}</h1><p class="lead">{esc(a['p'])}</p><a class="btn lime" href="#tool">{esc(a['b'])}</a><p class="by"><a href="{home}">{esc(u['by'])}</a> <time datetime="{DATES[key]}">{esc(u['date3' if key in NEW3 else 'date2' if key in NEW else 'date'])}</time></p></div>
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
    u = A[l]['ui']; return {'m6': u['tl'], 'tlS': u['tlS'], 'arN': u['arts'], 'arL': u['idxL'], 'arGo': u['all'], **{f'ar{i}': A[l]['a'][k]['h'] for i, k in enumerate(KEYS)}}
