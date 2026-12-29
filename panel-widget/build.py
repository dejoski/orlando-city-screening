"""Generate a standalone Worker without replacing the site's estimate or inbox handlers."""
import json
from pathlib import Path
here=Path(__file__).resolve().parent
snapshot=json.loads((here.parent/'prices.json').read_text())[-1]
assert all(r.get('quoteOnlyAt',3)>2 for r in snapshot['rates'])
frame='<iframe title="Pool screen repair visit comparison" src="https://orlandocityscreening.top/pool-screen-widget/embed/" width="100%" height="720" style="border:0" loading="lazy" referrerpolicy="no-referrer"></iframe>'
widget=(here/'widget.html').read_text().replace('__SNAPSHOT__',json.dumps(snapshot).replace('<',r'\u003c'))
share=(here/'share.html').read_text().replace('__FRAME__',frame)
out='const widget='+json.dumps(widget)+';\nconst share='+json.dumps(share)+';\n'+(here/'serve.mjs').read_text()
(here/'dist').mkdir(exist_ok=True)
(here/'dist/worker.mjs').write_text(out)
