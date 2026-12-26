"""Orlando rescreen comparisons. Publish modeled geometry separately from observed rates."""
import csv,io,json
from html import escape
from datetime import datetime
from tracker import latest, day
from rescreen import SOURCE, CHECKED, RATES, SIZES, money

LAYOUTS=[('both','2 walls · corner'),('long','3 walls · length attached'),('short','3 walls · width attached'),('none','4 walls · freestanding')]

def examples():
    for length,width in SIZES:
        for layout,_ in LAYOUTS:
            contact={'both':length+width,'long':length,'short':width,'none':0}[layout]
            run=2*(length+width)-contact
            total=length*width+8*run
            lo,hi=RATES[1]
            yield length,width,layout,contact,run,total,total*lo,total*hi

def checked():
    return datetime.strptime(CHECKED,'%B %d, %Y').date().isoformat()

def layouts_csv():
    out=io.StringIO()
    w=csv.writer(out,lineterminator='\n')
    w.writerow(['rate_checked','length_ft','width_ft','house_contact_along','house_contact_ft','screened_wall_run_ft','wall_height_ft','wall_sqft','flat_roof_sqft','mesh_sqft','usd_low_per_sqft','usd_high_per_sqft','modeled_low_usd','modeled_high_usd','rate_source'])
    for l,wid,layout,contact,run,total,low,high in examples():
        w.writerow([checked(),l,wid,layout,contact,run,8,8*run,l*wid,total,*[f'{v/100:.2f}' for v in (*RATES[1],low,high)],SOURCE])
    return out.getvalue()

def dataset(origin):
    return {'@type':'Dataset','name':'Orlando pool cage rescreen costs by screened wall layout',
        'description':'Sixteen modeled one-story examples for four deck sizes, flat mesh roofs and eight-foot walls. Estimates use a single published rate range. No customer quotes.',
        'url':origin+'/repair-or-rescreen/#wall-layouts','citation':SOURCE,
        'image':origin+'/assets/orlando-pool-cage-wall-layouts.svg',
        'dateModified':checked(),'spatialCoverage':{'@type':'Place','name':'Orlando, FL'},
        'creator':{'@type':'Organization','name':'Orlando City Screening website'},
        'distribution':{'@type':'DataDownload','contentUrl':origin+'/assets/orlando-rescreen-layouts.csv','encodingFormat':'text/csv'}}

LABELS={'both':'Corner of house','long':'Long side attached','short':'Short side attached','none':'Freestanding'}

def footprint(layout,l,w):
    # Top view. Solid gold strips show exactly which sides meet the house.
    top=layout in ('long','both')
    left=layout in ('short','both')
    height=224*w/l
    y=(160-height)/2
    x=28
    outline=f'<rect x="{x}" y="{y}" width="224" height="{height}" fill="#e5f4f1"/>'
    pool=f'<rect x="52" y="{y+height*.20}" width="176" height="{height*.6}" rx="13" fill="#5edadf" stroke="#078493" stroke-width="2"/>'
    steps=f'<g fill="none" stroke="#deffff" stroke-width="2"><path d="M68 {y+height*.20}v{height*.60}M76 {y+height*.20}v{height*.60}"/></g>'
    walls=''
    for house,d in [(top,f'M28 {y}h224'),(left,f'M28 {y}v{height}'),(False,f'M28 {y+height}h224'),(False,f'M252 {y}v{height}')]:
        attrs='stroke="#fecd78" stroke-width="13"' if house else 'stroke="#0996a5" stroke-width="5" stroke-dasharray="8 4"'
        walls+=f'<path d="{d}" {attrs}/>'
    return outline+pool+steps+walls

