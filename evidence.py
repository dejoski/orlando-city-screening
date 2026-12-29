"""Dated examples shared between the static build and the limited release."""
import csv
from io import StringIO
from compare import pairs_csv

provider = 'https://fullscreenfix.com/pool-screen-repair-orlando-guide'
southern = 'https://www.southernconstructionpools.com/guides/pool-cage-rescreen-cost/'
gallery = 'https://www.buildzoom.com/contractor/orlando-city-screening-llc/photos'
widget = 'https://orlandocityscreening.top/pool-screen-widget/'

def section(anchor, eyebrow, title, left, right):
    return (f'<section class="wrap pad pair guide insight" id="{anchor}"><div><div class="kicker">{eyebrow}</div>'
            f'<h2>{title}</h2>{left}</div><div>{right}</div></section>')

def additions():
    rows=[r for r in csv.DictReader(StringIO(pairs_csv())) if r['observed']=='2026-12-26']
    cheaper=sum(int(r['difference_usd'])>0 for r in rows)
    assert (len(rows),cheaper)==(24,17)
    rates=section('rescreen-cost-examples','Orlando · One-story cages','What’s the average cost to rescreen a pool cage?',
      f'<p><a href="{provider}">FullScreenFix</a> gives a $2,850 standard-mesh example for 1,900 sq ft of screen. <a href="{southern}">Southern Construction</a> describes a quote just under $4,000 for about 1,560 sq ft in Ormond Beach.</p>'
      '<p>These are individual examples. We don’t have enough local invoices to calculate an Orlando average. Ask how much wall and roof mesh the bid covers and whether it includes fasteners.</p>'
      '<p><a href="../projects/#anchor-breakdown">See how fasteners change the price</a></p>',
      '<h3>Same cage, three mesh prices</h3><table class="prices"><caption>930 sq ft of screen · one story</caption><tbody>'
      '<tr><th scope="row">Basic at $1.25</th><td>$1,162.50</td></tr>'
      '<tr><th scope="row">Phifer 18 × 14 at $1.50</th><td>$1,395</td></tr>'
      '<tr><th scope="row">TuffScreen at $1.85</th><td>$1,720.50</td></tr></tbody></table>'
      f'<p>Changing from basic mesh to TuffScreen adds <strong>$558</strong> to this example. The deck measures 30 × 15 ft with a flat roof, three 8 ft walls and a house along one 30 ft side. <a href="{provider}">FullScreenFix rates</a>, checked Dec 29, 2026. Orlando City Screening quotes separately.</p><a href="#calc">Try your measurements</a>')
    work=section('anchor-breakdown','Project comparison','What did each project include?',
      f'<p><a href="{gallery}">View both original photo albums</a>. The first job kept the cage and replaced the mesh and Tapcons. The second removed the porch and pool cage, then added a covered porch and new enclosure.</p>'
      '<p>For the second job, ask for demolition, the 720 sq ft porch roof and the screened enclosure on separate lines. Multiplying the porch footprint by a mesh rate leaves out most of that work.</p>',
      '<h3>How to read a rescreen bid</h3><p>The albums do not give invoice totals. Here is a separate example using 930 sq ft of screen and another company’s rates.</p>'
      '<table class="prices"><caption>One-story example only</caption><tbody><tr><th scope="row">Standard mesh at $1.50</th><td>$1,395.00</td></tr>'
      '<tr><th scope="row">Tapcons at $0.25</th><td>+$232.50</td></tr><tr><th scope="row">Total with anchors</th><td>$1,627.50</td></tr></tbody></table>'
      f'<p><a href="{provider}">FullScreenFix rate sheet</a>, checked Dec 29, 2026. Confirm the area used for each charge.</p><a href="../repair-or-rescreen/#rescreen-cost-examples">Compare mesh costs by size</a>')
    share=section('panel-pair-results','Central Florida · Dec 26, 2026','When does a second trip cost more?',
       f'<p>One visit cost less in <strong>{cheaper} of {len(rows)} modeled comparisons</strong>. Seven were ties. We priced each of six pairs using four providers’ published rates, applying the minimum once or once per trip. These calculations use posted rates.</p>'
       '<p><a href="../orlando-pool-screen-companies/#two-visits">Check all six panel combinations</a></p>',
       '<h3>Have two high panels?</h3><p>Ask whether each opening is a roof or upper wall panel and whether the quote includes access equipment. An upper wall can have its own rate.</p>'
       f'<p><a href="{widget}">Try the two-panel calculator or add it to a neighborhood website</a></p>')
    return {'repair-or-rescreen':('calc',rates),'projects':('porch-project',work),'pool-screen-price-tracker':('history',share)}

def enhance(key,body):
    if key not in ('repair-or-rescreen','projects','pool-screen-price-tracker'): return body
    anchor,addition=additions()[key]
    start=body.index(f'id="{anchor}"')
    end=body.index('</section>',start)+len('</section>')
    return body[:end]+addition+body[end:]
