import re
"""Build the production site or an offline preview with Python 3.10+."""
from pathlib import Path
from html import escape as esc
from urllib.parse import urlsplit
from xml.sax.saxutils import escape as xml
import os, json, re
from compare import SLUG as COMPARE, comparison, THREAD, pairs_csv
from tracker import SLUG, MAPS, BZ, GALLERY, tracker, projects, csv_text, range_for, latest, history
from local import SUNBIZ, PROFILE, extra, metadata, guide_faq
from guides import topics, guides, links, article, DOOR_GUIDE_SOURCES
from cities import CITY, EXAMPLES

DOCS = Path(__file__).parent/'docs'
# Production targets the Cloudflare custom domain unless the deployment
# supplies its own origin. Explicit preview builds never contact the lead API.
PAGES_ORIGIN = 'https://dejoski.github.io'
PREVIEW = os.getenv('OCS_PREVIEW') == '1'
ORIGIN = '' if PREVIEW else os.getenv('OCS_ORIGIN','https://orlandocityscreening.top').rstrip('/')
LEADS = '' if PREVIEW else os.getenv('OCS_LEADS_URL',ORIGIN+'/api/leads')
if not PREVIEW and not re.fullmatch(r'https://[a-zA-Z0-9.-]+', ORIGIN):
    raise ValueError('Set OCS_ORIGIN to one HTTPS origin without a path.')
if not PREVIEW and (urlsplit(LEADS).scheme != 'https' or not urlsplit(LEADS).hostname):
    raise ValueError('Set OCS_LEADS_URL to the approved HTTPS lead endpoint.')
PREFIX = '/orlando-city-screening' if ORIGIN == PAGES_ORIGIN else ''
BASE_URL = ORIGIN + PREFIX
PHONE='(407) 766-0202'
TEL='tel:+14077660202'
CITIES=['Orlando','Kissimmee','Winter Park','Windermere','Lake Nona','Dr Phillips','Oviedo','Sanford','Winter Garden','Clermont']
def slug(name):
    return name.lower().replace(' ','-')

