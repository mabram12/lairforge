#!/bin/sh
# Joins src/*.js (in filename order), bundles them with Three.js as older JavaScript so old browsers such as
# the PS4's can run it, and puts the result into the single playable page, index.html.
set -e
cd "$(dirname "$0")"
[ -d node_modules ] || npm install --no-audit --no-fund
{ cat src/*.js; } > .bundle-in.js
npx esbuild .bundle-in.js --bundle --minify --format=iife --target=es2015 --charset=utf8 --log-level=warning --outfile=.bundle-out.js
{ cat src/00-head.html; echo '<script>'; cat .bundle-out.js; echo '</script>'; echo '</body>'; echo '</html>'; } > index.html
rm -f .bundle-in.js .bundle-out.js
echo "Built index.html ($(wc -c < index.html) bytes)"
