import hashlib
import os
from pathlib import Path
import shutil
import tempfile

webroot = Path('/var/www/innosocia.dk')
homepage = webroot / 'index.html'
spor = webroot / 'spor/index.html'
expected_homepage = '882c2217ccfc345a2c7de0f7994fc086c2a99954a149113d50c3e65caf799aa5'
expected_spor = '96548b036ce19d019c3ae5934af828c8793518ef8a8e83ae7f3827d38446f35b'
old = '<a class="cta" href="/lab/">Prøv Innosocia Lab →</a>'
new = '<div class="links"><a class="cta" href="/spor/">Åbn Spor</a><a href="/lab/">Prøv Innosocia Lab</a></div>'


def add_link(content):
    text = content.decode('utf-8')
    if new in text:
        return content
    if hashlib.sha256(content).hexdigest() != expected_homepage or text.count(old) != 1:
        raise SystemExit('Forsiden er ændret siden kontrollen. Ingen filer er ændret.')
    return text.replace(old, new, 1).encode('utf-8')


def main():
    if homepage.is_symlink() or spor.is_symlink():
        raise SystemExit('Forventede almindelige HTML-filer. Ingen filer er ændret.')
    if hashlib.sha256(spor.read_bytes()).hexdigest() != expected_spor:
        raise SystemExit('Den forventede Spor 0.4 mangler. Ingen filer er ændret.')
    content = homepage.read_bytes()
    updated = add_link(content)
    if updated == content:
        print('Forsiden har allerede knappen Åbn Spor.')
        return
    backup = Path(tempfile.mkdtemp(prefix='innosocia-forside-backup-', dir=Path.home()))
    shutil.copy2(homepage, backup / 'index.html')
    descriptor, name = tempfile.mkstemp(prefix='.forside-', suffix='.html', dir=webroot)
    try:
        with os.fdopen(descriptor, 'wb') as stream:
            stream.write(updated)
            stream.flush()
            os.fsync(stream.fileno())
        os.chmod(name, homepage.stat().st_mode & 0o777)
        os.replace(name, homepage)
    finally:
        if os.path.exists(name):
            os.unlink(name)
    print('Forsiden har nu knappen Åbn Spor. Backup i ' + str(backup))


if __name__ == '__main__':
    main()
