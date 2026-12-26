"""One resident guide per area. Building links are public resources, never permit determinations."""
ORLANDO = ('Orlando address check', 'https://www.orlando.gov/Check-Your-Address')
ORANGE = ('Orange County Fast Track', 'https://fasttrack.ocfl.net/OnlineServices/')
# Help readers find a relevant example without changing the scope of their job.
# Every destination stays a single canonical guide, regardless of the entry point.
EXAMPLES = {
 'screen-repair': [
   ('Orlando', 'Pricing one wall panel and one roof panel together'),
   ('Kissimmee', 'Scheduling a repair between guest stays'),
   ('Dr Phillips', 'Reaching a screen behind landscaping')],
 'pool-enclosures': [
   ('Windermere', 'Comparing a picture window with two standard bays'),
   ('Lake Nona', 'Joining a new enclosure to a covered lanai')],
 'patio-porch-screening': [
   ('Winter Garden', 'Separating patio repairs from an extension'),
   ('Winter Park', 'Matching porch screens in the same sightline')],
 'rescreening': [
   ('Clermont', 'Checking the height from outside a raised deck'),
   ('Windermere', 'Measuring a wide opening before comparing prices')],
 'lanai-screening': [
   ('Lake Nona', 'Telling the screen roof from the solid patio cover'),
   ('Oviedo', 'Checking for gaps around a pet door')],
 'storm-damage-screen-repair': [
   ('Sanford', 'Documenting two missing roof panels'),
   ('Orlando', 'Identifying a roof tear above the pool')],
 'screen-mesh': [
   ('Winter Park', 'Comparing new mesh with older panels'),
   ('Oviedo', 'Reinforcing a lower panel beside a door')],
 'screen-door-repair': [
   ('Kissimmee', 'Checking the latch and the panels next to it')],
 'enclosure-planning': [
   ('Winter Garden', 'Keeping bids on the same drawing'),
   ('Lake Nona', 'Marking the roof line and checking city limits'),
   ('Windermere', 'Checking town boundaries before changing the frame')],
 'pool-screen-cost': [
   ('Clermont', 'When a sloping yard changes access costs'),
   ('Dr Phillips', 'What to show in an access photo')],
 'pool-screen-price-tracker': [
   ('Sanford', 'Two roof panels after a storm'),
   ('Orlando', 'A roof and side panel in one visit')],
}
# Each example is a planning exercise, not an invoice or a claim of work done locally.
CITY = {
'Orlando': (
 'Which office covers your pool deck?',
 'A new cage, a roof change and a torn mesh panel need different estimates. Start with your parcel and the part that needs work.',
 'Run the address check first. An Orlando mailing address can fall outside city limits. For a city property, the residential pool checklist separates a screened roof from a solid one. Mark the roof type and distance to the lot line on your sketch before asking for a new layout.',
 [ORLANDO, ('City pool and spa checklist','https://www.orlando.gov/Building-Development/Permits-Inspections/Get-a-Permit/Permitting-Checklists/Residential-Swimming-Pool-and-Spa-Checklist'), ORANGE],
 'A tear over the water', 'If a roof panel split and a wall panel has pulled away from its edge, photograph both from the deck. Get one price for the roof and another for the additional wall repair on the same visit. Ask whether the wall just needs new spline.', (0,1,1), 'screen-repair'),
'Kissimmee': (
 'Arranging a repair between guest stays',
 'For a rental pool cage, separate urgent door problems from torn panels and plan access with the property manager.',
 'Look up the home before arranging structural work. Kissimmee has its own permits and inspections desk. For a county property, check the county records portal. Ask the manager for the previous enclosure plans and the next gap between stays. Keep gate codes out of the estimate form.',
 [('Kissimmee permits and inspections','https://www.kissimmee.gov/Business-Development/Permits-Inspections'),('Osceola County permit records','https://permits.osceola.org/CitizenAccess/Default.aspx')],
 'Two low panels beside the door', 'Record the two openings individually and note whether the door closes and latches. Request a separate hardware line and completion photos for the manager. Keep access to the pool secured if the latch fails.', (2,0,0), 'screen-door-repair'),
'Winter Park': (
 'Fitting repairs around an existing porch',
 'Keep the view through an older porch consistent by checking the frame, the mesh and the size of each opening.',
 'Look for the original porch or pool plans in your property files. Winter Park lists application forms and a self-service portal under Building & Permitting Services. If you want to move posts or widen a door, mark those changes separately from replacing fabric in the existing openings.',
 [('Winter Park building and permitting','https://cityofwinterpark.org/departments/building-permitting-services/')],
 'A patchwork of old and new screens', 'Compare a sample beside the existing mesh in daylight. If a single replacement stands out, ask for two options covering just that opening or the three adjacent wall panels in the same sightline.', (0,3,0), 'screen-mesh'),
'Windermere': (
 'Keeping the view through a wide pool cage',
 'A wide opening facing the water can have different material and access requirements from a standard wall panel.',
 'Check the town boundary before using a Windermere mailing address for a permit inquiry. The town lists building and zoning contacts together. For an address outside the town, use the county property search to identify the right office. Keep the original beam layout handy if the new design would remove posts.',
 [('Windermere building and zoning','https://www.town.windermere.fl.us/page/building-department/'),ORANGE],
 'One wide opening or two standard bays?', 'A photo taken straight across the deck helps show each upright. The two-panel example below assumes a center post and two conventional bays. Ask for a measured price for a continuous picture window and a separate assessment for any change to the framing.', (0,2,0), 'pool-enclosures'),
'Lake Nona': (
 'Extending the screen beyond a covered lanai',
 'Mark the edge of the existing covered patio before comparing prices for a new screened pool deck.',
 'Start with the street address in the Orlando lookup. If it falls outside city limits, verify the local authority before choosing an application. On your plan, use different outlines for the covered lanai and the proposed screen roof. A community design application may also ask for frame finish and an elevation drawing.',
 [ORLANDO,ORANGE],
 'Where the two roofs meet', 'For a repair, distinguish the solid porch cover from the screen roof over the pool. Mark the affected roof bay on a photo. Water dripping at the joint may need a separate gutter or flashing assessment, which a mesh price does not cover.', (0,0,1), 'enclosure-planning'),
'Dr Phillips': (
 'Planning access to the back of the cage',
 'A narrow side yard or a planter against the frame can change how a crew reaches damaged mesh.',
 'Search the address or parcel in Orange County Fast Track. If your mailing address says Orlando, check the city boundary as well. Find any records for a deck extension and mark where the enclosure meets it. For a new frame, ask whether the existing slab needs a separate assessment.',
 [ORANGE,ORLANDO],
 'Panels behind landscaping', 'List obstructions along the route from the driveway. Separate low screen below the horizontal rail from standard side mesh above it. Ask whether the crew needs plants moved and whether the quote includes replacing retaining strips.', (1,1,0), 'lanai-screening'),
'Oviedo': (
 'Tracing where insects get through',
 'A damp evening can reveal tiny gaps around a door, loose mesh along an edge or a need for finer screening.',
 'Oviedo offers online permit status and inspection scheduling. If a porch conversion is already in progress, look up its status before adding screen work to the project. Give the installer a drawing showing the door and the fixed openings so the two bids cover the same perimeter.',
 [('Oviedo permits and inspection status','https://cityofoviedo.net/1072/Online-Building-Permit-Applications')],
 'Lower mesh by a pet door', 'Check for daylight beneath the door and a loose edge near the bottom rail. Price the torn lower section first. Ask separately for reinforced fabric in that opening and a new sweep if needed. Changing all the mesh will leave a gap under the door untouched.', (1,0,0), 'screen-mesh'),
'Sanford': (
 'Documenting a storm repair',
 'Separate missing roof panels from shifted rails, loose attachments or a door that has stopped closing.',
 'The Sanford Building Division directs permit inquiries to Citizenserve. For a repair that changes the structure, ask the office how to find the original enclosure record. Keep the original photo, a dated photo of the damage and the contractor’s written scope together.',
 [('Sanford Building Division','https://sanfordfl.gov/government/development-services/building-division/')],
 'Two roof openings after a storm', 'Count missing bays from a sheltered spot. If the frame has moved, keep clear and request an assessment before pricing new fabric. The example below assumes two standard roof openings on an intact frame. Ask to see frame and cable work as separate items.', (0,0,2), 'storm-damage-screen-repair'),
'Winter Garden': (
 'Comparing bids for a patio expansion',
 'Put every quote on the same drawing so a new screen wall, a door and an extension of the pool cage stay separate.',
 'Check whether the lot falls inside Winter Garden. The city lists digital plan submission and revision instructions on its Building page. If the patio design has changed, put the revision date on each sketch you send to bidders. For a county address, check the county record separately.',
 [('Winter Garden building and plan revisions','https://www.cwgdn.com/291/Building'),ORANGE],
 'Where the patio meets the existing screen', 'Mark the panels that will remain after the extension. If one side opening and the two lower sections next to it need new fabric, get a price for those before adding the new wall, door and concrete work to the scope.', (2,1,0), 'patio-porch-screening'),
'Clermont': (
 'How tall is the outside wall?',
 'On a sloped lot, the height above the pool deck and the distance to the ground outside can be very different.',
 'Clermont lists residential permit information and an online route for checking work through its building department. Verify the parcel is within the city before relying on the city record. If a plan shows a raised deck, include the elevation sheet when requesting a replacement enclosure.',
 [('Clermont residential permits','https://www.clermontfl.gov/560/Residential-Permits'),('Clermont online services','https://clermontfl.gov/514/Online-Services')],
 'Two wall panels and a roof bay', 'Take one photo from the deck and another from level ground outside, if accessible. Show any drop beyond the slab. This example uses ordinary side-panel rates. A high wall, upper row of mesh or difficult equipment access may change the quote.', (0,2,1), 'rescreening')
}
