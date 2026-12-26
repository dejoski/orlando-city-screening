"""One dated rate example. Expose the same rates to the HTML and interactive worksheet."""
from decimal import Decimal, ROUND_HALF_UP

SOURCE = 'https://fullscreenfix.com/rescreening'
CHECKED = 'December 25, 2026'
RATES = {1:(125,185),2:(210,310)}
SIZES = [(24,12),(30,15),(30,20),(40,20)]

def money(cents):
    return f'\u0024{(Decimal(cents)/100).quantize(Decimal("1"),rounding=ROUND_HALF_UP):,}'

def rate_examples():
    lines=[]
    for length,width in SIZES:
        cells=[]
        for storey,height in [(1,8),(2,16)]:
            area=length*width+(length+2*width)*height
            lo,hi=RATES[storey]
            cells.append(f'<td><a href="#calc" data-example="{length},{width},{height},{length},0,{storey}">{money(area*lo)}–{money(area*hi)}</a><small>{area:,} sq ft</small></td>')
        lines.append(f'<tr><th scope="row">{length} × {width} ft</th>{"".join(cells)}</tr>')
    return f"""<section class="wrap pad guide insight" id="size-guide"><div class="kicker">Orlando · Cost by size</div>
    <h2>How much does a full rescreen cost?</h2>
    <p>Select any price to load that cage into the calculator. These examples assume a flat roof with one long wall against the house. Wall height is 8 ft for one story and 16 ft for two.</p>
    <table class="prices"><caption>Wall and roof mesh · rounded to the nearest dollar</caption>
    <thead><tr><th scope="col">Cage</th><th scope="col">1 story</th><th scope="col">2 stories</th></tr></thead><tbody>{''.join(lines)}</tbody></table>
    <div class="pair"><div><h3>What changes the price?</h3>
    <p><a href="{SOURCE}">FullScreenFix’s published schedule</a>, checked {CHECKED}, lists $1.25–$1.85 per sq ft for one story and $2.10–$3.10 for two. The one-story range spans standard and premium mesh. Higher access can require additional equipment. These are examples from one provider. Orlando City Screening quotes separately.</p></div>
    <div><h3>How to compare bids</h3><p>For a 30 × 20 ft cage with three 8 ft walls, the roof covers 600 sq ft and the walls add 560. Divide a $1,740 mesh bid by 1,160 sq ft to get $1.50 per sq ft. Using just the deck would give $2.90.</p>
    <p>Compare the same mesh, removal, spline and access. Ask for hardware and structural work separately. For a few tears, <a href="@/pool-screen-price-tracker/">check panel rates and minimums</a>.</p></div></div></section>"""

def worksheet():
    options=''.join(f'<option value="{k}" data-low="{v[0]/100:.2f}" data-high="{v[1]/100:.2f}">{k} story · \u0024{v[0]/100:.2f}–\u0024{v[1]/100:.2f} / sq ft</option>' for k,v in RATES.items()).replace('2 story','2 stories')
    return f"""<section class="wrap pad" id="worksheet"><div class="kicker">Orlando · Rescreen worksheet</div>
    <h2>What would your cage cost?</h2>
    <p class="intro-note">Start with the enclosure dimensions, including the deck. <a class="textlink" href="#size-guide">See eight cost examples</a>.</p>
    <form id="calc" method="dialog" class="sheet" autocomplete="off">
    <div class="dimensions">
    <div class="quicksize" role="group" aria-label="Sample enclosure dimensions"><button type="button" data-example="24,12,8,24,0,1">24 × 12 ft</button><button type="button" data-example="30,20,8,30,0,1">30 × 20 ft</button><button type="button" data-example="40,20,8,40,0,1">40 × 20 ft</button></div>
    <div class="row"><label>Length (ft)<input name="long" inputmode="decimal" type="number" min="1" max="300" step="0.1" value="30" required></label>
    <label>Width (ft)<input name="wide" inputmode="decimal" type="number" min="1" max="300" step="0.1" value="20" required></label>
    <label>Wall height (ft)<input name="tall" inputmode="decimal" type="number" min="1" max="50" step="0.1" value="8" required></label>
    <label>Unscreened (ft)<input name="solid" aria-describedby="omit-hint" inputmode="decimal" type="number" min="0" max="1200" step="0.1" value="30" required></label></div>
    <p id="omit-hint">Unscreened length is the total along the house or other solid walls. Enter 0 for a freestanding cage.</p>
    <label>Rate per square foot<select name="tier">{options}<option value="0">Use my own rates</option></select></label>
    <div class="row" id="custom-band" hidden><label>Low ($)<input type="number" name="low" step="0.01" min="0.01" max="100" value="1.25" inputmode="decimal"></label>
    <label>High ($)<input type="number" name="high" step="0.01" min="0.01" max="100" value="1.85" inputmode="decimal"></label></div>
    <details id="bid-inputs"><summary>Check a quote or adjust roof area</summary>
    <label>Roof + upper ends (sq ft)<input type="number" name="topArea" min="1" max="200000" step="0.1" inputmode="decimal" placeholder="Optional · from plans"></label>
    <p>For a pitched roof, use the measured mesh above the wall line. Blank uses the rectangular footprint.</p>
    <label>Mesh quote, excluding extras ($)<input type="number" id="local-bid" min="0.01" max="1000000" step="0.01" inputmode="decimal" placeholder="Optional · stays on this device"></label></details>
    </div>
    <div class="totals"><div class="kicker" id="price-heading">One-story example</div>
    <output id="range" aria-live="polite">$1,450–$2,146</output>
    <p id="area-copy">1,160 sq ft of mesh · $1.25–$1.85 per sq ft</p>
    <div class="surface-bar" aria-hidden="true"><span id="roof-share"></span></div>
    <div class="split"><div>Roof &amp; upper ends<strong id="top-ft">600 sq ft</strong></div><div>Wall mesh<strong id="wall-ft">560 sq ft</strong></div></div>
    <p id="quote-result" aria-live="polite" hidden></p>
    <p id="note">Flat footprint plus screened walls. Confirm roof shape, mesh and access with the estimator.</p>
    <p class="source" id="rate-source"><a class="textlink" href="{SOURCE}">FullScreenFix rate example</a> · {CHECKED}. Orlando City Screening provides its own estimate.</p>
    <p id="print-size"></p>
    <button class="btn primary" type="submit" disabled>Use these measurements</button>
    <div class="worksheet-actions"><button type="button" id="size-link" disabled>Copy size link</button><button type="button" id="worksheet-print" disabled>Print worksheet</button></div>
    <p id="share-note" role="status">Links share measurements and story choice. Custom rates reopen with the one-story example. Your bid stays private.</p></div></form>
    <noscript>Enable JavaScript to change the example, or compare sizes in the table below.</noscript></section>"""
