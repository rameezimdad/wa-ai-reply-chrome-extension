#!/usr/bin/env bash
# Developed by Mohammad Rameez Imdad (Rameez Scripts)
# WhatsApp: https://wa.me/923435347417 (For Custom Projects)
# YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
# loads js/background.js with a stub chrome: fails on any error at start or when no message listener was added
cd "$(dirname "$0")/.." || exit 1
t=$(mktemp -d) && trap 'rm -rf "$t"' EXIT
cp -r js "$t/js" && cp manifest.json "$t/" && echo '{"type":"module"}' > "$t/package.json"
cat > "$t/run.mjs" <<'JS'
let heard = 0;
const ok = new Proxy(function () {}, { get: (o, k) => k === 'then' || k === Symbol.iterator ? undefined : k === Symbol.toPrimitive ? () => '' : ok, apply: () => Promise.resolve({}) });
const ns = (over = {}) => new Proxy(over, { get: (o, k) => k in o ? o[k] : ok });
globalThis.chrome = ns({ runtime: ns({ id: 'x', getManifest: () => ({ version: '0.0.0' }), getURL: f => `chrome-extension://x/${f}`, onMessage: { addListener: () => heard++ } }) });
globalThis.fetch = () => Promise.reject(new Error('offline'));
process.on('unhandledRejection', () => {});
try { await import('./js/background.js'); } catch (e) { console.log(e.stack.split('\n').slice(0, 2).join(' ')); process.exit(1); }
heard || console.log('no onMessage listener');
process.exit(heard ? 0 : 1);
JS
timeout 30 node --no-warnings "$t/run.mjs"
