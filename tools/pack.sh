#!/usr/bin/env bash
# Developed by Mohammad Rameez Imdad (Rameez Scripts)
# WhatsApp: https://wa.me/923435347417 (For Custom Projects)
# YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
# Web Store zip: runs the checks, leaves out dev files (*.md, tools/, dist/)
cd "$(dirname "$0")/.." || exit 1
bash tools/check.sh || exit 1
ver=$(node -p "require('./manifest.json').version")
mkdir -p dist
python3 - "$ver" <<'PY'
import os, re, sys, zipfile
ver = sys.argv[1]
skip_dirs = {'tools', 'dist', '.git'}
CUT = re.compile(r'<!-- direct-only -->.*?<!-- /direct-only -->', re.S)
files = []
for root, dirs, names in os.walk('.'):
    dirs[:] = [d for d in dirs if d not in skip_dirs]
    files += [os.path.join(root, n) for n in names if not n.endswith('.md') and n != 'status.json' and not (n == 'files.txt' and root.endswith('updater'))]  # files.txt is written fresh below
for kind in ('direct', 'store'):
    out = f'dist/wa-ai-reply-v{ver}-{kind}.zip'
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        for p in files:
            arc = os.path.relpath(p, '.')
            if kind == 'store' and arc.startswith('updater' + os.sep):
                continue  # store copies update through the store
            if kind == 'store' and (arc == os.path.join('js', 'build.js') or arc.endswith('.html')):
                txt = open(p, encoding='utf-8').read()
                if arc.endswith('build.js'):
                    assert 'STORE_BUILD = false' in txt, 'build flag not found'
                    txt = txt.replace('STORE_BUILD = false', 'STORE_BUILD = true')  # store copy never sends without review
                else:
                    txt = CUT.sub('', txt)
                    assert 'direct-only' not in txt, f'unbalanced marker in {arc}'
                z.writestr(arc, txt)
            else:
                z.write(p, arc)
        if kind == 'direct':  # what this version ships: the updater removes files a later version drops
            arcs = sorted({os.path.relpath(p, '.').replace(os.sep, '/') for p in files} | {'updater/files.txt'})
            z.writestr('updater/files.txt', '\n'.join(arcs) + '\n')
    print(out, round(os.path.getsize(out) / 1048576, 2), 'MB')
PY
