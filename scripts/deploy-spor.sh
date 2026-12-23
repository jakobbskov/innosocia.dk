#!/usr/bin/env bash
set -euo pipefail

# Publicerer kun den godkendte Spor 0.4 fra repositoryets kildekode.
repository_root="$(git rev-parse --show-toplevel)"
release_checksum="96548b036ce19d019c3ae5934af828c8793518ef8a8e83ae7f3827d38446f35b"
release_directory="$(mktemp -d)"
trap 'rm -rf "$release_directory"' EXIT
git -C "$repository_root" show HEAD:landing/public/spor/index.html > "$release_directory/index.html"
printf '%s  %s\n' "$release_checksum" "$release_directory/index.html" | sha256sum --check --status

remote_program="$(cat <<'PYTHON'
import hashlib
import os
import pathlib
import shutil
import sys
import tempfile

expected = '96548b036ce19d019c3ae5934af828c8793518ef8a8e83ae7f3827d38446f35b'
content = sys.stdin.buffer.read()
if hashlib.sha256(content).hexdigest() != expected:
    sys.exit('Filen matcher ikke den godkendte Spor 0.4. Intet publiceret.')
webroot = pathlib.Path('/var/www/innosocia.dk')
if not webroot.is_dir():
    sys.exit('Den forventede webrod findes ikke. Intet publiceret.')
destination = webroot / 'spor'
target = destination / 'index.html'
if destination.is_symlink() or target.is_symlink():
    sys.exit('Maalet er et symbolsk link. Intet publiceret.')
if target.is_file() and target.read_bytes() == content:
    print('Spor 0.4 ligger allerede i webroden.')
else:
    if target.exists():
        backup = pathlib.Path(tempfile.mkdtemp(prefix='innosocia-spor-backup-', dir=pathlib.Path.home()))
        shutil.copy2(target, backup / 'index.html')
        print('Tidligere Spor gemt i ' + str(backup))
    destination.mkdir(exist_ok=True)
    descriptor, temporary = tempfile.mkstemp(prefix='.spor-', suffix='.html', dir=destination)
    try:
        with os.fdopen(descriptor, 'wb') as stream:
            stream.write(content)
            stream.flush()
            os.fsync(stream.fileno())
        os.chmod(temporary, 0o644)
        os.replace(temporary, target)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)
    print('Spor 0.4 overfoert til ' + str(target))
PYTHON
)"
# Kod programmet til transport, saa HTML kan sendes separat paa stdin.
remote_program_base64="$(printf '%s' "$remote_program" | base64 | tr -d '\n')"
ssh -o BatchMode=yes -o ConnectTimeout=10 jakob@192.168.1.186 \
  "python3 -c 'import base64; exec(base64.b64decode(\"$remote_program_base64\"))'" \
  < "$release_directory/index.html"

for release_url in https://innosocia.dk/spor/ https://www.innosocia.dk/spor/; do
  if ! curl --fail --silent --show-error --location --max-time 30 "$release_url" \
      --output "$release_directory/live.html"; then
    echo "Filen er overfoert, men livekontrollen fejlede ved $release_url" >&2
    exit 1
  fi
  if ! cmp --silent "$release_directory/index.html" "$release_directory/live.html"; then
    echo "Filen er overfoert, men svaret ved $release_url matcher ikke Spor 0.4." >&2
    exit 1
  fi
  echo "Kontrolleret $release_url"
done
echo 'Spor 0.4 er live paa https://innosocia.dk/spor/'
