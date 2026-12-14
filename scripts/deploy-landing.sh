#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
[[ "$(git branch --show-current)" == main ]] || { echo "Deploy only from main"; exit 1; }
[[ -z "$(git status --porcelain)" ]] || { echo "Working tree is not clean"; exit 1; }
[[ "$(git rev-parse HEAD)" == "$(git rev-parse origin/main)" ]] || { echo "main must match origin/main"; exit 1; }
REMOTE="jakob@192.168.1.186:/var/www/innosocia.dk/"
node -e 'const [a,b,c]=process.versions.node.split(".").map(Number);if(a<22||(a===22&&(b<23||(b===23&&c<4))))process.exit(1)'
npm ci
npm audit --audit-level=low
node --test tests/system-navigator.test.mjs tests/lab.test.mjs
npm run build
python3 scripts/check-landing.py
BACKUP="$(mktemp -d "$HOME/innosocia-rollback.XXXXXXXX")"
echo "Backup: $BACKUP"
rsync -av "$REMOTE" "$BACKUP/"
rsync -avn --delete dist/ "$REMOTE"
read -r -p "Deploy this landing build and remove obsolete live files? Type JA: " answer
[[ "$answer" == JA ]] || { echo "Cancelled; no live changes"; exit 1; }
rsync -av --delete dist/ "$REMOTE"
for url in https://innosocia.dk/ https://www.innosocia.dk/; do
  body="$(curl -fsSL --max-time 30 "$url")"
  [[ "$body" == *"Prøv Innosocia Lab"* && "$body" == *"Under udvikling"* ]] || { echo "Unexpected response at $url"; exit 1; }
  lab="$(curl -fsSL --max-time 30 "${url}lab/")"
  [[ "$lab" == *'src="lab.js"'* ]] || { echo "Lab unavailable at $url"; exit 1; }
  for asset in lab.js lab.css; do
    curl -fsSL --max-time 30 "${url}lab/$asset" | cmp - "dist/lab/$asset"
  done
  echo "Verified: $url"
done
curl -fsS --max-time 30 https://innosocia.dk/sitemap-index.xml >/dev/null
for path in vaerktoejer/ vaerktoejer/system-navigator/ fagbibliotek/; do
  tmp="$(mktemp)"
  status="$(curl -sSL --max-time 30 -o "$tmp" -w '%{http_code}' "https://innosocia.dk/$path")"
  if [[ "$status" == 200 ]]; then
    grep -q 'Prøv Innosocia Lab' "$tmp" || { rm -f "$tmp"; echo "Unexpected legacy response: $path"; exit 1; }
  elif [[ "$status" != 404 && "$status" != 410 ]]; then
    rm -f "$tmp"; echo "Unexpected HTTP $status: $path"; exit 1
  fi
  rm -f "$tmp"
done
echo "Deploy verified. Rollback snapshot: $BACKUP"
