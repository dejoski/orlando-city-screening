"""Public records, dated price comparisons and project-specific guidance."""
from html import escape
from tracker import repair_summary, MAPS, latest, day, price, dollars, range_for

SUNBIZ = 'https://search.sunbiz.org/Inquiry/CorporationSearch/SearchResultDetail?aggregateId=flal-l15000181778-5fae44b4-f60e-44bc-9338-b1dfb8f47750&directionType=Initial&inquirytype=EntityName&listNameOrder=ORLANDOCITYPASTA+L110000617550&searchNameOrder=ORLANDOCITYSCREENING+L150001817780&searchTerm=Orlando+City+Pasta%2C+LLC'
PROFILE = 'https://www.bbb.org/us/fl/orlando/profile/screen-repair/orlando-city-screening-llc-0733-90573402'
CITY = 'https://www.orlando.gov/Building-Development/Permits-Inspections/Get-a-Permit/Permitting-Checklists/Residential-Swimming-Pool-and-Spa-Checklist'
COUNTY = 'https://www.ocfl.net/Portals/0/Library/Emergency-Safety/docs/Is-Permit-Required%20CERT.pdf'
RATE_A = 'https://fullscreenfix.com/pool-screen-repair-orlando-guide'


metadata = {
 'orlando-pool-screen-companies':('Compare Orlando Pool Screen Repair Companies & Quotes','See which Central Florida screen companies publish rates, compare the cost of a second panel and check two written quotes for visit minimums and extras.'),
 'pool-screen-price-tracker':('Pool Screen Repair Prices in Orlando | Panel Price Tracker',f'Compare {len(latest["rates"])} Central Florida price lists by panel type and visit minimum. Build a repair list, check price history or download the data free.'),
 'projects':('Pool Cage Rescreen Projects & Reviews | Orlando City Screening','Explore 42 photos across two linked albums showing a full pool cage rescreen, fastener replacement and a covered porch rebuild. Read customer feedback.'),
 'pool-enclosures':('New Pool Enclosure Cost in Orlando | 20 × 30 ft Example','Compare a new 20 × 30 ft pool cage with rescreening an existing frame in Orlando. See local price examples, check permit steps and request a free estimate.'),
 '':('Pool Screens & Patio Enclosures | Orlando City Screening','Orlando City Screening in Orlando, FL: compare pool screen repair prices with visit minimums included, see completed rescreening and porch projects, or call (407) 766-0202 for a free estimate.'),
 'screen-repair':('Pool Screen Repair Orlando, FL | Roof & Side Panels','See what one torn roof or side panel costs in Orlando, how much a second panel adds on the same visit, and request a free pool screen repair estimate.'),
 'rescreening':('Pool Cage Rescreening Orlando, FL | Full Enclosures','How much does it cost to rescreen a pool cage in Orlando? See worked estimates by enclosure size, compare mesh options and request a free estimate.'),
 'pool-screen-cost':('Pool Cage Rescreening Cost in Orlando | Free Calculator','Calculate one or two stories, try different cage sizes and check your bid per square foot. Compare screen-only costs with a local example.'),
 'repair-or-rescreen':('Pool Cage Rescreening vs. Repair Costs in Orlando','Calculate the cost to rescreen a pool cage in Orlando by size and number of walls. Compare torn panel repairs and a full rescreen in one place.'),
 'screen-door-repair':('Pool Cage Screen Door Repair: Closers, Latches & Sweeps | Orlando','Pool cage or lanai screen door won’t close, drags, has torn mesh or a bottom gap? Use a safe symptom and photo checklist before asking about repair.'),
 'screen-mesh':('18×14 vs. 20×20 & Privacy Pool Screen | Orlando','Compare standard, fine, reinforced and Florida Glass privacy mesh for a pool or lanai. Check airflow, visibility, pet wear and suitable panel locations.'),
 'enclosure-planning':('Orlando Pool Enclosure Permits & Cost Guide','Check city limits, find the right permit office and compare screen enclosure quotes for an Orlando pool deck, including frame, doors and site work.'),
 'storm-damage-screen-repair':('Storm Damage Pool Screen Repair | Orlando, FL','Report missing roof panels, loose screen edges and visible frame changes after a storm in Orlando. Prepare a repair list and request an estimate.'),
 'patio-porch-screening':('Patio & Porch Screening in Orlando | Screen Installation','Planning to screen in a covered patio or front porch in Orlando? Count the openings, choose a door location and get a free estimate.'),
 'lanai-screening':('Lanai Screen Repair & Replacement in Orlando, FL','Track down gaps under a lanai door, replace damaged lower panels or compare a full lanai rescreen in Orlando. Request a free estimate.')
}

