#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
fixture=src/content/fagafsnit/zz-innosocia-test-fixture.md
draft=src/content/fagafsnit/zz-innosocia-test-draft.md
[[ ! -e "$fixture" && ! -e "$draft" ]] || { echo 'Testfiler findes allerede; stopper.'; exit 1; }
cleanup(){ rm -f -- "$fixture" "$draft"; }
trap cleanup EXIT
cat > "$fixture" <<'MD'
---
title: "Teknisk testafsnit"
slug: "zz-innosocia-test-fixture"
book: "hovedbogen"
chapter: "Teknisk test"
order: 999998
summary: "Midlertidig test af udgivelsessystemet."
themes: [zz-innosocia-test-tema]
status: udgivet
version: "0.0.1"
updated: "2026-11-27"
author: "Teknisk test"
license: "Testmateriale"
tools: [system-navigator]
---
## Testoverskrift

Unikt testord bibliotekstestordxy.
MD
sed 's/zz-innosocia-test-fixture/zz-innosocia-test-draft/; s/status: udgivet/status: kladde/; s/bibliotekstestordxy/hemmeligkladdexy/' "$fixture" > "$draft"
npm run build
python3 - <<'PY'
from pathlib import Path
import json
p=Path('dist/fagbibliotek')
assert (p/'hovedbogen/zz-innosocia-test-fixture/index.html').is_file()
assert (p/'tema/zz-innosocia-test-tema/index.html').is_file()
assert not (p/'hovedbogen/zz-innosocia-test-draft').exists()
index=json.loads((p/'soeg.json').read_text())
assert any('bibliotekstestordxy' in e['text'] for e in index)
assert not any('hemmeligkladdexy' in e['text'] for e in index)
assert 'Testoverskrift' in (p/'hovedbogen/zz-innosocia-test-fixture/index.html').read_text()
print('Udgivelse, tema og søgeindeks bestået; kladde udeladt.')
PY
cleanup
# Ensure temporary test pages do not survive even if Astro reuses dist.
rm -rf -- dist/fagbibliotek/hovedbogen/zz-innosocia-test-fixture dist/fagbibliotek/tema/zz-innosocia-test-tema
npm run build
python3 - <<'PY'
from pathlib import Path
import json
p=Path('dist')
assert not any('zz-innosocia-test' in str(f) for f in p.rglob('*'))
assert not any('bibliotekstestordxy' in e['text'] for e in json.loads((p/'fagbibliotek/soeg.json').read_text()))
for path in ['apps','ideer','projekter','architecture','build-log','downloads','now','samarbejde','status']:
    assert not (p/path/'index.html').exists(), path
for path in ['index.html','vaerktoejer/index.html','vaerktoejer/system-navigator/index.html','fagbibliotek/index.html','fagbibliotek/hovedbogen/index.html','principper/index.html','privacy/index.html','om/index.html']:
    assert (p/path).is_file(), path
print('ENDELIG BUILD BESTÅET – ingen testafsnit eller tidligere projektsider i dist.')
PY