# Navigation label, photo, summary, homeowner decision, guidance, scope and related service.
services={
'screen-repair':('Pool screen repair','panel','Replace a torn side panel or fix a loose section above the pool.',
'Can I replace just one panel?',
'If the surrounding screen is still tight and flexible, a single damaged section is a good place to start. A clean tear through the mesh usually calls for a new panel. If the mesh has slipped along an edge, the retaining strip, called spline, may also need attention.',
'Count damaged wall and roof panels separately. Mention any torn corners or loose edges and whether a section sits directly over water. A wide photo from the deck can help show access.','rescreening'),
'rescreening':('Pool cage rescreening','pool','Refresh worn mesh across an existing pool enclosure.',
'When is a full rescreen worth it?',
'Look for several sagging panels, frayed corners or mesh that has started splitting in unrelated places. If new holes appear soon after each repair, compare a full rescreen with the cost of replacing another group of panels.',
'Give the approximate length and width of the enclosure, the number of stories and the type of roof. Pricing depends on the surface of the walls and roof, so the pool footprint tells only part of the story.','screen-repair'),
'patio-porch-screening':('Patio & porch screening','patio','Screen in an open porch or replace worn panels around your patio.',
'Is there already a frame?',
'On an open covered patio, the spacing between columns affects the panel layout. Think about which side should open to the yard and how furniture will fit through the door. If the porch already has screens, a damaged panel may be all you need to replace.',
'Count the open bays and give a rough width and height for each. Include the number of doors and any steps, railings or unusual openings that affect access.','lanai-screening'),
'pool-enclosures':('New pool enclosures','cage','See what a new 20 × 30 ft pool cage costs and what to include in your estimate.',
'Where should the enclosure end?',
'Start with the walking paths you use around the water. Leave room to pull out chairs and choose a door location that makes it easy to reach the yard. Consider how the roof will meet the house and which views matter most from inside.',
'Share approximate deck dimensions, whether the pool is already built and any design requirements you have from your HOA. Ask what the estimate includes for site preparation and approvals.','patio-porch-screening'),
'lanai-screening':('Lanai screening','patio','Close in a covered lanai or repair existing mesh while keeping your view.',
'Which openings matter most?',
'Look out from where you normally sit. The position of existing columns and doors determines how the screen can frame that view. When replacing mesh, consider the balance between airflow and a tighter weave for small insects.',
'Describe the current openings, which panels need work and whether pets use the space. Mention any gaps under the door separately from tears in the mesh.','patio-porch-screening'),
'storm-damage-screen-repair':('Storm damage screen repair','panel','Identify damaged sections and describe what changed after a storm.',
'Is the damage limited to the screen?',
'Loose or missing mesh is different from a bent rail, a shifting post or a roof that has changed shape. Flag visible frame damage in the request so the scope can be reviewed before planning a panel repair.',
'From the ground, note which sides were affected, whether panels are missing and whether the door still closes. Leave inaccessible sections to the crew.','screen-repair')
}
photos={'pool':'A sunlit pool beneath a bronze screen enclosure','cage':'A screened pool viewed from the garden','patio':'A covered porch screened against the garden','panel':'A roller pressing spline into the screen frame'}
paths={'phone':'M22 16.9v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-17.7-17.7A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.89.69 2.79a2 2 0 0 1-.45 2.11L8.1 9.9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.33 1.84.57 2.8.69A2 2 0 0 1 22 16.9Z',
'pin':'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
'menu':'M3 5h18M3 12h18M3 19h18','down':'m6 9 6 6 6-6',
'plus':'M5 12H19M12 5V19','check':'m4 12 5 5 11-11','close':'M5 5l14 14M5 19 19 5',
'doc':'M9 5H5V22H19V5H15M9 3H15V7H9ZM8 12H16M8 16H13'}
def icon(k):
    return f'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{paths[k]}"/></svg>'
mark='''<svg viewBox="0 0 66 54" width="62" height="51" aria-hidden="true"><circle cx="43" cy="16" r="12" fill="#60e1e7"/><g stroke="currentColor" stroke-width="3.2" fill="none" stroke-linejoin="round"><path d="M3 43V19L23 5 63 17V43M3 19H43L63 17M23 5 43 19V42M23 19V41M3 31H43L63 29M53 18V41"/><path stroke="#008695" d="M2 44Q10 40 18 44T34 44T50 44T65 44M2 51Q10 47 18 51T34 51T50 51T65 51"/></g></svg>'''
brand=f'<a class="brand" href="@/" aria-label="Orlando City Screening home">{mark}<span>Orlando City<small>SCREENING</small></span></a>'
def call(where,label=PHONE):
    return f'<a class="call" aria-label="Call Orlando City Screening at {PHONE}" data-placement="{where}" href="{TEL}">{icon("phone")}{label}</a>'
def service_links():
    return ''.join(f'<a href="@/{k}/">{esc(v[0])}</a>' for k,v in services.items())
def header(city=False):
    return f'''<a class="skip" href="#main">Skip to content</a><header><div class="wrap bar">{brand}
    <nav id="menu" aria-label="Primary"><details class="dropdown"><summary>Services {icon('down')}</summary><div>{service_links()}<a href="@/projects/">Projects &amp; reviews</a><a href="@/pool-screen-price-tracker/">Panel price tracker</a><a href="@/#services">All services</a></div></details>
    {'' if city else '<a href="#planner">Project planner</a><a href="#faq">FAQs</a>'}<a class="mobile-estimate" href="#estimate">Free estimate</a></nav>
    {call('header')}<a class="btn primary headquote" href="#estimate">Free estimate</a>
    <button id="toggle" aria-expanded="false" aria-controls="menu" aria-label="Menu">{icon("menu")}{icon("close")}</button></div></header>'''
