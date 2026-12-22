"""City substance for location pages: county, permitting, housing stock, HOA reality.
Permit facts: Florida HB 803 (eff. July 1, 2026) requires local governments to exempt
non-structural work under $7,500 on single-family homes outside flood hazard areas,
but only after a written exemption request; structural work (a new enclosure frame)
still needs a permit. Panel repair and rescreening are non-structural mesh work.
"""
HB803 = ("Since July 1, 2026, Florida HB 803 requires local building departments to exempt "
"non-structural work valued under $7,500 on a single-family home from permit requirements, "
"provided the property is not in a flood hazard area and a written exemption request is filed first. "
"Replacing screen mesh is non-structural, so most panel repairs and rescreens fall on the exempt side; "
"a brand-new enclosure frame is structural and still goes through permitting and inspection. "
"The exemption is never automatic and a project may not be split to stay under the limit.")

CITY = {
'Orlando': dict(county='Orange County', zips='32801–32837',
 stock="Orlando pool homes span 1960s block houses in College Park and Conway with low, flat-roof cages, to two-story enclosures over newer builds in Lake Nona and Horizon West's eastern edge. Older cages often have corroded fasteners and spline channels that decide whether a panel swap stays a panel swap.",
 permit="Inside city limits the City of Orlando Permitting Services reviews new enclosure structures; unincorporated addresses fall to Orange County. Which office applies depends on the parcel, not the mailing city, so the estimate should confirm jurisdiction before anyone promises a timeline.",
 hoa="HOA architectural review is the usual delay in master-planned Orlando neighborhoods: frame color (bronze vs white), roof profile and setback from the rear lot line are commonly regulated even when the county permit is straightforward."),
'Kissimmee': dict(county='Osceola County', zips='34741–34747',
 stock="Kissimmee mixes owner-occupied pool homes in Buenaventura Lakes and Mill Run with short-term-rental villas near the US-192 corridor, where guest turnover means screen doors, latches and lower wall panels take the damage first. Rental cages also get inspected by management companies, so torn panels become a booking problem, not just a bug problem.",
 permit="City of Kissimmee Building Services handles permits inside city limits; much of the 34744/34747 pool stock sits in unincorporated Osceola County and goes through the county instead. Vacation-rental licensing is separate from building permits and does not cover enclosure work.",
 hoa="Many Kissimmee subdivisions and nearly all resort communities require architectural approval for a new enclosure, and rental HOAs often dictate frame color so cages match across the street."),
'Winter Park': dict(county='Orange County', zips='32789–32792',
 stock="Winter Park enclosures skew older and larger: lakefront homes around Lake Maitland and Lake Virginia carry tall mansard cages from the 1980s and 90s, where roof panels are oversized and access over water decides the labor. Tree canopy means leaf load and algae on north-facing mesh.",
 permit="The City of Winter Park Building Department is known for careful plan review, and lakefront lots can add setback and floodplain questions on top of the structural permit for a new cage. Rescreening existing mesh stays non-structural.",
 hoa="Winter Park's older neighborhoods often have deed restrictions rather than active HOAs, but the city itself regulates enclosure height and placement relative to the house, which matters more here than in newer suburbs."),
'Windermere': dict(county='Orange County', zips='34786',
 stock="Windermere and the Butler Chain lakefronts hold some of the largest residential enclosures in Central Florida — wide-span, two-story cages over pool, spa and summer kitchen. At that scale a full rescreen is measured in thousands of square feet of mesh, and roof-panel access planning drives the quote.",
 permit="Town of Windermere addresses permit through the town; Isleworth, Keene's Pointe and most of 34786 are unincorporated Orange County. Lakefront parcels need floodplain checked before assuming the HB 803 exemption applies to any work.",
 hoa="Gated-community architectural committees in Windermere review enclosure color, roof shape and screening material, and approval letters are typically required before a county permit application is complete."),
'Lake Nona': dict(county='Orange County', zips='32827',
 stock="Lake Nona is new construction: Laureate Park, VillageWalk and Eagle Creek cages are mostly under fifteen years old, so failures are usually single panels, door hardware and pet or golf-cart damage rather than wholesale mesh rot. Builder-grade spline and fasteners are the weak point.",
 permit="Lake Nona sits inside Orlando city limits, so City of Orlando permitting applies to new structures. Because the housing stock is new, most screen work here is repair-scale and non-structural.",
 hoa="Lake Nona HOAs are active and specific: enclosure frame color, screen type and even visible repair patches can draw a compliance notice, which is why matching mesh and spline matters more than the cheapest panel."),
'Dr Phillips': dict(county='Orange County', zips='32819',
 stock="Dr. Phillips pool homes around Bay Hill and Sand Lake Road date largely from the 1980s–2000s, with mature landscaping pressing on cage walls and roots lifting deck edges. Two-story cages over screened lanais are common, so roof panels often need interior access planning.",
 permit="Dr. Phillips is unincorporated Orange County, so county permitting governs new enclosure structures; there is no city building department. Flood maps around the Sand Lake chain should be checked before relying on any permit exemption.",
 hoa="Bay Hill and Dr. Phillips subdivisions commonly require architectural approval for new enclosures and frame-color changes, while like-for-like rescreening usually passes without a filing."),
'Oviedo': dict(county='Seminole County', zips='32765',
 stock="Oviedo pool homes along the Alafaya corridor and in Live Oak Reserve are mostly 1990s–2010s builds with standard gable cages. Oviedo's tree cover and afternoon storms make roof-panel tears and debris punctures the typical call.",
 permit="City of Oviedo Building Services permits new enclosure structures inside city limits; addresses east toward Chuluota fall to Seminole County. The distinction matters because review timelines and inspection scheduling differ.",
 hoa="Oviedo HOAs generally regulate new enclosure placement and color but leave repair and rescreen work alone, so most jobs here move without an architectural filing."),
'Sanford': dict(county='Seminole County', zips='32771–32773',
 stock="Sanford ranges from historic-district homes near Lake Monroe, where enclosures must respect older architecture, to newer pool subdivisions toward Lake Mary and Heathrow. Older cages near the lake show more corrosion from humidity and storm exposure.",
 permit="City of Sanford permits new structures inside city limits, with Seminole County handling unincorporated addresses. Properties near Lake Monroe and the St. Johns floodplain need the flood-hazard check before any HB 803 exemption is assumed.",
 hoa="Historic-district and HOA rules both appear in Sanford: new enclosures near downtown can face design review, while subdivision HOAs focus on frame color and rear-yard placement."),
'Winter Garden': dict(county='Orange County', zips='34787',
 stock="Winter Garden splits between historic downtown homes near Plant Street and the Horizon West master-planned villages, where cages are new, HOA-regulated and often paired with summer kitchens. Stoneybrook and Independence homes are entering the age where original mesh starts failing panel by panel.",
 permit="City of Winter Garden Building Services covers city addresses; Horizon West villages are largely unincorporated Orange County despite the Winter Garden mailing address, so jurisdiction must be confirmed by parcel.",
 hoa="Horizon West HOAs are among the strictest in the area on enclosure color, roof profile and screen material, and architectural approval is effectively a prerequisite to a new cage."),
'Clermont': dict(county='Lake County', zips='34711–34715',
 stock="Clermont's hill-country lots mean sloped decks and enclosures stepped into grade, which complicates both new-cage footings and rescreen access. South Lake pool homes in Kings Ridge, Legends and Summit Greens are reaching first-rescreen age together.",
 permit="City of Clermont permits inside city limits; much of the 34711/34714 pool stock is unincorporated Lake County. Sloped lots can trigger additional footing and drainage review for a new structure.",
 hoa="Clermont HOAs commonly require architectural approval for new enclosures and restrict frame color to bronze or white to match the subdivision, while repairs proceed without filings."),
}