def block(label,title,body,second,anchor=''):
    return f'<section class="wrap pad pair guide insight" id="{anchor or "project-notes"}"><div><div class="kicker">{label}</div><h2>{title}</h2>{body}</div><div>{second}</div></section>'

def counter():
    return """<section class="wrap pad pair guide insight" id="panel-list"><div>
    <div class="kicker">Panel counter</div><h2>What needs replacing?</h2>
    <p>Start with the door nearest the house and follow the walls around the pool. Count each damaged opening once, even if it has several tears. Then look up from the deck and count the roof sections separately.</p>
    <p>For a missing corner, follow the rails. If the tear stops at a rail, count one opening. If it continues into the next bay, count two. Leave hard-to-see areas for the installer.</p>
    <p><a href="#panel-cost">See one and two-panel costs</a></p></div>
    <div class="advice calc" id="panel-tool"><small>My repair list</small>
    <div class="counts">""" + ''.join(f'''<div class="counter" data-part="{key}"><span>{label}</span><button type="button" aria-label="Remove one {key} panel" disabled>−</button><strong aria-live="polite">0</strong><button type="button" aria-label="Add one {key} panel">+</button></div>''' for key,label in [('wall','Wall panels'),('roof','Roof panels'),('door','Door inserts')])+"""
    </div><label for="condition">What else can you see?</label><select id="condition"><option>Unsure about the frame</option><option>Frame looks straight</option><option>Loose edges or spline</option><option>Bent rail or misaligned door</option><option>Some panels are hard to see</option></select>
    <output aria-live="polite">Add visible damage or leave counts open.</output><button type="button" class="btn primary" id="attach-list">Add list to my request</button>
    <noscript>Call with the panel counts or enter them in the form below.</noscript></div></section>"""

def combined_visit():
    rows=''
    for r in latest['rates']:
        roof=price(r,[0,0,1])
        lower=price(r,[1,0,0])
        both=price(r,[1,0,1])
        rows+=f'<tr><th scope="row">{escape(r["name"])}{" (from)" if r["from"] else ""}</th><td>{dollars(both)}</td><td>{dollars(roof+lower)}</td></tr>'
    return block('Roof panel repair','Is it cheaper to fix two torn screens together?',
        f'<p>Suppose one roof panel has a tear and one lower panel by the deck has a hole. A second trip can mean paying the minimum twice. Compare both openings on one visit with a separate visit for each.</p><p>On the <a href="@/pool-screen-price-tracker/">price lists checked {day(latest)}</a>, each total uses the same provider and applies its minimum to each visit. Starting rates, mesh and roof access can change the final bill.</p>',
        f'<table class="prices"><caption>One roof panel and one lower panel</caption><thead><tr><th scope="col">Provider</th><th scope="col">Together</th><th scope="col">Separate</th></tr></thead><tbody>{rows}</tbody></table><p>Ask for the total to replace the roof screen alone, then the total with the lower panel included. <a href="@/orlando-pool-screen-companies/#compare-quotes">Compare written quotes</a>.</p>','one-visit')

