#!/bin/sh
# Concatenates src/ (in filename order) into the single playable page, index.html.
set -e
cd "$(dirname "$0")"
cat src/* > index.html
echo "Built index.html ($(wc -c < index.html) bytes)"
