"""Homeowner guides and service-specific answers. No contractor prices or invented jobs."""
from html import escape as e

DOOR_GUIDE_SOURCES = (
    ('Phifer: screen terminology', 'https://www.phifer.com/blog/understanding-window-screen-terms/'),
    ('Wright Products: example lanai screen-door hardware', 'https://wrightproducts.com/products/lanai-corrosion-resistant-hardware-kit/vlant-bz'),
    ('PCA Products: screen-door terms', 'https://www.pcaproducts.com/support/common-terms'),
    ('Florida Statutes §515.29', 'https://www.flsenate.gov/Laws/Statutes/2026/515.29'),
    ('CPSC: drowning prevention', 'https://www.cpsc.gov/safety-education/neighborhood-safety-network/toolkits/drowning-prevention'),
)

topics={
'screen-repair':[
('What counts as one panel?', 'Look for the aluminum rails around the tear. Each opening between rails holds its own piece of screen. Three holes inside one opening may need just one panel. A rip crossing a rail can involve two.'),
('Does a loose edge need new mesh?', 'If the material came out of the groove in one piece, ask whether it can be secured again with new spline. A frayed edge may leave too little material to pull taut. A damaged groove needs a closer look before a new panel goes in. For a door insert or a door that does not close properly, use the <a href="@/screen-door-repair/">screen door troubleshooting guide</a>.'),
('Why quote wall and roof panels separately?', 'Two openings can be the same size but take different amounts of work. A wall beside an open deck is easier to reach than a roof panel above water. Separate the counts in your request and mention planters, a spa or a narrow side yard.'),
('Will one new panel match the old screen?', 'Compare the color and weave in daylight. Even a close match can look darker beside weathered mesh. If the tear sits directly in your view from the house, ask for a sample before deciding whether to replace adjoining panels.')],
'rescreening':[
('What should a full rescreen quote include?', 'Check the list of openings against the cage. Ask whether it includes the roof, wall panels, transoms over doors, door inserts and removal of old material. Look for a separate line for any hardware or frame repairs.'),
('Why does a 600 sq ft pool deck need more than 600 sq ft of mesh?', 'A 30 by 20 ft deck has a 600 sq ft footprint. If the two ends and one long side are screened to 8 ft, the walls alone add 560 sq ft. A sloped roof adds more surface than a flat one.'),
('Should every opening use the same mesh?', 'One product keeps the appearance consistent. If pets press against the bottom panels or tiny insects are the main problem, ask for separate options by section. Confirm the frame can accommodate each choice.'),
('Can I reuse the doors?', 'Ask for the door leaf, hinges, sweep, latch and closer to be assessed separately. A mesh replacement can leave a worn sweep untouched. Listing each item makes competing quotes easier to compare. The <a href="@/screen-door-repair/">screen door repair checklist</a> helps identify what to ask about.')],
'pool-enclosures':[
('Can I get a quote while the pool is still being designed?', 'A dimensioned deck plan is a useful starting point. Mark the edge of the proposed deck, house wall, equipment and any raised spa. Ask the pool builder and enclosure installer to agree on where the frame will meet the deck.'),
('Where should the screen doors go?', 'Trace the route from the house to the lawn and pool equipment. Sketch how a door would swing beside loungers or steps. A door in the busiest corner can make an otherwise roomy deck feel tight.'),
('What changes the cost of a new pool cage?', 'Two pools of similar size can have very different footprints once you include seating, dining space and the path around the water. Ask for frame, mesh, roof style, doors, engineering and site work to be shown separately.'),
('What should I have ready for a design discussion?', 'Gather your survey, a deck sketch and any association guidelines on finishes or roof lines. Take one view from the house and one looking back from the yard. Ask who handles drawings, applications and inspections.')],
'patio-porch-screening':[
('Can the existing columns be part of the layout?', 'A clear view of each post, the slab edge and the underside of the roof helps the installer plan the bays. Mention uneven paving or decorative trim that runs across a proposed opening.'),
('What if my patio has no roof?', 'Describe the space as an open slab or deck. An enclosure that needs overhead structure has a different scope from fitting screens between existing columns. Decide whether the goal is shade, rain cover or fewer insects.'),
('How do I keep the view from my porch?', 'Look across the yard while seated. Mark the line of sight on a photo so the proposed rails can be discussed before fabrication. Consider the route from a kitchen door to the yard at the same time.'),
('Can I screen just the front entry?', 'For a recessed entry, note the width and height at the outer opening, which way the front door opens and where packages usually go. Include any steps, sidelights and doorbell equipment in the photo.')],
'lanai-screening':[
('What if bugs still get in through a screened lanai?', 'Look for gaps under the door, loose spline at the corners and openings around columns. Note whether you see insects near a particular edge or across several intact panels. Changing the weave does little for an open gap.'),
('Can I replace only the lower row?', 'A horizontal rail may separate the lower panels into their own bays. Count the openings below that rail and check whether the upper mesh appears intact. Ask for the lower row and the entire wall as separate options.'),
('Which mesh works near a seating area?', 'Hold samples against the view at the time of day you use the lanai. Compare how easily you can see the yard, how much breeze you feel and whether small insects are an issue.'),
('How do I describe a corner lanai?', 'Stand at the sliding door and label the walls left, front and right. For each open side, list the number of bays and whether it contains a door. Mention any existing solid knee walls below the mesh.')],
'storm-damage-screen-repair':[
('What should I include in a storm repair request?', 'Separate missing panels, hanging edges and holes from changes to the frame. A door that no longer lines up or a rail that looks different from its neighbor is useful information even if the screen is intact.'),
('Which photos are most useful?', 'From a safe spot on the ground, capture the full enclosure and one view of each affected side. Use zoom for high panels. If a section cannot be seen safely, mark it as unknown.'),
('Should I ask for a rescreen after a storm?', 'Count the panels that failed during the storm and note which other panels were already worn. Ask for one scope covering recent damage and another covering older mesh so you can see the difference in cost.'),
('What if part of the frame looks bent?', 'Describe the location in relation to the house, a door or a corner. Request a frame assessment before relying on a mesh-only price. A photo alone cannot establish whether the structure is sound.')]}
guides={
'orlando-pool-screen-companies':('Compare Orlando pool screen repair companies','panel','Check two panel repair bids and compare published minimums.','screen-repair'),
'pool-screen-price-tracker':('Orlando pool screen repair price tracker','panel','Compare Orlando pool screen repair prices for lower, wall and roof panels with visit minimums included.','screen-repair'),
'projects':('Orlando City Screening projects and reviews','cage','Browse two documented Orlando City Screening projects, from a full rescreen to a covered porch and new enclosure.',''),
'pool-screen-cost':('Pool cage rescreening cost calculator','pool','Estimate screen area and compare a planning range with the rates on a written quote.','rescreening'),
'repair-or-rescreen':('Repair or rescreen your pool cage?','panel','Compare the cost of fixing damaged panels with the price of a complete rescreen.','screen-repair'),
'screen-mesh':('Pool screen mesh comparison','patio','Compare standard 18 × 14, fine 20 × 20 and reinforced screen for a pool cage or lanai.','rescreening'),
'enclosure-planning':('Orlando pool enclosure costs and permits','cage','Find the right local office and prepare a deck plan before requesting a new enclosure.','pool-enclosures'),
'screen-door-repair':('Pool cage screen door won’t close or has a gap? Orlando homeowner guide','panel','Identify the symptom, prepare a few safe photos and ask the right questions about your hinged pool cage or lanai screen door.','screen-repair')}
GUIDE_LINK_LABELS = {
    'orlando-pool-screen-companies': 'Compare repair companies',
    'pool-screen-price-tracker': 'Panel price tracker',
    'projects': 'Projects & reviews',
    'pool-screen-cost': 'Rescreen cost calculator',
    'repair-or-rescreen': 'Repair vs. rescreen',
    'screen-mesh': 'Compare mesh',
    'enclosure-planning': 'Local planning guide',
    'screen-door-repair': 'Screen door troubleshooting guide',
}