def rescreen_sizes():
    rows=''
    for length,width in [(24,12),(30,15),(30,20),(40,20)]:
        area=length*width+8*(length+2*width)
        low,high=(f'${(area*rate+50)//100:,}' for rate in (125,185))
        rows+=f'<tr><th scope="row">{length} × {width} ft</th><td>{area:,}</td><td><a href="@/pool-screen-cost/#size-{length}-{width}-8-{length}-0-1">{low}–{high}</a></td></tr>'
    return block('Orlando cost examples','How much does it cost to rescreen a pool cage?',
        f'<p>A 30 × 15 ft cage attached to the house along one long side has about 930 sq ft of screen. That includes 450 sq ft of flat roof and 60 feet of walls at 8 feet high. A pitched roof adds surface area.</p><p>These single-story examples use <a href="{RATE_A}">FullScreenFix’s published $1.25–$1.85 per sq ft</a> checked December 25, 2026. The rate varies by mesh. Orlando City Screening quotes separately. Ask about removal, door hardware and frame work.</p>',
        f'<table class="prices"><caption>Three 8 ft walls and a flat roof · Select a cost to edit the size</caption><thead><tr><th scope="col">Cage</th><th scope="col">Screen sq ft</th><th scope="col">Example cost</th></tr></thead><tbody>{rows}</tbody></table><p><a href="@/pool-screen-cost/">Calculate your screen area</a> or <a href="#estimate">request a full rescreen estimate</a>.</p>','by-size')

def enclosure_cost():
    from rescreen import money, RATES, SOURCE
    area=30*20+(30+20+20)*8
    low,high=(money(area*rate) for rate in RATES[1])
    return block('Orlando · 20 × 30 ft deck','How much does a new pool enclosure cost?',
        '<p><strong>$6,000–$9,000</strong> is the range <a href="https://poolscreensorlando.com/services/screen-enclosure-installation/">Pool Screens Orlando</a> publishes for a new 20 × 30 ft cage with a flat roof. That works out to $10–$15 per square foot of covered deck for this design.</p>'
        '<p>Ask whether the bid covers the frame, mesh, doors, drawings and permits. Have the installer price any slab extension separately.</p>'
        '<p>Both examples use other companies’ prices checked December 25, 2026. <a href="#estimate">Ask Orlando City Screening for your own estimate</a>.</p>',
        f'<h3>Keeping the existing frame?</h3><p>For the same deck, replacing worn mesh would cost <strong>{low}–{high}</strong> using <a href="{SOURCE}">FullScreenFix’s one-story rates</a>. This assumes the frame is reusable and the house closes one 30 ft side.</p>'
        f'<p>The flat roof needs 600 sq ft of screen. Three 8 ft walls add 560 sq ft. The rescreen rate applies to all {area:,} sq ft of mesh, even though the deck covers only 600 sq ft.</p>'
        '<p><a href="@/pool-screen-cost/#size-30-20-8-30-0-1">Change the dimensions in the rescreen calculator</a></p>', 'new-cage-cost')