def hero(key):
    if key==COMPARE:
        return '<div class="wrap guidehead"><div class="eyebrow"><a href="@/">Home</a> <span class="slash">/</span> Guides</div><a class="textlink" href="@/pool-screen-price-tracker/">Price tracker</a></div>'
    if key in (SLUG,'projects'):
        return f'''<div class="wrap guidehead"><div class="eyebrow"><a href="@/">Home</a> <span class="slash">/</span> {"Price tracker" if key==SLUG else "Projects"}</div><a class="textlink" href="{"@/projects/" if key==SLUG else "@/pool-screen-price-tracker/"}">{"Projects" if key==SLUG else "Price tracker"}</a></div>'''

    if key in guides:
        label,current,summary,_=guides[key]
        heading=esc(label)
        tag='<a href="@/">Home</a> <span class="slash">/</span> Guides'
    elif key:
        label,current,summary=services[key][:3]
        heading=esc(label)+' in Orlando'
        tag='<a href="@/">Home</a> <span class="slash">/</span> Services'
    else:
        current='pool'
        heading='Pool screen repair <br>&amp; enclosures <br>in Orlando'
        tag=icon('pin')+' Orlando, FL <i></i> Free estimates'
        summary='From a single torn panel to a brand-new pool enclosure, get a free estimate for your pool, patio or porch.'
    order=[current]+[p for p in ('pool','cage','patio','panel') if p!=current]
    if key=='screen-repair':
        summary='One torn roof panel or a few loose screens? Check the cost by panel, then request a free estimate.'
    if key=='rescreening':
        summary='Compare full rescreen costs by cage size and see what changes when the frame or fasteners need work.'
    controls=''.join(f'<button aria-pressed="{str(i==0).lower()}" aria-label="Show {esc(photos[p])}" data-image="@/assets/{p}.webp"><img src="@/assets/{p}-small.webp" alt="" width="160" height="107"></button>' for i,p in enumerate(order))
    return f'''<section class="hero {'sub' if key else ''}"><img id="scene" fetchpriority="high" src="@/assets/{current}.webp" alt="{photos[current]}" width="{1536 if current=='pool' else 1360}" height="{1024 if current=='pool' else 907}"><div class="wrap stage">
    <div class="intro"><div class="eyebrow">{tag}</div><h1>{heading}</h1><p>{esc(summary)}</p>
    <div class="actions"><a class="btn bright" href="#estimate">Get a free estimate</a>{call('hero')}</div></div>
    <div class="gallery" role="group" aria-label="Screening examples">{controls}</div></div></section>'''
def cards():
    from tracker import day
    quick=f'''<div class="wrap more" id="quick-check"><a href="@/screen-repair/#panel-cost">One roof panel · {range_for([0,0,1])}</a><a href="@/rescreening/#by-size">Full rescreen costs by size</a><a href="@/orlando-pool-screen-companies/">Compare repair quotes</a></div><p class="wrap worklink">Roof panel example includes visit minimums from {len(latest['rates'])} other providers on {day(latest)}. <a class="textlink" href="@/pool-screen-price-tracker/">See the rate sheets</a>. Request a separate estimate from Orlando City Screening.</p>'''
    links=''.join(f'''<a class="tile" href="@/{k}/"><div><img loading="lazy" alt="{esc(services[k][0])}" width="620" height="413" src="@/assets/{services[k][1]}-card.webp"></div>
    <h3>{esc(services[k][0])}</h3><p>{esc(services[k][2])}</p></a>''' for k in list(services)[:4])
    return quick+f'''<section class="wrap pad" id="services"><div class="kicker">Our services</div><div class="sectiontitle"><h2>What do you need screened?</h2><a href="@/pool-screen-price-tracker/">Compare panel prices</a></div>
    <div class="cards">{links}</div><div class="more"><a href="@/pool-screen-price-tracker/">Pool screen price tracker</a><a href="@/projects/">Project photos &amp; reviews</a> <a href="@/lanai-screening/">Lanai screening</a><a href="@/storm-damage-screen-repair/">Storm damage repair</a></div></section>'''
