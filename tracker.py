"""Render real dated observations. Never backfill missing observations with estimates."""
from datetime import date
from html import escape as e
from pathlib import Path
import csv, io, json

SLUG = 'pool-screen-price-tracker'
MAPS = 'https://www.google.com/maps/place/?q=place_id:ChIJyTNk00aH3YgRJ5AEXBz38DE'
BZ = 'https://www.buildzoom.com/contractor/orlando-city-screening-llc'
GALLERY = BZ + '/photos'
history=json.loads(Path(__file__).with_name('prices.json').read_text())
parts=('lower','side','roof')
def validate(data):
    prev=None
    for snap in data:
        day=date.fromisoformat(snap['date'])
        assert prev is None or prev<day
        prev=day
        rows=snap['rates']
        assert len(rows)>=2 and len({r['name'] for r in rows})==len(rows)
        for r in rows:
            assert r['url'].startswith('https://') and r['name'][0].isalpha()
            assert all(type(r[k])==int and 0<r[k]<10000 for k in parts)
            assert type(r['minimum'])==int and 0<=r['minimum']<10000 and type(r['from'])==bool
            assert r['minimumThrough'] is None or type(r['minimumThrough'])==int and r['minimumThrough']>0
            assert r.get('quoteOnlyAt') is None or type(r['quoteOnlyAt'])==int and r['quoteOnlyAt']>2
validate(history)
latest=history[-1]
def day(s):
    return date.fromisoformat(s['date']).strftime('%b %d, %Y')
def price(r,counts):
    if r.get('quoteOnlyAt') is not None and sum(counts)>=r['quoteOnlyAt']:
        return None
    subtotal=sum(r[k]*n for k,n in zip(parts,counts))
    minimum=r['minimum'] if not r['minimumThrough'] or sum(counts)<=r['minimumThrough'] else 0
    return max(subtotal,minimum) if sum(counts) else 0
def dollars(n):
    return f'${n:,}'
def csv_text():
    buf=io.StringIO()
    w=csv.writer(buf,lineterminator='\n')
    w.writerow(['observed','provider','lower_usd','side_usd','roof_usd','minimum_usd','minimum_through_panels_blank_if_uncapped','starting_prices','side_plus_roof_usd','source','quote_only_at_total_panels'])
    for s in history:
        for r in s['rates']:
            w.writerow([s['date'],r['name'],*[r[k] for k in parts],r['minimum'],r['minimumThrough'],r['from'],price(r,[0,1,1]),r['url'],r.get('quoteOnlyAt')])
    return buf.getvalue()

def range_for(counts,s=latest):
    vals=[v for r in s['rates'] if (v:=price(r,counts)) is not None]
    return dollars(min(vals))+'–'+dollars(max(vals)) if vals else 'Quote required'
def rate_table():
    rows=''
    for r in latest['rates']:
        floor=dollars(r['minimum']) if r['minimum'] else 'None'
        if r['minimumThrough']:floor+=f' (1–{r["minimumThrough"]})'
        scope=f'{r["quoteOnlyAt"]}+ panels: quote only' if r.get('quoteOnlyAt') is not None else 'Not specified'
        rows+=f'<tr><th scope="row"><a href="{e(r["url"])}">{e(r["name"])}</a></th>'+''.join(f'<td data-col="{label}">{"From " if r["from"] else ""}{dollars(r[key])}</td>' for label,key in zip(['Lower','Side','Roof'],parts))+f'<td data-col="Minimum">{floor}</td><td data-col="Quote-only scope">{scope}</td></tr>'
    return '<table class="tariff"><caption>Published US dollars per panel and minimum per visit</caption><thead><tr><th scope="col">Provider</th><th scope="col">Lower</th><th scope="col">Side</th><th scope="col">Roof</th><th scope="col">Minimum</th><th scope="col">Quote-only scope</th></tr></thead><tbody>'+rows+'</tbody></table>'
def repair_summary():
    return f"""<section class="wrap pad guide insight" id="panel-cost"><div class="kicker">Orlando repair costs</div>
    <h2>How much does one pool screen panel cost?</h2><div class="pair rates"><div>
    <p>One standard side panel works out to {range_for([0,1,0])} across {len(latest['rates'])} published price lists, including visit minimums. One side and one roof together come to {range_for([0,1,1])}.</p>
    <p>These examples use other providers’ rates checked {day(latest)}. Orlando City Screening quotes each job separately.</p>
    <p><a href="@/{SLUG}/">Compare panel counts, sources and price history</a> or <a href="#panel-list">make a repair list</a>.</p></div>
    <div><table class="prices"><caption>One visit, including applicable minimums</caption><tbody>""" + ''.join(f'<tr><th scope="row">{label}</th><td>{range_for(counts)}</td></tr>' for label,counts in [('1 lower',[1,0,0]),('1 side',[0,1,0]),('1 roof',[0,0,1]),('2 side',[0,2,0]),('2 roof',[0,0,2])])+ '</tbody></table></div></div></section>'