def extra(k):
    if not k:
        return block('Orlando, Florida','Who handles your estimate?',
          f'<p>Call (407) 766-0202 to speak directly with Orlando City Screening LLC. The company filed in Florida in 2015. You can check its <a href="{escape(SUNBIZ)}">Florida registration</a> and compare the number with the <a href="{PROFILE}">business listing</a>.</p><p>Browse <a href="@/projects/">two documented projects and 42 photos</a> or <a href="{MAPS}">read customer reviews on Google</a>. Callback requests go to the site manager for follow-up.</p>',
          '<h3>Start with the damage</h3><p>For a torn panel, <a href="@/screen-repair/#panel-cost">compare one and two-panel costs</a> and make a repair list. For aging mesh, <a href="@/pool-screen-cost/">calculate the screen area</a> of your whole cage.</p><p>Planning a new frame? <a href="@/enclosure-planning/#orlando-permits">Check which permit office covers your address</a> before you request plans.</p>','company')
    if k=='screen-repair':
        return repair_summary()+counter()+combined_visit()
    if k=='pool-screen-cost':
        from rescreen import rate_examples
        return rate_examples()
    if k=='rescreening':
        return rescreen_sizes()+block('Compare the scope','What changes on a two-story cage?',
        '<p>A second row of wall panels changes both surface area and access. On a cage with 70 feet of exposed walls, raising the wall height from 8 to 16 feet adds 560 square feet before the roof changes at all. Note any high section over water separately.</p><p><a href="@/pool-screen-cost/">Calculate the surface area and compare rates</a>.</p>',
        '<h3>Ask for two totals</h3><p>Get one total for all mesh and spline, then one for the same work with the door sweeps, closers and any damaged fasteners itemized. If the quotes disagree, look first for exclusions above the house gutter or along the lower rail.</p><p><a href="@/screen-mesh/">Compare mesh by section</a> before choosing a single product for the entire cage.</p>')
    if k=='pool-enclosures':
        return block('Orlando deck plans','What will fit under the roof?',
        '<p>A 30 × 20 ft layout gives you 600 sq ft under the screen. Taking the long side out another 4 ft adds 120 sq ft of roof footprint and room for a dining strip. With two 8 ft end walls, it also adds 64 sq ft of wall screen. Mark both options on the same plan.</p>',
        '<h3>Before you compare proposals</h3><p>Ask both installers to draw the same roof line, door swings and screened footprint. Separate slab changes from cage costs. If the pool is being built at the same time, find out who is arranging electrical bonding and inspections.</p><p><a href="@/enclosure-planning/#orlando-permits">Check Orlando enclosure permits</a>.</p>')
    if k=='enclosure-planning':
        return block('City or county','Do I need a pool enclosure permit in Orlando?',
        f'<p>For a new pool screen enclosure inside Orlando city limits, the <a href="{CITY}">city pool checklist</a> calls for a separate enclosure permit and an attached electrical permit for bonding. Ask who will handle both and whether the estimate includes the fees.</p><p><a href="https://www.orlando.gov/Check-Your-Address">Check your city limits</a> first. An Orlando mailing address alone does not settle jurisdiction.</p>',
        f'<h3>Replacing mesh on an existing frame?</h3><p>Tell the permit office exactly what will change. Replacing fabric, rebuilding a bent roof rail and adding a solid roof are different projects. For unincorporated Orange County, start with the <a href="{COUNTY}">county repair guide</a> and confirm the scope with Building Safety.</p><p>'+'<a href="@/pool-enclosures/">Plan your new pool enclosure</a>'+'</p>','orlando-permits')
    if k=='repair-or-rescreen':
        return block('A second visit','What if two more panels fail?',
        '<p>Suppose a bid lists $60 per side panel, $90 per roof panel and a $150 visit minimum. Two side panels and one roof panel cost $210. If two other side panels fail later, their $120 subtotal would trigger another $150 minimum. Two visits would cost $360. Including all five at once would cost $330 at those same rates.</p>',
        '<h3>When does that change the decision?</h3><p>Compare the cost of repairing the panels you know about with your full rescreen quote. If the difference is less than a return visit, inspect the adjoining mesh before choosing. Treat future damage as a possibility, never a certainty.</p><p><a href="@/screen-repair/#panel-list">Count the damaged panels</a> or <a href="@/rescreening/">review a full rescreen scope</a>. If the frame also needs replacing, <a href="@/pool-enclosures/#new-cage-cost">compare a new cage with a rescreen</a>.</p>')
    items={
    'patio-porch-screening':('What affects the cost to screen an existing covered porch?', 'Start with what stays: the existing cover, posts and floor. Replacing mesh in a usable frame, fitting new screen framing between existing columns, and constructing a porch that needs its own roof are different quote scopes. Ask the estimator to separate them rather than using a pool cage rescreen rate for a porch.</p><p>Sketch the openings from ground level. Two fixed openings, each measuring 7 ft wide by 8 ft high, give 112 sq ft of clear opening area before any side return or separate doorway is counted. This is an illustrative area, not a material order or a billable quantity. Mark any door opening and its swing separately, and measure the widest object that needs to pass through it.</p><p>Compare itemized totals for mesh, any new screen framing, doors and hardware, access and preparation. If the roof, slab or other structural elements need work, ask for a separate assessment and check <a href="@/enclosure-planning/">the local planning guide</a>. Orlando City Screening prices your own project separately.','What about a recessed entry?', 'Look at the depth between the front door and the outside edge of the porch. Show how a second door would open past the handle and any step. For existing panels, <a href="@/lanai-screening/">check the edges and sweep</a> before ordering a new layout.'),
    'lanai-screening':('Why are bugs getting through my lanai?', 'At dusk, note whether insects gather at the door, along the wall or across the screen. A strip of daylight below the door points to a sweep or fit problem. A gap beside an intact panel may instead be loose spline.','Check the lower bays first','A dog can push mesh out along a rail without tearing it. Count the loose edges separately from holes. If the openings are intact but tiny insects still pass through, <a href="@/screen-mesh/">compare 20 × 20 mesh with standard screen</a>.'),
    'storm-damage-screen-repair':('What moved during the storm?', 'Describe the first change you noticed from a safe location. “Two empty roof bays over the spa, one loose side edge, back door now rubbing” tells an estimator which pieces may need more than new mesh.','Keep two lists','Separate new damage from old brittle mesh. If the frame appears displaced, stay clear and request an assessment before a panel quote. For Orange County, review the <a href="'+COUNTY+'">repair guide</a> with the installer. For mesh alone, <a href="@/screen-repair/#panel-list">make a panel list</a>.'),
    'screen-mesh':('Try two samples in the same opening', 'Compare the samples against a bright patch of sky and then against shaded plants. Stand where you normally sit. A weave that almost disappears against a hedge can stand out against reflected water.', 'Ask for a mixed-mesh option','For a lanai with pets and tiny insects, ask for separate lines for reinforced lower bays and fine mesh above. The <a href="https://www.phifer.com/product/no-see-um-20-20-pp/">20 × 20 product guide</a> describes the insects the finer weave targets. Confirm the door sweep closes the gap underneath, too.')}
    h,p,h2,p2=items[k]
    return block('Project checklist',h,f'<p>{p}</p>',f'<h3>{h2}</h3><p>{p2}</p>')

