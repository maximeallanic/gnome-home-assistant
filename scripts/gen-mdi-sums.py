#!/usr/bin/env python3
"""Regenerate extension/home-assistant@maximeallanic.github.io/mdi-sha256.json from the npm tarball of @mdi/svg.

Usage: gen-mdi-sums.py <svg-VERSION.tgz> (the version must be the one pinned as MDI_VERSION in icons.js).
The tarball comes from https://registry.npmjs.org/@mdi/svg/-/svg-VERSION.tgz; the files jsDelivr serves under
/npm/@mdi/svg@VERSION/svg/ are byte-identical to the ones in it.
"""
import hashlib, json, sys, tarfile
from pathlib import Path

sums = {}
with tarfile.open(sys.argv[1]) as tar:
    for m in tar:
        p = Path(m.name)
        if m.isfile() and p.parent.as_posix() == 'package/svg' and p.suffix == '.svg':
            sums[p.stem] = hashlib.sha256(tar.extractfile(m).read()).hexdigest()
out = Path(__file__).resolve().parent.parent / 'extension/home-assistant@maximeallanic.github.io/mdi-sha256.json'
out.write_text(json.dumps(dict(sorted(sums.items())), separators=(',', ':')) + '\n')
print(f'{len(sums)} icons -> {out}')