def tracker():
    rows=latest['rates']
    init=[0,1,1]
    maximum=max(price(r,init) for r in rows)
    controls=''.join(f'''<div class="counter" data-count="{k}"><span>{label}</span><button type="button" aria-label="Remove one {k} panel" {"disabled" if n==0 else ""}>−</button><strong>{n}</strong><button type="button" aria-label="Add one {k} panel">+</button></div>''' for k,label,n in zip(parts,['Lower panels','Side panels','Roof panels'],init))
    bars=''.join(f'''<div class="rate"><div><span>{e(r['name'])}</span><strong>{"From " if r["from"] else ""}{dollars(price(r,init))}</strong></div><div class="rail"><i style="width:{100*price(r,init)/maximum:.2f}%"></i></div><small></small></div>''' for r in rows)
    notes=''.join(f'<li><strong>{e(r["name"])}</strong> · {e(r["note"])}</li>' for r in rows)
    log=''.join(f'<tr><th scope="row">{day(s)}</th><td>{len(s["rates"])}</td><td>{range_for(init,s)}</td></tr>' for s in reversed(history))
    dates=''.join(f'<option value="{i}">{day(s)}</option>' for i,s in reversed(list(enumerate(history))))
    data=json.dumps(history,separators=(',',':')).replace('<',r'\u003c')
    return f"""<section class="wrap pad market" id="prices">
    <div class="kicker">Orlando, FL · {day(latest)}</div><h1>Pool screen repair price tracker</h1>
    <p>Compare {len(rows)} Central Florida providers, including visit minimums. These examples are independent of Orlando City Screening quotes.</p>
    <div class="pricebox"><div class="pick"><div class="compact-total"><span>One visit</span><strong id="quick-price">{range_for(init)}</strong></div><h2>Count your panels</h2>
    <p>Count each opening once. Lower panels sit below the horizontal rail.</p>
    {controls}<div class="samples"><button data-set="0,1,0">One side</button><button data-set="0,0,2">Two roof</button><button data-set="0,1,1">Side + roof</button></div></div>
    <div class="compare"><div class="barhead"><h2>One visit</h2><label>Checked <select aria-label="Observation date" id="snapshot" {'disabled' if len(history)==1 else ''}>{dates}</select></label></div>
    <div aria-live="polite" aria-atomic="true"><output id="band">{range_for(init)}</output><span id="mix">1 side + 1 roof</span><p id="eligible-count">{len(rows)} of {len(rows)} price lists provide modeled totals.</p></div>
    <div id="bars">{bars}</div><div class="tracker-actions"><button class="btn primary" id="scope">Request my estimate</button><button id="share" class="textlink">Copy comparison link</button></div><div id="copy-state" role="status"></div></div></div>
    <noscript>One side and one roof are shown. Enable JavaScript to change counts or use the table below.</noscript>
    <div class="more"><a href="#sources">Published rates</a><a href="@/orlando-pool-screen-companies/#two-visits">One visit or two?</a><a href="@/orlando-pool-screen-companies/#compare-quotes">Check two quotes</a><a href="#history">Price history</a><a download href="@/assets/orlando-panel-prices.csv">Download CSV</a><a href="@/pool-screen-cost/">Full rescreen calculator</a></div></section>
    <section class="wrap pad guide insight" id="sources"><div class="kicker">Source check · {day(latest)}</div>
    <h2 id="visit-cost">How much does a pool screen repair visit cost in Orlando?</h2>
    <p>On {day(latest)}, one standard side panel worked out to <strong>{range_for([0,1,0])}</strong>, one roof panel to <strong>{range_for([0,0,1])}</strong>, and both on one visit to <strong>{range_for([0,1,1])}</strong>. These examples apply the visit minimums from the {len(rows)} Central Florida price lists below. Actual quotes can vary by mesh, height and access. Orlando City Screening quotes each job separately.</p>
    <h3>What’s included in a panel price?</h3>
    {rate_table()}<ul class="rate-notes">{notes}</ul>
    <div class="pair"><div><h3>Why one extra panel can cost less</h3><p>Suppose a side costs $50, a roof costs $80 and the visit minimum is $95. Booked separately, the visits would total $190. Together, the $130 subtotal clears the minimum, saving $60.</p></div>
    <div><h3>Check the mesh before comparing</h3><p>For two panels, a $10–$20 per-panel fine-mesh upgrade adds $20–$40 to the materials and labor subtotal. This separate example uses <a href="https://ascreenrepairinc.com/how-much-does-pool-screen-repair-cost-in-florida-2026/">A Screen Repair’s 2026 guide</a>. Ask whether your minimum applies before or after upgrades.</p><p><a href="@/screen-mesh/">Compare standard and fine mesh</a></p></div></div></section>
    <section class="wrap pad pair guide insight" id="history"><div><div class="kicker">Price history</div><h2>One side and one roof</h2>
    <p>{'This is the first observation. A price trend needs at least two dates.' if len(history)==1 else 'Select a date above to compare individual providers. Changes in the sample can also move the range.'}</p>
    <table class="prices"><thead><tr><th scope="col">Checked</th><th scope="col">Lists</th><th scope="col">Range</th></tr></thead><tbody>{log}</tbody></table></div>
    <div><h3>How we track prices</h3><p>We use public price sheets that distinguish lower, side and roof panels and disclose a visit minimum or state that none applies. We multiply each count by that company’s rate, add the subtotals and apply its minimum once. When a source requires an individual quote, its row is excluded from the numerical band and shown separately. A missing published cap is not a promise that the rate applies to large jobs. The bars compare the modeled totals.</p>
    <p>The endpoints are the lowest and highest examples in this sample. They do not represent local averages or completed invoices. Panel size, upper walls, roof access, hardware, taxes and material upgrades can change the bill. For widespread wear, <a href="@/repair-or-rescreen/">compare repair with a full rescreen</a>.</p></div></section>
    <script type="application/json" id="observations">{data}</script>"""