guide_faq = {
'screen-door-repair':[
 ('Does a torn door screen need an entirely new door?', 'Not necessarily. Ask whether a new mesh insert and spline can be fitted to the existing frame. Frame condition and mounting details need assessment.'),
 ('Can new mesh fix a gap under the door?', 'A gap at the threshold may involve door fit or the sweep rather than the mesh. Ask about the actual opening and whether hardware-only work is available.'),
 ('Should I force a door that will not latch?', 'No. Keep a potentially damaged structure clear. If the door is part of the pool safety barrier, prevent unsupervised access until qualified assessment.')],
'orlando-pool-screen-companies':[
 ('Who has the lowest price for my panels?', 'Use the <a href="@/pool-screen-price-tracker/">panel tracker</a> to check a particular mix of openings. The examples exclude unpublished prices. Ask for the total for your address and compare the same mesh, scope and warranty.'),
 ('Does a visit minimum get added to labor?', 'A minimum sets a floor for the work covered by that charge. If the work costs $125 and the minimum is $150, the covered work costs $150. A separately billed trip fee goes in extras. Ask which arrangement applies.'),
 ('Can I compare a full rescreen with a few panels here?', 'Use the <a href="@/repair-or-rescreen/">repair versus rescreen calculator</a> for that decision. The two-quote tool above assumes both estimates cover the same work.')],
'pool-screen-price-tracker':[
 ('Why does a lower panel cost the same as a side panel for one visit?', 'A provider may charge different unit prices but apply the same minimum to both visits. Add a second panel to see when the combined price rises above that minimum.'),
 ('Can I use these numbers for a complete rescreen?', 'Full cages are often priced by surface area. For widespread wear, use the <a href="@/pool-screen-cost/">screen area calculator</a> to compare full rescreen bids.')],
'projects':[
 ('Do the photos show the price of each project?', 'The album descriptions document the scope. They do not establish a final price. Compare your own measurements and access with a written estimate.'),
 ('Which photos should I take before calling?', 'From the ground, get one wide view of the enclosure and one close view of any accessible damaged area. Keep them handy for follow-up. No photos are required for the form.')],
'pool-screen-cost':[
 ('Can I estimate mesh from the length of the pool?', 'Use the outside dimensions of the enclosure. The pool water leaves out the deck, seating and walkways under the roof. If one side meets the house, subtract just that unscreened length from the perimeter.'),
 ('How should I handle a pitched roof?', 'Ask for the measured screen area of the roof and any triangular end panels above the walls. Enter their combined area in the roof field. Leave it blank for a flat approximation. Use ground-level measurements or plans.')],
'repair-or-rescreen':[
 ('Does a visit minimum get added to the panel total?', 'A minimum sets a floor. If the work totals $120 and the minimum is $150, the bill starts at $150. A separate trip charge is different. Ask which applies before you use the calculator.'),
 ('What if my two estimates use different mesh?', 'Request a matching product and scope on both quotes. A full upgrade to fine mesh can make a single standard panel look cheaper than a like-for-like comparison would.')],
'screen-mesh':[
 ('What do 18 × 14 and 20 × 20 mean?', 'The two numbers count strands per inch in each direction. Strand thickness also affects how much of the opening remains clear, so compare samples from the exact product lines.'),
 ('Should the whole cage have pet screen?', 'If the damage is confined to one door, start with a reinforced insert there. If the issue is a gap or closing problem, use the <a href="@/screen-door-repair/">screen door fit and hardware guide</a>. A horizontal rail may also let you change the lower bays while leaving the upper view unchanged.'),
 ('Can Florida Glass privacy screen go on the roof?', 'No. Phifer describes Glas-Shield for lower enclosure panels and vertical walls and excludes roof or horizontal use. Ask a qualified contractor to assess the frame and choose an appropriate screen product.')],
'enclosure-planning':[
 ('Is a covered patio the same as a new screen enclosure?', 'A covered patio may already have posts and a roof. A freestanding cage needs its own support and roof design. Identify every existing support on the sketch before requesting a scope.'),
 ('What paperwork should I ask for before work begins?', 'Ask for a written scope, the approved layout, a list of exclusions and the permit numbers for any required work. Confirm who schedules inspections and how you will get the final record.')]
}


