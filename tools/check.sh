#!/usr/bin/env bash
# Developed by Mohammad Rameez Imdad (Rameez Scripts)
# WhatsApp: https://wa.me/923435347417 (For Custom Projects)
# YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
# release gate: syntax, manifest, branding, no debug logs, version match
cd "$(dirname "$0")/.." || exit 1
fail=0
for f in js/*.js; do node --check "$f" 2>/dev/null || { echo "SYNTAX  $f"; fail=1; }; done
# full compile too: node --check skips errors inside nested functions (a doubled name there kills the whole service worker)
node --no-warnings --experimental-vm-modules -e '
const vm = require("vm"), fs = require("fs"); let bad = 0;
for (const f of process.argv.slice(1)) { const c = fs.readFileSync(f, "utf8");
  try { /^\s*(import|export)\b/m.test(c) ? new vm.SourceTextModule(c) : new vm.Script(c); } catch (e) { console.log(`COMPILE ${f}: ${e.message}`); bad = 1; } }
process.exit(bad);' js/*.js || fail=1
node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8'))" 2>/dev/null || { echo "MANIFEST invalid JSON"; fail=1; }
for f in js/*.js css/*.css *.html tools/*.sh; do
  head -6 "$f" | grep -q "Developed by Mohammad Rameez Imdad (Rameez Scripts)" || { echo "BRANDING $f"; fail=1; }
done
# free for everyone: no licence code may come back
grep -rln "license_api\|licGate\|LIC_PUB" js/ manifest.json && { echo "LICENSE licence code found: the extension is free, no licence server"; fail=1; }
grep -n "console\.log" js/*.js && { echo "DEBUG  console.log left in js/"; fail=1; }
grep -q "STORE_BUILD = false" js/build.js || { echo "BUILD   js/build.js must say STORE_BUILD = false in source"; fail=1; }
for f in *.html; do [ "$(grep -o '<!-- direct-only -->' "$f" | wc -l)" = "$(grep -o '<!-- /direct-only -->' "$f" | wc -l)" ] || { echo "MARKERS $f direct-only open/close count differs"; fail=1; }; done
# really start the background: a const used above its own line compiles fine and kills the worker at launch
bash tools/boot.sh || { echo "BOOT    js/background.js crashed at start"; fail=1; }
ver=$(node -p "require('./manifest.json').version")
grep -q "v$ver · Rameez Scripts" options.html || { echo "VERSION options.html footer is not v$ver"; fail=1; }
# every file the manifest and pages point to exists
for f in $(node -p "const m=require('./manifest.json');[m.background.service_worker,...m.content_scripts.flatMap(c=>c.js),...Object.values(m.icons),m.action.default_popup,m.options_page,m.side_panel.default_path].join(' ')"); do
  [ -f "$f" ] || { echo "MISSING $f"; fail=1; }
done
[ $fail = 0 ] && echo "check ok · v$ver" || { echo "check FAILED"; exit 1; }
