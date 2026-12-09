#!/bin/sh
# Builds, checks and publishes dist/ to the gh-pages branch, which GitHub Pages serves.
set -e
root=$(git rev-parse --show-toplevel)
cd "$root"
URL=https://vichoeven.github.io npm run check
remote=$(git remote get-url origin)
name=$(git config user.name)
email=$(git config user.email)
tmp=$(mktemp -d)
cp -R dist/. "$tmp"
touch "$tmp/.nojekyll"
cd "$tmp"
git init -q -b gh-pages
git add -A
git -c user.name="$name" -c user.email="$email" commit -q -m "Deploy"
git push -f "$remote" gh-pages
rm -rf "$tmp"
echo "Gepubliceerd. Het kan een minuutje duren voor de wijziging zichtbaar is."