def links(current):
    if GUIDE_LINK_LABELS.keys() != guides.keys():
        raise ValueError('Guide navigation labels must match guide keys')
    return '<div class="wrap more resources">'+''.join(f'<a href="@/{k}/">{e(GUIDE_LINK_LABELS[k])}</a>' for k in guides if k!=current)+'</div>'
def fields(items):
    return ''.join(f'<label>{label}<input type="number" min="{low}" max="{high}" step="{step}" value="{v}" required name="{key}"></label>' for key,label,low,high,step,v in items)
def tool(key):
    if key=='pool-screen-cost':
        inputs=fields([('length','Length (ft)',1,300,0.1,30),('width','Width (ft)',1,300,0.1,20),('height','Wall height (ft)',1,50,0.1,8),('open','Unscreened wall length (ft)',0,1200,0.1,30),('low','Low rate ($/sq ft)',0.01,100,0.01,0.75),('high','High rate ($/sq ft)',0.01,100,0.01,1.50)])
        heading='How much screen do you need?'
        note='Use the enclosure dimensions, including the deck. Enter the total length of walls against the house. Use zero for a freestanding cage.'
        explain='This model adds the flat roof footprint to the screened perimeter times wall height. A 30 × 20 ft enclosure with 8 ft walls and one unscreened 30 ft side has about 1,160 sq ft of screen. Pitched roofs, cutouts, waste, access and hardware can change a quote.'
        source='Starting rates are general <a href="https://homeguide.com/costs/pool-screen-enclosure-repair-cost">HomeGuide benchmarks</a>. They are independent estimates, not Orlando City Screening prices. Replace them with local rates when available.'
    else:
        inputs=fields([('walls','Side panels',0,250,1,2),('side','Price per side panel ($)',0,10000,0.01,60),('roofs','Roof panels',0,250,1,1),('roof','Price per roof panel ($)',0,10000,0.01,90),('minimum','Minimum visit charge ($)',0,50000,0.01,150),('whole','Full rescreen quote ($)',1,1000000,0.01,1800)])
        heading='Compare two quotes'
        note='Replace the example prices with your own estimates. Enter zero for an unused panel type or if there is no minimum.'
        explain='The repair total is the larger of the minimum visit charge and the combined panel costs. The full rescreen price should cover the same mesh type. Ask about any extras that appear on only one quote.'
        source='The sample inputs are hypothetical. If multiple undamaged panels are brittle, ask what another visit would cost. A bent frame needs its own assessment.'
    return f"""<section class="wrap pad pair guide"><div><div class="kicker">Planning calculator</div><h2>{heading}</h2><p>{note}</p><p>{explain}</p><p>{source}</p></div>
    <form class="advice calc" id="calc" data-calc="{key}"><div class="row">{inputs}</div><output aria-live="polite"></output><button class="btn primary">Add details to my request</button>
    <noscript>Enable JavaScript for the calculator or call for a quote.</noscript></form></section>"""