DETAIL = {
'Orlando': "Neighborhoods like Baldwin Park, Audubon Park and Delaney Park have tight rear-yard access through side gates, so panel dimensions and ladder placement get planned before arrival. Conway and Belle Isle lake lots add dock-side cages where wind off the water tears roof mesh first. Summer afternoon storms track across the city daily from June to September, and most Orlando screen calls spike in the week after the first named storm brushes the coast.",
'Kissimmee': "Around Storey Lake, Windsor Hills and ChampionsGate the cages belong to rental villas booked back to back, so repairs get scheduled between guest stays and photographed for property managers. Poinciana and Buenaventura Lakes owner-occupied homes run older mesh that fails at the spline line. Kissimmee's flat, wet lots also mean algae-darkened lower panels where sprinklers overspray the screen daily.",
'Winter Park': "Homes off Park Avenue and around the Chain of Lakes hide enclosures behind mature oak canopy, and falling limbs are the leading cause of sudden roof-panel loss here. The Rollins College area and Winter Park Pines have smaller cages where a single rescreen crew finishes in a day. Winter Park owners tend to choose finer mesh for no-see-ums drifting off the lakes at dusk.",
'Windermere': "Lake Butler, Lake Down and Lake Tibet frontage means cages engineered for wind exposure off open water, with heavier framing than subdivision standard. Keene's Pointe golf-course lots take the occasional ball strike through wall panels. Access is usually through gated entries, so crew arrival windows get coordinated with community security in advance.",
'Lake Nona': "Laureate Park's alley-loaded lots put enclosures close to rear property lines, and VillageWalk's canal-side cages collect debris after heavy rain. Eagle Creek and NorthLake Park homes are hitting the ten-year mark where original door closers and latches wear out together. Lake Nona buyers also ask about pet-resistant mesh for ground-level panels more than any other area.",
'Dr Phillips': "Restaurant Row traffic aside, the work here is Bay Hill fairway cages, Sand Lake shoreline enclosures and Turkey Lake Road subdivisions with two-story mansard roofs. Screen doors on lanais facing the golf course take cart-path dust and need closer adjustments. Dr. Phillips owners frequently upgrade to tighter weave mesh when rescreening because of lake gnats.",
'Oviedo': "Live Oak Reserve, Alafaya Woods and Twin Rivers account for most Oviedo calls, with standard gable cages over rectangular pools. The Econlockhatchee River corridor brings heavier mosquito pressure, pushing owners toward finer mesh at rescreen time. Oviedo's afternoon storm cell pattern drops oak debris on roof panels through the summer.",
'Sanford': "Mayfair, Lake Forest and the Historic District each present differently: newer subdivision cages, gated lake-community enclosures, and older homes where the cage was added decades after the house. Sanford's riverfront humidity corrodes fasteners faster than inland suburbs. Heathrow and Alaqua Lakes addresses carry a Sanford mailing city but sit in county jurisdiction.",
'Winter Garden': "Downtown Winter Garden's older homes near Lake Apopka have small, low enclosures, while Horizon West villages like Hamlin, Waterleigh and Lakeshore build large cages with summer kitchens and picture-window panels. Stoneybrook West and Independence mesh is aging into its first full rescreen cycle. West Orange Trail neighborhoods ask about privacy mesh on trail-facing walls.",
'Clermont': "Kings Ridge and Legends retirement communities favor low-maintenance rescreens with pet doors worked into wall panels. Summit Greens, Hartwood Marsh and the US-27 corridor subdivisions sit on slopes where cage footings step down the grade. Clermont's elevation brings stronger storm gusts than the Orlando basin, and roof panels on west-facing cages fail first.",
}
