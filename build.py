"""Build the Pages site with only the Python standard library. Preview is the default."""
from pathlib import Path
from html import escape as esc
from urllib.parse import urlsplit
from xml.sax.saxutils import escape as xml
import os, json, re

DOCS = Path(__file__).parent/'docs'
ORIGIN = os.getenv('OCS_ORIGIN','').rstrip('/')
LEADS = os.getenv('OCS_LEADS_URL','')
if ORIGIN and not re.fullmatch(r'https://[a-zA-Z0-9.-]+', ORIGIN):
    raise ValueError('Set OCS_ORIGIN to one HTTPS origin without a path.')
if LEADS and (not ORIGIN or urlsplit(LEADS).scheme != 'https' or not urlsplit(LEADS).hostname):
    raise ValueError('Set both OCS_ORIGIN and the approved HTTPS lead endpoint.')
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
'pool-enclosures':('New pool enclosures','cage','Plan a screened space around your pool, deck and seating area.',
'Where should the enclosure end?',
'Start with the walking paths you use around the water. Leave room to pull out chairs and choose a door location that makes it easy to reach the yard. Consider how the roof will meet the house and which views matter most from inside.',
'Share approximate deck dimensions, whether the pool is already built and any design requirements you have from your HOA. Ask what the estimate includes for site preparation and approvals.','patio-porch-screening'),
'lanai-screening':('Lanai screening','patio','Close in a covered lanai or repair existing mesh while keeping your view.',
'Which openings matter most?',
'Look out from where you normally sit. The position of existing columns and doors determines how the screen can frame that view. When replacing mesh, consider the balance between airflow and a tighter weave for small insects.',
'Describe the current openings, which panels need work and whether pets use the space. Mention any gaps under the door separately from tears in the mesh.','patio-porch-screening'),
'storm-damage-screen-repair':('Storm damage screen repair','panel','A storm can pull mesh out of its track or tear through a roof panel. Tell us which sections came loose.',
'Is the damage limited to the screen?',
'Loose or missing mesh is different from a bent rail, a shifting post or a roof that has changed shape. Flag visible frame damage in the request so the scope can be reviewed before planning a panel repair.',
'From the ground, note which sides were affected, whether panels are missing and whether the door still closes. Leave inaccessible sections to the crew.','screen-repair')
}
photos={
    'sunroom':('Pool enclosure','A screened pool with palms and two sun loungers on the deck'),
    'panel':('Screen repair','A spline roller pressing screen into a bronze frame'),
    'patio':('Patio screening','A screened porch with two wicker chairs overlooking a garden'),
    'cage':('New enclosure','A pool enclosure seen from the lawn'),
    'pool':('Pool cage rescreening','A pool cage with a peaked roof and views across the yard')
}
paths={
'phone':'M22 16.9v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-17.7-17.7A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.89.69 2.79a2 2 0 0 1-.45 2.11L8.1 9.9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.33 1.84.57 2.8.69A2 2 0 0 1 22 16.9Z',
'pin':'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
'menu':'M3 6H21M3 12H21M3 18H21','down':'m6 9 6 6 6-6',
'plus':'M5 12H19M12 5V19','check':'m4 12 5 5 11-11','close':'M5 5l14 14M5 19 19 5',
'prev':'m14 6-6 6 6 6','next':'m10 6 6 6-6 6',
'photos':'M6 3H21V18H6ZM3 7H2V22H17V21M6 15l5-5 4 4 2-2 4 4M17 7a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
'doc':'M8 4H4V22H20V4H16M8 2H16V6H8ZM8 11H16M8 16H14'}
def icon(k):
    return f'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{paths[k]}"/></svg>'

