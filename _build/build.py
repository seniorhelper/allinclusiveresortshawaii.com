# Static builder. Page text lives in _build/pages/*.page (JSON header, body, then optional FAQ).
# Run: python3 _build/build.py   (writes every page, sitemap.xml and 404.html)
import json,re,html,pathlib,datetime
R=pathlib.Path(__file__).resolve().parent.parent; P=R/'_build/pages'; U='https://allinclusiveresortshawaii.com'; N='All Inclusive Resorts Hawaii'
CSP="default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self' https://clients.eyetoad.com; object-src 'none'; base-uri 'self'; form-action 'self' https://clients.eyetoad.com; upgrade-insecure-requests"
LOGO=re.sub(r'<svg [^>]*>','<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">',(R/'favicon.svg').read_text().strip())
NAV=[('/cost/','Add up a trip'),('/all-inclusive-rate-checker/','Check a rate'),('/hawaii-resort-fees/','Resort fees'),('/whats-included/','What&rsquo;s included'),('/islands/','By island'),('/about/','About')]
FOOT=[('Add it up',[('/cost/','Trip cost estimator'),('/all-inclusive-rate-checker/','Rate checker'),('/hawaii-resort-fees/','Resort and parking fees'),('/hawaii-food-budget/','Food budget')]),
('Plan it',[('/ways-to-go-all-inclusive-in-hawaii/','6 ways to get close'),('/whats-included/','What is included'),('/islands/','By island'),('/families-and-couples/','Families and couples'),('/hawaii-vs-mexico-caribbean-all-inclusive/','Hawaii or Mexico')]),
('This site',[('/about/','About and sources'),('/corrections/','Corrections'),('/advertising-policy/','Advertising policy'),('/contact/','Contact'),('/privacy/','Privacy'),('/accessibility/','Accessibility'),('/image-credits/','Image credits')])]
PLAIN={'about','accessibility','privacy','image-credits','contact','corrections','advertising-policy'}
human=lambda d:datetime.date.fromisoformat(d).strftime('%B %-d, %Y')
strip=lambda s:re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>','',s))).strip()
def page(f):
    k=f.stem; t=f.read_text(); m,b=re.match(r'<!--(\{.*?\})-->\n(.*)',t,re.S).groups(); m=json.loads(m); b,_,fq=b.partition('<!--faq-->')
    path='/' if k=='home' else '/404.html' if k=='404' else f'/{k}/'; url=U+path; e=html.escape; up=m.get('updated','2026-12-24')
    faqs=re.findall(r'<h3>(.*?)</h3>\s*<p>(.*?)</p>',fq,re.S)
    g=[]
    org={'@type':'Organization','@id':U+'/#org','name':N,'url':U+'/','logo':U+'/icons/app-512.png','parentOrganization':{'@type':'Organization','name':'Eye To Ad Media','url':'https://eyetoad.com/'}}
    if k=='home': g+=[org,{'@type':'WebSite','@id':U+'/#site','name':N,'url':U+'/','publisher':{'@id':U+'/#org'},'inLanguage':'en-US'}]
    if k!='404': g.append({'@type':'WebPage' if k in PLAIN or k=='home' else 'Article',**({'name':strip(m['title'])} if k in PLAIN or k=='home' else {'headline':strip(m['h1']),'image':U+'/og-card.jpg','author':{'@type':'Organization','name':'Eye To Ad Media editorial','url':U+'/about/'},'publisher':{**org}}),'description':m['desc'],'url':url,'datePublished':m['published'],'dateModified':up,'inLanguage':'en-US'})
    if m.get('app'): g.append({'@type':'WebApplication','name':m['app'],'url':url,'applicationCategory':'TravelApplication','operatingSystem':'Any','offers':{'@type':'Offer','price':'0','priceCurrency':'USD'}})
    if k not in('home','404'): g.append({'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Home','item':U+'/'},{'@type':'ListItem','position':2,'name':strip(m['crumb']),'item':url}]})
    if faqs: g.append({'@type':'FAQPage','mainEntity':[{'@type':'Question','name':strip(q),'acceptedAnswer':{'@type':'Answer','text':strip(a)}} for q,a in faqs]})
    fh=f'<section class="faq" aria-labelledby="faq"><h2 id="faq">{m.get("faqh","Quick answers")}</h2>'+''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in faqs)+'</section>' if faqs else ''
    if k=='home': main=b.replace('{{FAQ}}',fh).replace('{{HERO}}',(R/'_build/hero.part').read_text().strip())
    else:
        ids=[]
        def h2(x):
            a,s=x.groups(); i=re.search(r'id="(.*?)"',a or ''); i=i[1] if i else re.sub(r'[^a-z0-9]+','-',strip(s).lower()).strip('-')[:48].strip('-')
            ids.append((i,s)); return f'<h2 id="{i}">{s}</h2>'
        b=re.sub(r'<h2((?: id="[^"]*")?)>(.*?)</h2>',h2,b,flags=re.S)
        if faqs: ids.append(('faq',m.get('faqh','Quick answers')))
        rail='' if k in PLAIN|{'404'} else '<aside class="rail"><div class="stick"><h2>On this page</h2><ul>'+''.join(f'<li><a href="#{i}">{s}</a></li>' for i,s in ids)+'</ul></div></aside>'
        lede=f'<p class="lede">{m["lede"]}</p>' if m.get('lede') else ''
        stamp='' if k=='404' else f'<p class="stamp">'+('' if k in PLAIN else 'By Eye To Ad Media editorial. ')+f'Checked <time datetime="{up}">{human(up)}</time>.</p>'
        main=f'<div class="wrap"><nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span aria-current="page">{m["crumb"]}</span></nav><header class="ahead"><h1>{m["h1"]}</h1>{lede}{stamp}</header><div class="cols"><div class="art">{b}{fh}</div>{rail}</div></div>'
    nav=''.join(f'<a href="{h}"{" aria-current=page" if h==path else ""}>{l}</a>' for h,l in NAV).replace('aria-current=page','aria-current="page"')
    foot=''.join(f'<div><h2>{h}</h2><ul>'+''.join(f'<li><a href="{a}">{l}</a></li>' for a,l in L)+'</ul></div>' for h,L in FOOT)
    js=''.join(f'<script src="{s}" defer></script>\n' for s in ['/lead-source.js','/js/site.js','/install.js']+m.get('js',[]))
    robots='noindex, follow' if k=='404' else 'index, follow, max-image-preview:large, max-snippet:-1'
    ld='' if k=='404' else '<script type="application/ld+json">'+json.dumps({'@context':'https://schema.org','@graph':g},ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+'</script>\n'
    alt='A long paper bill unrolling across the sand from a dinner table on a beach at golden hour'
    T=e(html.unescape(m['title'])); Ds=e(html.unescape(m['desc']))
    out=f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{T}</title>
<meta name="description" content="{Ds}">
<meta name="robots" content="{robots}">
<link rel="canonical" href="{url}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="#ffc04a">
<meta property="og:type" content="{'website' if k in PLAIN|{'home','404'} else 'article'}">
<meta property="og:site_name" content="{N}">
<meta property="og:title" content="{T}">
<meta property="og:description" content="{Ds}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{U}/og-card.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{alt}">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{T}">
<meta name="twitter:description" content="{Ds}">
<meta name="twitter:image" content="{U}/og-card.jpg">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/fonts/gabarito.woff2" as="font" type="font/woff2" crossorigin>
{'<link rel="preload" as="image" href="/img/beach.webp" media="(min-width:961px)" fetchpriority="high"><link rel="preload" as="image" href="/img/beach-phone.webp" media="(max-width:960px)" fetchpriority="high">'+chr(10) if k=='home' else ''}<link rel="stylesheet" href="/assets/site.css">
<script src="/js/head.js"></script>
{ld}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="bar"><a class="brand" href="/">{LOGO}<span>All Inclusive<small>Resorts Hawaii</small></span></a>
<button class="menu" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button>
<nav class="nav" id="nav" aria-label="Main">{nav}</nav></div></header>
<main id="main">
{main.strip()}
</main>
<footer class="foot"><div class="wrap"><div class="fgrid"><div><h2>{N}</h2><p>An independent guide to what a Hawaii stay really costs, and how to prepay more of it. Published by Eye To Ad Media, headquartered in Denver.</p><p>Site office, not a hotel or booking line: <a href="tel:18004818638">1-800-481-8638</a></p></div>{foot}</div>
<div class="fine"><p>Not affiliated with any resort, cruise line, airline or the State of Hawaii. Rates, fees, taxes and policies change. Confirm them with the provider before you book.</p><p>&copy; 2026 {N}. Site by <a href="https://www.eyetoad.com/" rel="nofollow noopener">Eye To Ad Media</a>.</p></div></div></footer>
<!-- zw-heart --><div class="zw-heart"><a href="https://eyetoad.com/" rel="noopener"><span class="zw-beat" aria-hidden="true">&#10084;</span><span>Need a website?</span></a></div>
{js}</body>
</html>
'''
    out=re.sub(r'<a href="(https?://(?!allinclusive)[^"]+)">',r'<a href="\1" rel="noopener">',out)
    o=R/('index.html' if k=='home' else '404.html' if k=='404' else k+'/index.html'); o.parent.mkdir(exist_ok=True); o.write_text(out); return url,up
order=['home','cost','all-inclusive-rate-checker','hawaii-resort-fees','whats-included','ways-to-go-all-inclusive-in-hawaii','hawaii-food-budget','hawaii-vs-mexico-caribbean-all-inclusive','islands','families-and-couples','about','contact','corrections','advertising-policy','privacy','accessibility','image-credits']
rows=[page(P/(k+'.page')) for k in order]; page(P/'404.page')
(R/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{u}</loc><lastmod>{d}</lastmod></url>\n' for u,d in rows)+'</urlset>\n'); print(len(rows),'pages')
