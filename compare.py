"""Compare companies with documented rates, separating the host's own quote."""
from html import escape as e
from tracker import latest, day, dollars, price
SLUG='orlando-pool-screen-companies'
THREAD='https://www.reddit.com/r/321/comments/ywuund/'
def company_rows():
    result=[]
    for r in sorted(latest['rates'],key=lambda r:r['name'].casefold()):
        single=price(r,[0,1,0])
        both=price(r,[0,1,1])
        floor=dollars(r['minimum']) if r['minimum'] else 'None'
        if r['minimumThrough']:floor+=f" (1–{r['minimumThrough']} panels)"
        start='From ' if r['from'] else ''
        result.append(f"""<tr><th scope="row"><a href="{e(r['url'])}">{e(r['name'])} ↗</a><small>{e(r['note'])}</small></th>
        <td data-label="Visit minimum">{floor}</td><td data-label="One side">{start}{dollars(single)}</td>
        <td data-label="Side + roof">{start}{dollars(both)}</td><td data-label="Extra for roof">+{dollars(both-single)}</td></tr>""")
    return ''.join(result)
def bid(letter):
    return f"""<fieldset><legend>Quote {letter}</legend>
    <label>Work subtotal ($)<input type="number" inputmode="decimal" step="0.01" min="0" max="999999" required placeholder="Enter amount"></label>
    <label>Visit minimum ($)<input type="number" inputmode="decimal" step="0.01" min="0" max="999999" value="0" required></label>
    <label>Extras ($)<input type="number" inputmode="decimal" step="0.01" min="0" max="999999" value="0" required></label>
    <span>Adjusted total <strong>—</strong></span></fieldset>"""
def comparison():
    return f"""<section class="wrap pad market companies"><div class="kicker">Orlando, FL · Checked {day(latest)}</div>
    <h1>Compare Orlando pool screen repair companies</h1>
    <p>Ask each company for two totals. What would one torn side panel cost? How much more would it cost to fix a roof panel on that same visit? A service minimum can cover part or all of the second repair.</p>
    <div class="more"><a href="#compare-quotes">Check two quotes</a><a href="@/pool-screen-price-tracker/">Change panel counts</a><a href="#estimate">Get a free estimate</a></div>
    <table class="bids"><caption>One visit · standard side and roof panels</caption><thead><tr><th scope="col">Company and rate sheet</th><th scope="col">Visit minimum</th><th scope="col">One side</th><th scope="col">Side + roof</th><th scope="col">Extra for roof</th></tr></thead>
    <tbody>{company_rows()}
    <tr><th scope="row"><a href="@/projects/">Orlando City Screening</a><small>Publisher of this guide. See project photos and reviews.</small></th><td colspan="4"><a href="#estimate">Request a project quote →</a><small>No public panel schedule verified.</small></td></tr></tbody></table>
    <p class="basis">The first {len(latest['rates'])} companies are listed alphabetically from our <a href="@/pool-screen-price-tracker/#sources">Central Florida price sample</a>. The last column is the difference between the two examples, rounded to whole dollars. A $0 difference means both examples fall within the minimum. Confirm your address, mesh and access before booking. Providers may serve different areas.</p></section>
    <section class="wrap guide insight pad" id="compare-quotes"><div class="kicker">Quote calculator</div>
    <h2>Which quote costs less for the same work?</h2>
    <p>Enter the price for the agreed work before the minimum. Put separate charges, such as disposal, in extras. If a price already includes everything, enter that total and leave the other two fields at zero. Your amounts stay in your browser.</p>
    <div id="bid-tool" hidden><div class="bid-pair">{bid('A')}{bid('B')}</div>
    <div class="bid-summary"><output aria-live="polite">Enter both subtotals to compare.</output><button type="button" id="bid-example" class="textlink">Try an example</button><button type="button" id="bid-clear" class="textlink">Clear</button></div></div>
    <p><strong>Example.</strong> A $110 repair with a $160 minimum and $25 disposal costs $185. A $175 all-inclusive quote saves $10. Each total uses the greater of the work subtotal or the minimum, plus extras.</p></section>
    <section class="wrap pad pair guide insight"><div><div class="kicker">Before you book</div><h2>What should a written quote cover?</h2>
    <p>Match the panel positions first. A lower panel, a standard wall panel and an upper panel above a door can carry different rates. Ask for the <a href="@/screen-mesh/">mesh brand and weave</a>, who removes the old mesh, and whether the price includes spline, door hardware and access above the pool.</p>
    <p>For a sagging rail or a door that no longer closes, ask for a separate frame assessment. A price for fabric alone leaves that question open.</p></div>
    <div><h3>What evidence can I check?</h3><p>For Orlando City Screening, the <a href="@/projects/#rescreen-project">rescreen and fastener album</a> shows a different scope from the <a href="@/projects/#porch-project">porch rebuild</a>. Ask for a job similar to yours and written warranty terms before comparing totals.</p>
    <h3>Ask for an itemized price</h3><p>“<span id="question-text">I have one standard side panel and one roof panel to replace. What is the total for one trip, including your minimum, mesh, labor and cleanup? Please list any exclusions.</span>”</p>
    <button hidden type="button" class="btn primary" id="ask-itemized">Add question to request →</button><noscript><a href="#estimate">Request an estimate</a></noscript><p id="bid-feedback" role="status"></p></div></section>"""
