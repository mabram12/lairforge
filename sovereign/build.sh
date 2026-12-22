#!/bin/sh
# Concatenate the sovereign sources into sovereign/index.html
cd "$(dirname "$0")"
{ cat src/00-head.html; echo '<script type="module">'; cat src/10-setup.js ../src/05-pad.js src/20-rig.js src/30-fx-audio.js src/40-game.js src/50-play.js; echo '</script>'; echo '</body></html>'; } > index.html
echo "Built sovereign/index.html ($(wc -c < index.html) bytes)"
