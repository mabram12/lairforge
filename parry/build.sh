#!/bin/sh
# Joins parry/src/*.js, bundles them with Three.js and writes the single playable page parry/index.html.
set -e
cd "$(dirname "$0")"
[ -d ../node_modules ] || (cd .. && npm install --no-audit --no-fund)
cat src/*.js > .bundle-in.js
../node_modules/.bin/esbuild .bundle-in.js --bundle --minify --format=iife --target=es2018 --charset=utf8 --log-level=warning --outfile=.bundle-out.js
{ cat src/00-head.html; echo '<script>'; cat .bundle-out.js; echo '</script>'; echo '</body>'; echo '</html>'; } > index.html
rm -f .bundle-in.js .bundle-out.js
echo "Built parry/index.html ($(wc -c < index.html) bytes)"
