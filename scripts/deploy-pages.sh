#!/usr/bin/env bash
# Publishes the production build to the gh-pages branch (GitHub Pages source).
# Usage: ./scripts/deploy-pages.sh
set -euo pipefail
cd "$(dirname "$0")/.."

npm run build

TMPDIR_PAGES="$(mktemp -d)"
trap 'rm -rf "$TMPDIR_PAGES"' EXIT

cp -R dist/. "$TMPDIR_PAGES/"
cd "$TMPDIR_PAGES"
git init -b gh-pages -q
git remote add origin https://github.com/rushitavarma28/rematter.git
git add -A
git -c user.name="rushitavarma28" -c user.email="rushitavarma28@users.noreply.github.com" \
  commit -qm "Deploy ReMatter to GitHub Pages"
git push -f origin gh-pages
echo "Deployed: https://rushitavarma28.github.io/rematter/"