def door_guide():
    rows=[
        ('Torn mesh in the door insert', 'Ask whether the existing frame and spline groove are suitable for a new insert. Spline is the strip that retains screen mesh in its groove.'),
        ('Slams, stays open or stops short', 'Ask whether the closer, latch or alignment needs inspection. A pneumatic closer controls door movement; hardware compatibility depends on the door.'),
        ('Gap at the bottom; insects enter', 'Ask whether the sweep, threshold or fit is damaged or uneven. Replacing intact mesh does not close a physical opening.'),
        ('Dragging, uneven gap, bent rail or storm impact', 'Request a frame and hinge assessment before considering a mesh-only repair. Do not force or adjust a potentially damaged enclosure.'),
    ]
    sources=' · '.join(f'<a href="{e(url)}">{e(label)}</a>' for label,url in DOOR_GUIDE_SOURCES)
    return ('<section class="wrap pad guide" id="door-symptoms"><div class="kicker">Start with what you can see</div>'
        '<h2>What is your screen door doing?</h2><p>This guide covers hinged pool cage and lanai screen doors, not sliding glass doors or house-entry locks. A symptom is a starting point for an assessment, not a remote diagnosis.</p>'
        '<table class="prices"><caption>Symptoms and questions for the estimator</caption><thead><tr><th scope="col">What you notice</th><th scope="col">What to ask about</th></tr></thead><tbody>'
        +''.join(f'<tr><th scope="row">{e(label)}</th><td>{e(detail)}</td></tr>' for label,detail in rows)
        +'</tbody></table><p>A door can have more than one problem. An insert, sweep, latch or closer is not automatically a whole-door replacement. For damaged surrounding wall mesh, <a href="@/screen-repair/#panel-list">count the screen panels separately</a>.</p></section>'
        '<section class="wrap pad pair guide" id="door-photos"><div><div class="kicker">Four-photo quote checklist</div><h2>Before requesting an assessment</h2>'
        '<p>If it is safe to approach, take these four views from ground level. Save them for discussion with the installer. No photos are required for the estimate form.</p><ol><li>Entire door and frame.</li><li>Closer and latch, without dismantling anything.</li><li>Bottom gap, sweep and threshold as visible.</li><li>Surrounding rails or adjacent frame changes.</li></ol>'
        '<p>Describe what happened and when, city, door location, and any adjacent damage. Do not climb, force the door, or remove hardware. Skip photos when access is unsafe.</p>'
        '<p><a class="btn primary" href="@/screen-repair/#estimate">Ask about screen repair</a></p>'
        '<p>Hardware-only service availability needs confirmation. Ask whether the contractor can assess your particular door and provide an itemized estimate. No standalone hardware-service or price promise is made here.</p></div>'
        '<div class="advice" id="pool-barrier-safety"><div class="kicker">Pool safety comes first</div><h3>If this door is part of your pool safety barrier</h3>'
        '<p>Prevent unsupervised access to the pool until the problem has been assessed by a qualified professional. Ordinary insect mesh and bug sweeps do not establish a compliant safety barrier.</p>'
        '<p><a href="https://www.flsenate.gov/Laws/Statutes/2026/515.29">Florida Statutes §515.29(3)</a> describes outward-opening, self-closing and self-latching pool access gates. Applicability and required barrier features depend on your particular installation. Do not make DIY changes to a required barrier based on this guide. The <a href="https://www.cpsc.gov/safety-education/neighborhood-safety-network/toolkits/drowning-prevention">CPSC drowning-prevention guidance</a> recommends layers of protection, including supervision and barriers.</p></div></section>'
        '<section class="wrap pad guide" id="door-sources"><h2>Sources and further reading</h2><p>'+sources+'</p><p>The hardware examples explain components, not the brands or materials used by Orlando City Screening. For aging mesh in multiple openings, compare <a href="@/rescreening/">full rescreening</a> and <a href="@/screen-mesh/">screen mesh options</a>.</p></section>')

