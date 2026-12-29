"""Run from the repository root with python3 -B panel-widget/guide_build.py."""
from pathlib import Path
import re,sys,json
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent))
from evidence import additions
sections={}
for path,(after,html) in additions().items():
    marker=re.search(r'id="[^"]+"',html)[0]
    sections['/'+path+'/']=dict(after=after,html=html,marker=marker)
(here/'dist').mkdir(exist_ok=True)
(here/'dist/guide.mjs').write_text('const sections='+json.dumps(sections)+';\n'+(here/'guide.mjs').read_text())
