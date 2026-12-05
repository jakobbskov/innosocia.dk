from pathlib import Path
import xml.etree.ElementTree as ET

dist = Path("dist")
for name in ("index.html", "robots.txt", "favicon.svg", "sitemap-index.xml"):
    assert (dist / name).is_file(), f"Missing {name}"
html = (dist / "index.html").read_text(encoding="utf-8")
assert "Fra videnskabelig viden til socialfaglig handling" in html
assert "Under udvikling" in html
assert "<script" not in html.lower(), "Unexpected JavaScript"
for p in dist.rglob("*"):
    if p.is_file():
        assert p.relative_to(dist).as_posix() in ("index.html", "robots.txt", "favicon.svg", "sitemap-index.xml") or (p.parent == dist and p.name.startswith("sitemap-") and p.suffix == ".xml") or (p.parent == dist / "_astro" and p.suffix == ".css"), f"Unexpected published file: {p}"
ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
urls = []
for p in dist.glob("sitemap-*.xml"):
    if p.name != "sitemap-index.xml":
        urls += [e.text for e in ET.parse(p).findall(".//s:url/s:loc", ns)]
assert urls == ["https://innosocia.dk/"], f"Unexpected sitemap URLs: {urls}"
print("Landing-only build verified")