def projects(thread):
    return f"""<section class="wrap pad market" id="work"><div class="kicker">Orlando City Screening LLC</div><h1>Orlando City Screening projects</h1>
    <p>See two projects documented on the company’s BuildZoom profile. One kept the existing cage. The other replaced the porch and enclosure. The original photos are in the linked albums.</p>
    <div class="actions"><a class="btn primary" href="#estimate">Get a free estimate</a></div><div class="more"><a href="{GALLERY}">View 42 project photos on BuildZoom ↗</a><a href="{MAPS}">Read reviews on Google Maps ↗</a></div></section>
    <section class="wrap pad pair guide insight" id="rescreen-project"><div><div class="kicker">Album 1 · 14 photos</div><h2>Rescreen and anchor replacement</h2><p>The first album pairs a complete rescreen with replacement of the Tapcon fasteners. That’s a useful distinction when one bid covers only fabric and another includes work on the connection to the deck.</p><a href="{GALLERY}">Open BuildZoom and select album 1 ↗</a></div>
    <div><h3>What to compare on your cage</h3><p>Look at the lower rail where the frame meets the deck. Is the damage confined to the mesh, or can you see rust staining around the anchors? Ask the installer to assess the frame and show fasteners as a separate line item.</p><p><a href="@/rescreening/">Plan a full rescreen</a> · <a href="@/screen-repair/">Check isolated tears</a></p></div></section>
    <section class="wrap pad pair guide insight" id="porch-project"><div><div class="kicker">Album 2 · 28 photos</div><h2>Covered porch and new pool enclosure</h2><p>The second album describes removal of a porch and cage, a new 40 × 18 ft covered porch and a replacement enclosure. The porch footprint alone works out to 720 sq ft. The screened surface is a separate measurement.</p><a href="{GALLERY}">Open BuildZoom and select album 2 ↗</a></div>
    <div><h3>What belongs on the plan</h3><p>Sketch where the solid porch roof ends and the screened pool roof begins. Mark the pool, furniture and doors. Request separate figures for removal, the porch roof, the enclosure and any changes to the slab.</p><p><a href="@/patio-porch-screening/">Screen a porch</a> · <a href="@/pool-enclosures/">Plan a pool enclosure</a></p></div></section>
    <section class="wrap pad pair guide insight"><div><div class="kicker">Customer feedback</div><h2>What a homeowner reported</h2><p>In a <a href="{BZ}">November 2023 BuildZoom review</a>, a pool owner highlighted the cleanup after rescreening and advance confirmation of the start date. The review does not identify either album.</p><p>In a <a href="{thread}">2022 Reddit discussion</a>, a commenter said they contacted Orlando City Screening again after moving, following an earlier Orlando project. They were unsure about regular coverage in the new area. Confirm service for your address when requesting a quote.</p></div>
    <div><h3>Discuss a similar project</h3><p>Call (407) 766-0202 or describe the existing frame, the part you want to keep and any changes you have in mind. Include your city to check coverage.</p><a href="#estimate">Request a free estimate</a></div></section>"""