def guide(k):
    title,img,_,question,answer,scope,related=services[k]
    return f'''<section class="wrap pad pair guide"><div><div class="kicker">Planning your project</div><h2>{question}</h2><p>{answer}</p></div><div><h3>What to include in your estimate request</h3><p>{scope}</p><a href="@/{related}/">Explore {esc(services[related][0].lower())}</a></div></section>'''
def planner():
    return f'''<section class="plan" id="planner"><div class="wrap pad pair">
    <div><div class="kicker">Project planner</div><h2>Repair or rescreen?</h2>
    <p>Tell us what you see. Get a recommendation before you share any contact details.</p>
    <div class="choices"><button data-pick="screen-repair" aria-pressed="true">One or two tears</button><button data-pick="rescreening" aria-pressed="false">Worn mesh all over</button><button data-pick="patio-porch-screening" aria-pressed="false">Open patio or porch</button><button data-pick="pool-enclosures" aria-pressed="false">No pool enclosure yet</button><button data-pick="lanai-screening" aria-pressed="false">Lanai screening</button><button data-pick="storm-damage-screen-repair" aria-pressed="false">Storm damage</button></div></div>
    <div class="advice" aria-live="polite"><small>Suggested service</small><h3 id="recommend">Pool screen repair</h3>
    <p id="explain">If the rest of the mesh is tight and intact, ask about replacing only the damaged sections. Count roof and side panels separately.</p><a class="textlink" id="use" href="#estimate">Use this for my estimate</a></div>
    </div></section>'''
def faq_qa(key):
    qa=[('How much does pool screen repair cost in Orlando?', f'One standard side panel works out to {range_for([0,1,0])} across {len(latest["rates"])} independent price lists with minimums included. See the <a href="@/screen-repair/#panel-cost">price comparison and sources</a> for roof panels and larger jobs. Request a free estimate for Orlando City Screening pricing.'),
        ('Can you replace just one screen panel?', 'Yes. When the surrounding mesh and frame are in good condition, a <a href="@/screen-repair/">panel repair</a> can be enough. If the mesh is brittle in several places, compare it with a <a href="@/rescreening/">full rescreen</a>.'),
        ('Do I need exact measurements?', 'No. Start with your city, the type of screen and what you can see from the ground. Rough dimensions are useful if you already have them.'),
        ('Can I request an estimate outside Orlando?', 'Include your city in the estimate request or call to confirm coverage for your address before arranging a visit.')]
    if key in topics: qa=topics[key]
    if key in guides: qa=guide_faq[key]
    return qa
def faq(key):
    qa=faq_qa(key)
    return '<section id="faq" class="wrap pad pair"><div><div class="kicker">FAQs</div><h2>Before you call</h2></div><div>'+''.join(f'<details><summary>{q}{icon("plus")}</summary><p>{a}</p></details>' for q,a in qa)+'</div></section>'
def estimate(key):
    options=''.join(f'<option value="{k}" {"selected" if k==key else ""}>{esc(v[0])}</option>' for k,v in services.items())
    return f'''<section id="estimate"><div class="wrap pad pair"><div><div class="kicker">Free estimates</div><h2>Tell us about<br>your project.</h2>
    <p>Prefer to talk it through? Call us directly.</p>{call('estimate')}</div>
    <form id="lead-form" method="post" data-endpoint="{esc(LEADS)}" data-origin="{esc(ORIGIN)}" data-prefix="{PREFIX}">
    <label>Service<select name="service"><option value="">Help me decide</option>{options}</select></label>
    <div class="row"><label>Your name<input name="name" autocomplete="name" required minlength="2" maxlength="90"></label><label>Phone number<input name="phone" type="tel" autocomplete="tel" required maxlength="24"></label></div>
    <label>City<input name="city" autocomplete="address-level2" required maxlength="90"></label>
    <label>Project details <span>(optional)</span><textarea name="message" rows="3" maxlength="900" placeholder="For example, two torn roof panels above the pool"></textarea></label>
    <input type="text" hidden tabindex="-1" name="website" autocomplete="off">
    <p class="fine">{'The site manager receives your details to follow up about an Orlando City Screening estimate. We count visits by approximate service area, form activity and phone taps to understand how people find us. By requesting a callback, you agree to be contacted about your project.' if LEADS else 'Preview only. Review your request here without sending any details.'}</p>
    <button class="btn primary" type="submit" disabled>{'Request a callback' if LEADS else 'Review my request'}</button><p id="status" role="status" tabindex="-1"></p><noscript>Please call for an estimate.</noscript>
    </form></div></section>'''
