"""Writes the list of files, and a fingerprint of each, into app/sw.js. Run before every release: python3 tools/pack.py"""
import hashlib, pathlib, re
app = pathlib.Path(__file__).resolve().parent.parent / 'app'
files = sorted(p for p in app.rglob('*') if p.is_file() and p.name not in ('sw.js',) and not p.name.startswith('.'))
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()[:16]
every = {str(p.relative_to(app)): sha(p) for p in files}
names = {k: v for k, v in every.items() if not k.startswith('vendor/')}
later = {k: v for k, v in every.items() if k.startswith('vendor/')}  # fetched on first use, then kept
version = re.search(r"VERSION='([^']+)'", (app / 'js/version.js').read_text()).group(1)
build = version + '-' + hashlib.sha256(repr(every).encode()).hexdigest()[:8]
sw = (app / 'sw.js').read_text()
sw = re.sub(r"const BUILD='[^']*';", f"const BUILD='{build}';", sw)
sw = re.sub(r"const FILES=\{.*?\};", lambda m: "const FILES={\n" + ',\n'.join(f" '{k}':'{v}'" for k, v in names.items()) + '\n};', sw, flags=re.S)
sw = re.sub(r"const LATER=\{.*?\};", lambda m: "const LATER={\n" + ',\n'.join(f" '{k}':'{v}'" for k, v in later.items()) + '\n};', sw, flags=re.S)
(app / 'sw.js').write_text(sw)
print(build, len(names), 'files')
