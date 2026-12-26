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
        'dateModified':checked(),'spatialCoverage':{'@type':'Place','name':'Orlando, FL'},
        'creator':{'@type':'Organization','name':'Orlando City Screening website'},
        'distribution':{'@type':'DataDownload','contentUrl':origin+'/assets/orlando-rescreen-layouts.csv','encodingFormat':'text/csv'}}

def comparison_tool():
    opts=''.join(f'<option value="{k}" {"selected" if k=="long" else ""}>{text}</option>' for k,text in LAYOUTS)
    rows=''
    for l,w,layout,contact,run,total,low,high in examples():
        if (l,w)!=(30,15):continue
        label={'both':'2 · corner','long':'3 · 30 ft house wall','short':'3 · 15 ft house wall','none':'4 · freestanding'}[layout]
        rows+=f'<tr><th scope="row">{label}</th><td>{total:,}</td><td>{money(low)}–{money(high)}</td></tr>'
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
    <section id="wall-layouts" class="wrap pad guide pair insight"><div><div class="kicker">Same deck, different walls</div>
    <h2>Why can two 30 × 15 ft cages cost different amounts?</h2>
    <p>Move the house connection from the 30 ft side to the 15 ft side. Both cages still have three screened walls, but the second needs 15 more feet of wall screen. At 8 ft high that adds 120 sq ft, or <strong>{money(120*lo)}–{money(120*hi)}</strong> at the same rate.</p>
    <p>For each example, add the 450 sq ft flat roof to the length of screened walls times 8 ft. Multiply by <a href="{SOURCE}">${lo/100:.2f}–${hi/100:.2f} per sq ft</a>. Round totals to the nearest dollar. Compare the mesh area on both bids before comparing their prices.</p></div>
    <div><table class="prices"><caption>30 × 15 ft · Modeled rescreen costs</caption><thead><tr><th scope="col">Screened walls</th><th scope="col">Sq ft</th><th scope="col">Full rescreen</th></tr></thead><tbody>{rows}</tbody></table>
    <p><a href="@/assets/orlando-rescreen-layouts.csv" download>Download all 16 layouts (CSV)</a></p>
    <p>Four deck sizes and four wall layouts. These are calculations using one provider’s rates. They exclude frame changes and extra roof area.</p></div></section>"""