def footer(city=False):
    return f'''<footer class="wrap">{brand}<div><a href="@/#company">Company</a><a href="@/#areas">Area guides</a><a href="@/#services">Services</a>{'' if city else '<a href="#planner">Project planner</a><a href="#faq">FAQs</a>'}</div>{call('footer')}
    <small>Orlando City Screening LLC · Orlando, Florida</small><small>Illustrative images generated for this site.</small></footer>'''
def write(path,body):
    file=DOCS/path.strip('/')/'index.html'
    file.parent.mkdir(parents=True,exist_ok=True)
    root='../'*len(file.parent.relative_to(DOCS).parts) or './'
    file.write_text(body.replace('@/',root),encoding='utf8')
def related_examples(key):
    if key not in EXAMPLES: return ''
    links=[]
    for city,caption in EXAMPLES[key]:
        assert city in CITY and city in CITIES
        label=city.replace('Dr Phillips','Dr. Phillips')
        links.append(f'<li><a href="@/locations/{slug(city)}/">{esc(label)} <span>· {esc(caption)}</span></a></li>')
    return f'<aside class="wrap local-cases" aria-label="Local examples"><div class="kicker">Local examples</div><ul>{"".join(links)}</ul></aside>'

def render(key=''):
    path=f'/{key}/' if key else '/'
    subject=guides[key][0] if key in guides else services[key][0] if key else 'Pool screen repair & enclosures'
    target=guides[key][3] if key in guides else key
    title,desc=map(esc,metadata[key])
    canonical=f'<link rel="canonical" href="{BASE_URL}{path}">' if ORIGIN else '<meta name="robots" content="noindex">'
    business={'@context':'https://schema.org','@type':'Organization','sameAs':[SUNBIZ,PROFILE,MAPS,BZ],'identifier':'L15000181778','name':'Orlando City Screening LLC','telephone':'+14077660202','areaServed':'Orlando, FL'}
    if ORIGIN: business['url']=BASE_URL+'/'
    if ORIGIN:
        business['@id']=BASE_URL+'/#business'
        if key in guides:
            business={'@context':'https://schema.org','@type':'CollectionPage' if key=='projects' else 'WebPage','name':subject,'url':BASE_URL+path,'publisher':business}
            if key==SLUG:
                business['mainEntity']={'@type':'Dataset','name':'Orlando pool screen repair panel prices','description':metadata[key][1],'url':BASE_URL+path,'datePublished':history[0]['date'],'variableMeasured':['Lower panel rate (USD)','Side panel rate (USD)','Roof panel rate (USD)','Visit minimum (USD)','Quote-only threshold (total panels)'],'measurementTechnique':'Public price schedules checked by date. Apply each provider’s eligible minimum once per visit and exclude quote-only scopes from numerical ranges.','dateModified':latest['date'],'temporalCoverage':history[0]['date']+'/'+latest['date'],'spatialCoverage':'Central Florida','creator':{'@type':'Organization','name':'Orlando City Screening website'},'license':'https://creativecommons.org/licenses/by/4.0/','citation':[r['url'] for r in latest['rates']],'distribution':{'@type':'DataDownload','encodingFormat':'text/csv','contentUrl':BASE_URL+'/assets/orlando-panel-prices.csv'}}
            if key=='repair-or-rescreen':
                from repair import dataset
                business['mainEntity']=dataset(BASE_URL)
                business['citation']=[r['url'] for r in latest['rates']]
            if key=='projects':business['citation']=[GALLERY,BZ,THREAD]
            if key==COMPARE:business['citation']=[r['url'] for r in latest['rates']]
            if key=='screen-door-repair':business['citation']=[url for _,url in DOOR_GUIDE_SOURCES]
        elif key:
            business={'@context':'https://schema.org','@type':'Service','serviceType':subject,'areaServed':'Orlando, FL','url':BASE_URL+path,'provider':business}
    if ORIGIN and key:
        crumb={'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[
          {'@type':'ListItem','position':1,'name':'Home','item':BASE_URL+'/'},
          {'@type':'ListItem','position':2,'name':subject,'item':BASE_URL+path}]}
        business=[business,crumb]
    if ORIGIN:
        plain=lambda s: re.sub(r'<[^>]+>','',s).replace('@/','/')
        faqnode={'@context':'https://schema.org','@type':'FAQPage','mainEntity':[{'@type':'Question','name':plain(q),'acceptedAnswer':{'@type':'Answer','text':plain(a)}} for q,a in faq_qa(key)]}
        business=business+[faqnode] if isinstance(business,list) else [business,faqnode]
    if key==SLUG:
        body=tracker()
    elif key==COMPARE:
        body=comparison()
    elif key=='projects':
        body=projects(THREAD)
    elif key=='screen-door-repair':
        body=article(key)
    else:
        body=article(key) if key in guides else guide(key) if key else cards()
        if key in ('screen-repair','rescreening'):
            body=extra(key)+body
        else:
            body+=extra(key)
        if key in guides:
            body+=f'<div class="wrap more"><a href="@/{target}/">Explore {esc(services[target][0].lower())}</a></div>'
        if key in ('rescreening','pool-enclosures','patio-porch-screening'):
            album='rescreen-project' if key=='rescreening' else 'porch-project'
            label='Full rescreen and fastener replacement' if key=='rescreening' else 'Covered porch and enclosure rebuild'
            body+=f'<p class="wrap worklink">Related project · <a class="textlink" href="@/projects/#{album}">{label}</a></p>'
    if key=='pool-enclosures':
        from local import enclosure_cost
        body=enclosure_cost()+body
    if key=='repair-or-rescreen':
        from local import repair_choice
        body=repair_choice()+body
    from evidence import enhance
    body=enhance(key,body)
    if not key: body+=areas()
    body+=related_examples(key)
    body+=links(key)
    script_version=12 if key=='repair-or-rescreen' else 10
    addon='<script defer src="@/assets/prices.js?v=3"></script>' if key==SLUG else ''
    if key=='pool-screen-cost':
        addon='<link rel="stylesheet" href="@/assets/rescreen.css?v=1"><script defer src="@/assets/rescreen.js?v=1"></script>'
    if key==COMPARE:
        addon='<link rel="stylesheet" href="@/assets/bids.css?v=3"><script defer src="@/assets/bids.js?v=3"></script>'
    if key=='repair-or-rescreen':
        addon='<link rel="stylesheet" href="@/assets/repair.css?v=2"><script defer src="@/assets/repair.js?v=2"></script>'
    head_html,hero_html=header(),hero(key)
    if key=='repair-or-rescreen':
        hero_html=hero_html.replace('href="#estimate">Get a free estimate','href="#calc">Compare my costs')
    if key=='pool-screen-cost':
        hero_html=hero_html.replace('href="#estimate">Get a free estimate','href="#calc">Calculate my cost')
    if key=='screen-door-repair':
        head_html=head_html.replace('href="#estimate"','href="@/screen-repair/#estimate"')
        hero_html=hero_html.replace('href="#estimate"','href="@/screen-repair/#estimate"')
    write(path, f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#111111"><meta name="color-scheme" content="dark"><meta name="darkreader-lock">
<title>{title}</title><meta name="description" content="{desc}">{canonical}
<link rel="icon" type="image/svg+xml" href="@/assets/mark.svg">
<link rel="preload" href="@/assets/700.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="@/assets/site.css?v=9"><script defer src="@/assets/site.js?v={script_version}"></script>{addon}
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:type" content="website">
<meta property="og:url" content="{BASE_URL}{path}"><meta property="og:image" content="{BASE_URL}/assets/{guides[key][1] if key in guides else services[key][1] if key else 'pool'}.webp">
<script type="application/ld+json">{json.dumps(business)}</script></head>
<body data-route="{path}">{head_html}<main id="main">{hero_html}{body}{planner()}{faq(key)}{estimate(target)}</main>{footer()}</body></html>''')

def render_city(city):
    from tracker import day
    topic,intro,planning,sources,scenario,case,counts,related=CITY[city]
    path=f'/locations/{slug(city)}/'
    display=city.replace('Dr Phillips','Dr. Phillips')
    label='Pool screen repair'
    title=f'Pool Screen Repair in {display}, FL | Orlando City Screening'
    canonical=f'<link rel="canonical" href="{BASE_URL}{path}">' if ORIGIN else '<meta name="robots" content="noindex">'
    business={'@context':'https://schema.org','@type':'WebPage','name':title,'description':intro,
        'citation':[s[1] for s in sources], 'about':{'@type':'Place','name':display+', Florida'}}
    if ORIGIN:
        business.update(url=BASE_URL+path,publisher={'@id':BASE_URL+'/#business','@type':'Organization','name':'Orlando City Screening LLC','url':BASE_URL+'/'})
        business=[business,{'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[
          {'@type':'ListItem','position':1,'name':'Home','item':BASE_URL+'/'},
          {'@type':'ListItem','position':2,'name':display,'item':BASE_URL+path}]}]
    img=services[related][1] if related in services else guides[related][1]
    hero_html=f"""<section class="hero sub"><img id="scene" fetchpriority="high" src="@/assets/{img}.webp" alt="{photos[img]}" width="{1536 if img=='pool' else 1360}" height="{1024 if img=='pool' else 907}"><div class="wrap stage">
    <div class="intro"><div class="eyebrow"><a href="@/#areas">Area guides</a> <span class="slash">/</span> Florida</div><h1>{label} in {display}</h1><p>{esc(intro)}</p>
    <div class="actions"><a class="btn bright" href="#estimate">Get a free estimate</a>{call('hero')}</div></div></div></section>"""
    links=''.join(f'<a href="@/{k}/">{esc(v[0])}</a>' for k,v in services.items())
    resources=' · '.join(f'<a href="{esc(href)}">{esc(name)}</a>' for name,href in sources)
    detail=services[related][0] if related in services else guides[related][0]
    mix=' + '.join(f'{n} {part}' for n,part in zip(counts,['lower','side','roof']) if n)
    scope=', '.join(f'{n} {part} panel{"s" if n>1 else ""}' for n,part in zip(counts,['lower','side','roof']) if n)
    sample='-'.join(map(str,counts))
    body=f"""<section class="wrap pad pair guide"><div><div class="kicker">{display} · Project notes</div>
    <h2>{esc(scenario)}</h2><p>{esc(case)}</p><p><a href="@/{related}/">{esc(detail)}</a></p></div>
    <div class="advice"><small>One visit · {mix}</small><h3>{range_for(counts)}</h3>
    <p>Example based on {len(latest['rates'])} Central Florida providers’ published panel rates on {day(latest)}, including applicable minimums. Some are starting prices. Orlando City Screening quotes separately.</p>
    <p><a href="@/pool-screen-price-tracker/#compare-{latest['date']}-{sample}">See the calculations or change the counts</a></p>
    <a class="use-panels" id="use-panels" href="#estimate" data-scope="{esc(scope)}">Use these panel counts in my estimate</a></div></section>
    <section class="wrap pad pair guide insight"><div><div class="kicker">Local records</div><h2>{esc(topic)}</h2>
    <p>{esc(planning)}</p><p>{resources}</p></div><div><h3>Request a site-specific estimate</h3>
    <p>Tell us the city and what needs work. Call to confirm availability for your address or <a href="#estimate">request a callback</a>. Check any proposed structural changes with the office that covers your property.</p>
    <div class="more">{links}</div></div></section>"""
    form=estimate('screen-repair').replace('name="city"',f'name="city" value="{esc(city)}"')
    write(path, f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#111111"><meta name="color-scheme" content="dark"><meta name="darkreader-lock">
<title>{esc(title)}</title><meta name="description" content="{esc(intro)}">{canonical}
<link rel="icon" type="image/svg+xml" href="@/assets/mark.svg">
<link rel="preload" href="@/assets/700.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="@/assets/site.css?v=9"><script defer src="@/assets/site.js?v=10"></script>
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(intro)}"><meta property="og:type" content="website">
<meta property="og:url" content="{BASE_URL}{path}"><meta property="og:image" content="{BASE_URL}/assets/{img}.webp">
<script type="application/ld+json">{json.dumps(business)}</script></head>
<body data-route="{path}">{header(city=True)}<main id="main">{hero_html}{body}{form}</main>{footer(city=True)}</body></html>""")
    # The Worker serves a permanent redirect. Keep the equivalent fallback on static previews.
    for k,v in services.items():
        dest=f'@/{k}/?area={slug(city)}'
        write(path+k+'/',f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url={dest}"><title>{esc(v[0])}</title></head><body><a href="{dest}">{esc(v[0])}</a></body></html>')

def areas():
    links=''.join(f'<a href="@/locations/{slug(city)}/">{city.replace("Dr Phillips","Dr. Phillips")}</a>' for city in CITIES)
    return f'<section class="wrap pad guide insight" id="areas"><div class="kicker">Central Florida</div><h2>Plan a repair near you</h2><p>Choose your area for a local project example, panel costs and public records. Call to confirm availability at your address.</p><div class="more">{links}</div></section>'

if __name__=='__main__':
    (DOCS/'assets').mkdir(parents=True,exist_ok=True)
    (DOCS/'assets/mark.svg').write_text(mark.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" color="#0a2c42" '))
    from repair import layouts_csv, comparison_graphic
    (DOCS/'assets/orlando-pool-cage-wall-layouts.svg').write_text(comparison_graphic())
    (DOCS/'assets/orlando-rescreen-layouts.csv').write_text(layouts_csv())
    (DOCS/"assets/orlando-panel-prices.csv").write_text(csv_text())
    (DOCS/'assets/orlando-repair-visits.csv').write_text(pairs_csv())
    render()
    for key in [*services,*guides]: render(key)
    for city in CITIES:
        render_city(city)
    urls=(['/']+[f'/{k}/' for k in [*services,*guides]]+[f'/locations/{slug(c)}/' for c in CITIES]) if ORIGIN else []
    sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    sm+=''.join(f'<url><loc>{xml(BASE_URL+u)}</loc></url>\n' for u in urls)+'</urlset>\n'
    (DOCS/'sitemap.xml').write_text(sm)
    import hashlib
    manifest={u:hashlib.sha256((DOCS/u.lstrip('/')/'index.html').read_bytes()).hexdigest() for u in urls}
    (DOCS/'assets'/'public-pages.json').write_text(json.dumps(manifest,sort_keys=True))
    (DOCS/'robots.txt').write_text('User-agent: *\nAllow: /\n'+(f'Sitemap: {BASE_URL}/sitemap.xml\n' if ORIGIN else ''))