# A mansard screen enclosure, the Florida sun and the pool beneath it.
mark='''<svg viewBox="0 0 72 60" width="66" height="55" aria-hidden="true">
<circle cx="45" cy="20" r="16" fill="#ffbf43"/>
<g stroke="currentColor" stroke-width="3.3" fill="none" stroke-linejoin="round">
<path d="M3 42V25L16 10H51L69 25V42M3 25H69M24 25L30 10M47 25L42 10M24 25V43M47 25V43M3 35H69"/>
<path d="M2 47Q10 42 19 47T36 47T53 47T70 47M2 55Q10 50 19 55T36 55T53 55T70 55" stroke-width="3.7"/></g></svg>'''
brand=f'<a class="brand" href="@/" aria-label="Orlando City Screening home">{mark}<span>Orlando City<small>Screening</small></span></a>'
def call(where,label=PHONE):
    return f'<a class="call" aria-label="Call Orlando City Screening at {PHONE}" data-placement="{where}" href="{TEL}">{icon("phone")}<span>{label}</span></a>'
def service_links():
    return ''.join(f'<a href="@/{k}/">{esc(v[0])}</a>' for k,v in services.items())
def header():
    return f'''<a class="skip" href="#main">Skip to content</a><header><div class="wrap bar">{brand}
    <nav id="menu" aria-label="Primary"><details class="dropdown"><summary>Services {icon('down')}</summary><div>{service_links()}</div></details>
    <a href="#planner">Project guide</a><button type="button" data-show>Gallery</button><a href="#faq">FAQs</a><a class="mobilequote" href="#estimate">Free estimate</a></nav>
    {call('header')}<a class="btn primary headquote" href="#estimate">Free estimate</a>
    <button id="toggle" aria-expanded="false" aria-controls="menu" aria-label="Menu">{icon("menu")}{icon("close")}</button></div></header>'''

def controls():
    return f'<div class="controls"><button aria-label="Previous image" data-move="-1">{icon("prev")}</button><button aria-label="Next image" data-move="1">{icon("next")}</button></div>'
def gallery(img):
    name,alt=photos[img]
    order=[img]+[p for p in photos if p!=img]
    thumbs=''.join(f'''<button aria-pressed="{str(p==img).lower()}" aria-label="Show {esc(photos[p][0].lower())}" data-title="{esc(photos[p][0])}" data-alt="{esc(photos[p][1])}" data-image="@/assets/{p}.webp"><img loading="lazy" alt="" src="@/assets/{p}-small.webp"></button>''' for p in order)
    return f'''<div class="showcase" aria-label="Screening examples" role="region" aria-roledescription="carousel">
    <button class="full" data-show aria-label="Enlarge image"><img id="scene" fetchpriority="high" src="@/assets/{img}.webp" alt="{esc(alt)}"></button>
    <div class="rail"><button class="count" data-show>{icon("photos")}<span>View gallery</span></button>{controls()}</div>
    <span id="position" aria-live="polite" class="sr">{name}, 1 of {len(order)}</span></div>
    <dialog id="lightbox" aria-label="Screening gallery">
    <div class="dialogHead"><b id="photo-title">{name}</b><button id="dismiss" aria-label="Close gallery">{icon('close')}</button></div>
    <div class="lightPhoto"><img id="large" alt="{alt}">{controls()}</div>
    <div class="gallery" role="group" aria-label="All images">{thumbs}</div>
    <small>Illustrations generated to show different screening options.</small></dialog>'''
def hero(key):
    if key:
        label,img,summary=services[key][:3]
        heading=esc(label)+' <em>in Orlando.</em>'
        tag='<a href="@/">Home</a><span></span><a href="@/#services">Services</a>'
    else:
        img='sunroom'
        heading='Pool screen <br>repair &amp; <br><em>rescreening.</em>'
        tag=icon('pin')+' Orlando, Florida <span></span> Since 2015'
        summary='We replace torn panels, rescreen entire pool cages and enclose patios and lanais across Orlando.'
    return f'''<section class="hero wrap {'sub' if key else ''}"><div class="intro">
    <div class="location">{tag}</div><h1>{heading}</h1><p>{esc(summary)}</p>
    <div class="actions"><a class="btn sun" href="#estimate">Get a free estimate</a>{call('hero')}</div></div>
    {gallery(img)}</section>'''

