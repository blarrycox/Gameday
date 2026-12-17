#!/bin/sh
# usage: sh tests/bump-version.sh 0.8.2  — sets the version on the menu/Settings (app.js) and on every script link (index.html, so phones load the new files)
set -e; v="$1"; [ -n "$v" ] || { echo "usage: $0 X.Y.Z"; exit 1; }
cd "$(dirname "$0")/.."
sed -i -E "s/const VERSION='[0-9.]+'/const VERSION='$v'/" app.js
sed -i -E "s/\.js\?v=[0-9.]+\"/.js?v=$v\"/g" index.html
grep -o "const VERSION='[0-9.]*'" app.js; grep -c "?v=$v" index.html