def comparison_graphic():
    # A single vector master for print, screen and article illustrations.
    art=[]
    for l,w,kind,_,run,area,lo,hi in examples():
        if (l,w)!=(30,15):continue
        i=len(art)
        art.append(f"""<g transform="translate({52+(i%2)*560} {208+(i//2)*220})">
        <rect width="536" height="196" rx="16" fill="#132e39"/>
        <g transform="translate(4 22) scale(.90)">{footprint(kind,l,w)}</g>
        <text x="268" y="47" fill="#fff" font-size="22" font-weight="bold">{LABELS[kind]}</text>
        <text x="268" y="82" font-size="18" fill="#cce0e6">{run} ft of screened walls</text>
        <text x="268" y="119" font-size="25" font-weight="bold" fill="#fff">{area:,} sq ft of mesh</text>
        <text x="268" y="157" font-size="25" fill="#6be8e7" font-weight="bold">{money(lo)}–{money(hi)}</text></g>""")
    lo,hi=RATES[1]
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="804" viewBox="0 0 1200 804" role="img" aria-labelledby="t d">
    <title id="t">One 30 × 15 ft deck, four pool screen layouts in Orlando</title>
    <desc id="d">Each example includes a 450 sq ft roof. The closer the deck fits against existing house walls, the less vertical mesh it needs.</desc>
    <rect width="1200" height="804" fill="#081b26"/>
    <g font-family="Arial, Helvetica, sans-serif" fill="white">
    <text x="52" y="52" letter-spacing="3" font-size="18" font-weight="bold" fill="#66e3e0">ORLANDO  /  RESCREEN COSTS</text>
    <text x="52" y="112" font-size="48" font-weight="bold">Same 30 × 15 ft deck. Four different layouts.</text>
    <path d="M54 162h44" stroke="#fecd78" stroke-width="12"/><text x="114" y="169" font-size="21">House wall</text>
    <path d="M285 162h46" stroke="#0996a5" stroke-dasharray="9 5" stroke-width="5"/><text x="346" y="169" font-size="21">Screened wall</text>
    <text x="1147" y="169" text-anchor="end" fill="#b9d3dc" font-size="20">450 sq ft flat roof + 8 ft high walls</text>
    {''.join(art)}
    <text x="52" y="690" font-size="21" font-weight="bold">Modeled costs at ${lo/100:.2f}–${hi/100:.2f} per sq ft. Actual quotes depend on mesh, access and condition.</text>
    <text x="52" y="730" fill="#c1d9df" font-size="18">Rate source  ·  fullscreenfix.com/rescreening  ·  {escape(CHECKED)}  ·  Rounded to the nearest dollar</text>
    <text x="52" y="770" fill="#67e4e4" font-size="20">orlandocityscreening.top/repair-or-rescreen/</text></g></svg>"""

def layout_cards():
    groups=[]
    for length,width in SIZES:
        cards=''
        for l,w,kind,_,run,area,lo,hi in examples():
            if (l,w)!=(length,width):continue
            cards+=f"""<li data-shape="{kind}"><svg viewBox="0 0 280 160" width="280" height="160" aria-hidden="true">{footprint(kind,l,w)}</svg>
            <div><h3>{LABELS[kind]}</h3><p>{run} ft of screened walls<br>{area:,} sq ft of mesh</p>
            <strong>{money(lo)}–{money(hi)}</strong><button type="button" hidden class="textlink" data-load-layout="{kind}" aria-label="Use this layout, {LABELS[kind]}, {length} by {width} ft">Use this layout</button></div></li>"""
        hidden='' if (length,width)==(30,15) else ' hidden'
        groups.append(f'<ul data-deck="{length}x{width}" aria-label="{length} by {width} feet"{hidden}>{cards}</ul>')
    return ''.join(groups)

def comparison_tool():
    opts=''.join(f'<option value="{k}" {"selected" if k=="long" else ""}>{text}</option>' for k,text in LAYOUTS)
    sizes=''.join(f'<option value="{l}x{w}" {"selected" if (l,w)==(30,15) else ""}>{l} × {w} ft</option>' for l,w in SIZES)
    rates=json.dumps({'panels':[{k:r[k] for k in ('side','roof','minimum','minimumThrough')} for r in latest['rates']],'mesh':RATES[1]},separators=(',',':'))
    lo,hi=RATES[1]
    return f"""<section class="wrap pad guide insight" id="calc">
    <div class="kicker">Orlando · One-story cost calculator</div><h2>Repair a few panels or rescreen it all?</h2>
    <p>Use the outside dimensions of the cage. Leave the panel counts at zero to price a full rescreen only.</p>
    <form id="repair-plan" class="calc" method="dialog">
    <div class="scope-box">
    <div class="row"><label>Length (ft)<input name="lengthFt" type="number" min="1" max="300" step="0.1" inputmode="decimal" value="30" required></label>
    <label>Width (ft)<input name="widthFt" type="number" min="1" max="300" step="0.1" inputmode="decimal" value="15" required></label></div>
    <label>Screened walls<select name="layout">{opts}</select></label>
    <div class="row"><label>Torn side panels<input type="number" name="sides" value="0" step="1" min="0" max="250" inputmode="numeric" required></label>
    <label>Torn roof panels<input type="number" name="roofs" value="0" step="1" min="0" max="250" inputmode="numeric" required></label></div>
    <p>Assumes 8 ft walls and a flat roof. For other heights or a pitched roof, use the <a href="@/pool-screen-cost/#calc">full measurement worksheet</a>.</p>
    <details id="own-prices"><summary>Use my own quotes</summary><p>Optional. These amounts stay on your device. Enter the same mesh type for each option.</p>
    <div class="row"><label>Side panel ($)<input type="number" min="0" max="10000" step=".01" inputmode="decimal" id="side-price"></label>
    <label>Roof panel ($)<input type="number" min="0" max="10000" step=".01" inputmode="decimal" id="roof-price"></label>
    <label>Visit minimum ($)<input type="number" min="0" max="50000" step=".01" inputmode="decimal" id="min-price" placeholder="0"></label>
    <label>Full rescreen ($)<input type="number" min="0.01" max="1000000" step=".01" inputmode="decimal" id="whole-price"></label></div>
    <button type="button" class="textlink" id="clear-prices">Clear quote amounts</button></details></div>
    <div class="scope-box quote-box">
    <div class="kicker">Your comparison</div>
    <div aria-live="polite" aria-atomic="true">
    <div class="figure"><span id="panel-label">One repair visit</span><strong id="panel-total">Enter torn panels</strong></div>
    <div class="figure"><span id="whole-label">Full rescreen</span><strong id="whole-total">—</strong></div>
    <p id="math-copy"></p><p id="gap-copy"></p></div>
    <p id="price-notes">Examples use other providers’ prices. Orlando City Screening quotes separately.</p>
    <label class="use-size"><input type="checkbox" id="add-size">Include these approximate dimensions in my request</label>
    <button type="button" id="use-comparison" class="btn primary" disabled>Prepare my estimate request</button>
    <p id="scope-state" role="status">Review the details before sending. Quote amounts stay private.</p>
    <noscript>Use the table below or call the number above for an estimate.</noscript></div></form>
    <p class="basis"><a href="@/pool-screen-price-tracker/#sources">{len(latest['rates'])} panel price lists</a> checked {day(latest)}. Some rates are starting prices. Totals include applicable visit minimums. Excludes upper walls, frame work and discounts. <a href="{SOURCE}">FullScreenFix one-story rates</a> checked {escape(CHECKED)}.</p>
    <script type="application/json" id="repair-rates">{rates}</script></section>
    <section id="wall-layouts" class="wrap pad guide insight"><div class="kicker">Same deck, different walls</div>
    <h2>How much does the layout change the cost?</h2>
    <p>On a 30 × 15 ft deck, moving the house connection from the 30 ft side to the 15 ft side adds 120 sq ft of mesh. That changes a one-story rescreen by <strong>{money(120*lo)}–{money(120*hi)}</strong>, even though both cages have three screened walls.</p>
    <div class="layout-tools"><label id="pick-deck" hidden>Deck size<select id="deck-size">{sizes}</select></label>
    <div class="layout-legend"><span>House wall</span><span>Screened wall</span></div></div>
    <div id="deck-plans" aria-live="polite">{layout_cards()}</div>
    <p id="layout-status" role="status"></p>
    <p>Each layout uses a flat roof plus the screened wall length times 8 ft. Multiply the total mesh area by <a href="{SOURCE}">${lo/100:.2f}–${hi/100:.2f} per sq ft</a> and round to the nearest dollar. These examples use FullScreenFix’s one-story rates checked {escape(CHECKED)}. They exclude frame work and extra roof area.</p>
    <div class="more"><a href="#calc">Open the calculator</a><a href="@/assets/orlando-pool-cage-wall-layouts.svg" download>Download the 30 × 15 ft diagram (SVG)</a><a href="@/assets/orlando-rescreen-layouts.csv" download>Download all 16 layouts (CSV)</a></div></section>"""