# Each line drawing corresponds to a distinct type of structure.
def drawing(k):
    art={
    'screen-repair':"""<path d="M7 44V7h38v15M7 15h38M15 44V15M7 44H26M21 15V36M27 15V30M33 15V25M15 21H38M15 27H32M15 33H26M15 39H22"/>
    <circle cx="39" cy="30" r="7"/><path d="M39 33v-3l-6 7M33 34l3 3-13 13-4-4 12-12Z"/>""",
    'rescreening':"""<path d="M3 37V20L13 9H43L53 20V37M3 20H53M20 36V20L23 9M36 36V20L33 9M3 30H53"/>
    <path d="M3 41q6-4 12 0t13 0 13 0 12 0M3 48q6-4 12 0t13 0 13 0 12 0"/>""",
    'patio-porch-screening':"""<path d="M3 19 28 5l25 14M7 18v29h42V18M7 22H49M14 22V47M42 22V47M18 22V34M38 22V34M28 22V33"/>
    <path d="M21 39h14v5H21zM21 39v-3a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M18 38l3 6v3M38 38l-3 6v3"/>""",
    'pool-enclosures':"""<path d="M3 42V21L20 8l33 7V39l-18 8H3ZM3 21h32l18-6M20 8l15 13V47M19 21V47M3 33H35L53 27M44 18V43"/>
    <path d="M8 42V25H15V42M11 34v1"/>"""
    }
    return f'<svg aria-hidden="true" width="54" height="54" viewBox="0 0 56 56" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">{art[k]}</svg>'
def directory():
    data=[('screen-repair','Screen repair','Torn or loose panels'),('rescreening','Rescreening','Full pool cages'),('patio-porch-screening','Patios & porches','Lanais and covered spaces'),('pool-enclosures','Pool enclosures','New screen structures')]
    links=''.join(f'<a href="@/{k}/">{drawing(k)}<span><b>{esc(title)}</b><small>{subtitle}</small></span></a>' for k,title,subtitle in data)
    return f'<nav aria-label="Screening services" class="directory" id="services"><div class="wrap strip">{links}</div></nav>'

def guide(k):
    title,img,_,question,answer,scope,related=services[k]
    return f'''<section id="planning" class="wrap pad pair guide"><div><div class="kicker">Planning your project</div><h2>{question}</h2><p>{answer}</p></div><div><h3>What to tell us</h3><p>{scope}</p><a class="textlink" href="@/{related}/">Explore {esc(services[related][0].lower())}</a></div></section>'''

def planner(key):
    situations={'screen-repair':'One or two torn panels','rescreening':'Brittle or sagging mesh','patio-porch-screening':'An open porch or patio','pool-enclosures':'A pool without a cage','lanai-screening':'A lanai with gaps','storm-damage-screen-repair':'Damage after a storm'}
    options=''.join(f'<option value="{k}" {"selected" if k==key else ""}>{v}</option>' for k,v in situations.items())
    picks=''.join(f'''<button data-pick="{k}" data-path="@/{k}/" data-photo="@/assets/{services[k][1]}-card.webp" aria-pressed="{str((key or 'screen-repair')==k).lower()}"><i>{icon('check')}</i>{v}</button>''' for k,v in situations.items())
    return f'''<section class="wrap pad pair plan" id="planner"><div>
    <div class="kicker">Project guide</div><h2>What do you see?</h2>
    <p class="pick-help">Pick the closest match to see which service to ask for.</p>
    <select id="mobile-guide" aria-label="What needs attention?">{options}</select>
    <div class="choices" role="group" aria-label="What needs attention?">{picks}</div></div>
    <div class="advice"><img id="guide-image" loading="lazy" src="@/assets/{services[key or 'screen-repair'][1]}-card.webp" alt="">
    <div aria-live="polite"><h3 id="recommend">Pool screen repair</h3>
    <p id="explain">If the rest of the mesh is tight, ask about replacing only the damaged sections. Count roof and side panels separately.</p></div>
    <div class="suggest"><a class="btn primary" id="use" href="#estimate">Start my estimate</a><a class="textlink" id="learn" href="@/screen-repair/">Service details</a></div>
    </div></section>'''