def repair_choice():
    # Keep the whole-cage benchmark fixed to the dated source. Panel prices track new observations.
    examples=[('1 side panel',(0,1,0)),('1 side + 1 roof',(0,1,1)),('2 sides + 1 roof',(0,2,1))]
    rows=''.join(f'<tr><th scope="row">{label}</th><td><a href="@/pool-screen-price-tracker/#compare-{latest["date"]}-{"-".join(map(str,counts))}">{range_for(counts)}</a></td></tr>' for label,counts in examples)
    return block('Orlando · Repair or replace','What does it cost to rescreen a pool cage?',
        f'<p>For a 30 × 15 ft cage with a flat screen roof and three 8 ft walls, a full rescreen works out to <strong>$1,163–$1,721</strong>. That’s 930 sq ft of mesh at <a href="{RATE_A}">FullScreenFix’s one-story rate</a> of $1.25–$1.85 per sq ft, checked December 25, 2026.</p>'
        '<p>Still have tight mesh around a single tear? Price the damaged panels first. If the other panels are brittle, compare the cost of a second visit with a <a href="@/rescreening/#by-size">full rescreen by size</a>.</p>'
        '<p><a href="@/pool-screen-cost/#size-30-15-8-30-0-1">Edit this 30 × 15 ft example</a> or <a href="#calc">compare repairs and a full rescreen for your cage</a>.</p>',
        f'<table class="prices"><caption>One repair visit · {day(latest)}</caption><thead><tr><th scope="col">Damaged mesh</th><th scope="col">Example total</th></tr></thead><tbody>{rows}</tbody></table>'
        f'<p>Select a total to see how each provider prices the same repair. These ranges include applicable minimums from <a href="@/pool-screen-price-tracker/#sources">{len(latest["rates"])} published schedules</a>. Some are starting prices. They exclude frame repairs.</p>'
        '<p>Orlando City Screening prices your project separately. <a href="#estimate">Request a free estimate</a>.</p>', 'repair-costs')