def article(k):
    if k=='screen-door-repair':return door_guide()
    if k in ('pool-screen-cost','repair-or-rescreen'):return tool(k)
    if k=='screen-mesh':
        rows=[('18 × 14 pool screen','Start here for a general pool enclosure. The numbers describe the strand counts per inch in two directions. Check a sample against the view from your pool deck.'),
              ('20 × 20 fine mesh','Smaller openings help screen out tiny insects such as no-see-ums. Compare the breeze and visibility with a standard sample before choosing it for the whole enclosure.'),
              ('Reinforced mesh','For a dog that pushes against a door or lower panel, ask about a heavier fabric in those openings. It can look different from the upper screen. A screen is not a pet restraint.')]
        return '<section class="wrap pad guide"><div class="kicker">Choose by use</div><h2>What bothers you most?</h2><div class="triplet">'+''.join(f'<div><h3>{h}</h3><p>{p}</p></div>' for h,p in rows)+'</div><p>Compare <a href="https://www.phifer.com/screening/pool-and-patio/">manufacturer specifications</a> and ask which products suit your frame. For a patch repair, check the weave of the adjacent panels first.</p></section>'
    rows=[('Orlando','https://www.orlando.gov/Check-Your-Address','Check city limits first. An Orlando mailing address can also be in unincorporated Orange County. Use the map before choosing a permit office.'),
          ('Kissimmee','https://www.kissimmee.gov/Business-Development/Permits-Inspections','For a property inside the city, start with Permits & Inspections. Describe whether you are enclosing an existing covered slab or adding a new frame and roof.'),
          ('Winter Garden','https://www.cwgdn.com/291/Building','The Building Department links to the online application portal. Ask the installer who will submit the plans and how you will receive the application number.'),
          ('Winter Park','https://cityofwinterpark.org/departments/building-permitting-services/','Use the city’s self-service portal to follow an existing application or arrange inspections. Keep the application number with your enclosure drawings.')]
    return '<section class="wrap pad guide"><div class="kicker">Central Florida</div><h2>What should a new pool enclosure cost?</h2><p>For an initial comparison, <a href="https://homeguide.com/costs/pool-enclosure-cost">HomeGuide</a> reports a broad $4,000 to $14,000 range for screen enclosures. This national figure is a starting point only. Local quotes depend on the design and site.</p><p>Compare a basic enclosure covering the deck with a second layout that includes the dining area. Ask each bidder to separate the frame, roof, mesh and doors from any slab changes, drainage work, plans and fees. Check what each total leaves out.</p><h3>Start with the property address</h3><p>Draw the house wall, pool, deck edge, doors and proposed screened area on one sketch. Keep the survey and any association guidelines with it. Check current requirements directly with your local office.</p><div class="pair local">'+''.join(f'<div><h3>{h}</h3><p>{p}</p><a href="{url}">{h} city resources</a></div>' for h,url,p in rows)+'</div><p>These links are for planning. Confirm service availability for your address before arranging a visit.</p></section>'