specific={
    'screen-repair':[
        ('Is the mesh torn or just loose at the edge?', 'If the edge has slipped out of its channel, the strip that holds it in place may have failed. A split through the middle of the mesh usually means the panel needs new screen.'),
        ('What makes a roof panel different?', 'A section above water can be harder to reach than a side wall. Count wall and roof panels separately, and mention any sections directly above the pool.')],
    'rescreening':[
        ('Does rescreening replace the aluminum frame?', 'A rescreen replaces mesh on the existing frame. Mention bent rails, loose posts or doors that no longer close so those can be considered separately.'),
        ('Why ask about the roof shape?', 'A tall peaked roof and a low flat roof can cover the same deck while needing different amounts of mesh and different access. A wide view of the enclosure helps explain the layout.')],
    'patio-porch-screening':[
        ('Can an open covered porch be screened in?', 'The layout depends on the existing roof and posts. Tell us how many open sides there are and which opening you use to reach the yard.'),
        ('Where should a screen door go?', 'Consider the path from the house to the yard, furniture and any steps. Include the width you need for furniture or equipment that goes through the doorway.')],
    'pool-enclosures':[
        ('Should I measure the pool or the deck?', 'Start with the full area you want screened, including the deck and seating. A pool measurement alone leaves out the space between the water and the walls.'),
        ('What should I have ready for a new enclosure?', 'A rough layout of the deck, the pool construction stage and any design guidelines from your neighborhood are a useful starting point. Include preferred door locations.')],
    'lanai-screening':[
        ('Can I keep the view from my lanai?', 'Look out from where you usually sit. Point out the sightlines that matter to you so existing columns and screen divisions can be considered in the layout.'),
        ('Why are insects getting in with no visible tear?', 'Gaps under the screen door, loose edges and corners around posts are worth mentioning. Tell us where you see daylight around the frame.')],
    'storm-damage-screen-repair':[
        ('What damage should I mention after a storm?', 'From the ground, note missing mesh, torn seams and loose edges. Include doors that started rubbing and any change in the shape of the roof or rails.'),
        ('Can a bent frame be fixed by replacing the screen?', 'New mesh alone cannot straighten a rail. Describe the frame damage separately so it can be considered before quoting the screen work.')]
}
def faq(key):
    qa=[('How much does pool screen repair cost in Orlando?', 'The size, number and location of damaged panels affect the price. A roof panel over water can take more work than a wall panel beside the deck. Include panel counts and the height of the enclosure for a free estimate.'),
        ('Can you replace just one screen panel?', 'Yes. When the surrounding mesh and frame are in good condition, a <a href="@/screen-repair/">panel repair</a> can be enough. If the mesh is brittle in several places, compare it with a <a href="@/rescreening/">full rescreen</a>.'),
        ('Do I need exact measurements?', 'No. Start with your city, the type of screen and what you can see from the ground. Rough dimensions are useful if you already have them.'),
        ('Can I request an estimate outside Orlando?', 'Include your city in the estimate request or call to confirm coverage for your address before arranging a visit.')]
    if key:
        qa=specific[key]+qa[2:]
    return '<section id="faq" class="wrap pad pair"><div><div class="kicker">FAQs</div><h2>Before you call</h2></div><div>'+''.join(f'<details><summary>{q}{icon("plus")}</summary><p>{a}</p></details>' for q,a in qa)+'</div></section>'
def estimate(key):
    options=''.join(f'<option value="{k}" {"selected" if k==key else ""}>{esc(v[0])}</option>' for k,v in services.items())
    return f'''<section id="estimate"><div class="wrap pad pair"><div><div class="kicker">Orlando, Florida</div><h2>Get a free<br><em>estimate.</em></h2>
    <p>Tell us where the screen is and what needs work. Prefer to talk it through? Give us a call.</p>{call('estimate')}</div>
    <form id="lead-form" method="post" data-endpoint="{esc(LEADS)}" data-origin="{esc(ORIGIN)}">
    <label>Service<select name="service"><option value="">Help me decide</option>{options}</select></label>
    <div class="row"><label>Your name<input name="name" autocomplete="name" required minlength="2" maxlength="90"></label><label>Phone number<input name="phone" type="tel" autocomplete="tel" required maxlength="24"></label></div>
    <label>City<input name="city" autocomplete="address-level2" required maxlength="90"></label>
    <label>Project details <span>(optional)</span><textarea name="message" rows="3" maxlength="900" placeholder="Two panels above the pool came loose in the wind."></textarea></label>
    <input type="text" hidden tabindex="-1" name="website" autocomplete="off">
    <p class="fine">{'By requesting a callback, you agree to be contacted about this project.' if LEADS else 'Preview only. Review your request here without sending any details.'}</p>
    <button class="btn primary" type="submit" disabled>{'Request a callback' if LEADS else 'Review my request'}</button><p id="status" role="status" tabindex="-1"></p><noscript>Please call for an estimate.</noscript>
    </form></div></section>'''

