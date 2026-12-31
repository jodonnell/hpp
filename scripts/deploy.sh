git branch -D deploy
git checkout -b deploy
pnpm build
mv dist/index.html .
cp -R dist/assets/* ./assets/
cp dist/icon.svg .
touch .nojekyll
git add index.html icon.svg .nojekyll
git add assets
git commit -m "deploy commit"
git push origin deploy -f
git checkout main