def footer():
    return f'''<footer><div class="wrap bottom"><div>{brand}<p>Orlando, Florida · Since 2015</p></div>
    <div class="quicklinks">{service_links()}</div><div class="footerContact">{call('footer')}
    <a class="textlink" href="#estimate">Get a free estimate</a></div></div>
    <div class="wrap credit"><small>Orlando City Screening LLC</small><small>Images are AI-generated screening examples.</small></div></footer>'''
def write(path,body):
    file=DOCS/path.strip('/')/'index.html'
    file.parent.mkdir(parents=True,exist_ok=True)
    root='../'*len(file.parent.relative_to(DOCS).parts) or './'
    file.write_text(body.replace('@/',root),encoding='utf8')
def render(key=''):
    path=f'/{key}/' if key else '/'
    subject=services[key][0] if key else 'Pool screen repair & rescreening'
    title=esc(subject+' in Orlando, FL | Orlando City Screening')
    desc=esc((services[key][2] if key else 'Pool screen repair, full cage rescreening and patio screening in Orlando, FL.')+' Call (407) 766-0202 for a free estimate.')
    canonical=f'<link rel="canonical" href="{ORIGIN}{path}">' if ORIGIN else '<meta name="robots" content="noindex">'
    business={'@context':'https://schema.org','@type':'HomeAndConstructionBusiness','name':'Orlando City Screening LLC','foundingDate':'2015','telephone':'+14077660202','areaServed':'Orlando, FL'}
    if ORIGIN: business['url']=ORIGIN+'/'
    body=guide(key) if key else directory()
    write(path, f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#faf9f3">
<title>{title}</title><meta name="description" content="{desc}">{canonical}
<link rel="icon" type="image/svg+xml" href="@/assets/mark.svg">
<link rel="preload" href="@/assets/700.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="@/assets/fraunces.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="@/assets/site.css"><script defer src="@/assets/site.js"></script>
<script type="application/ld+json">{json.dumps(business)}</script></head>
<body data-route="{path}">{header()}<main id="main">{hero(key)}{body}{planner(key)}{faq(key)}{estimate(key)}</main>{footer()}</body></html>''')
if __name__=='__main__':
    (DOCS/'assets').mkdir(parents=True,exist_ok=True)
    (DOCS/'assets/mark.svg').write_text(mark.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" color="#103d32" '))
    render()
    for key in services: render(key)
    # Keep old shared links working without publishing 70 almost identical city pages.
    for city in CITIES:
        for key in ['',*services]:
            target='@/'+(key+'/' if key else '')+'?area='+slug(city)
            write(f'/locations/{slug(city)}/{key}/',f'''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Orlando City Screening | {city}</title><meta http-equiv="refresh" content="0;url={target}"></head>
<body><a href="{target}">Continue to Orlando City Screening</a></body></html>''')
    urls=['/']+[f'/{k}/' for k in services] if ORIGIN else []
    sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    sm+=''.join(f'<url><loc>{xml(ORIGIN+u)}</loc></url>\n' for u in urls)+'</urlset>\n'
    (DOCS/'sitemap.xml').write_text(sm)
    (DOCS/'robots.txt').write_text('User-agent: *\nAllow: /\n'+(f'Sitemap: {ORIGIN}/sitemap.xml\n' if ORIGIN else ''))
