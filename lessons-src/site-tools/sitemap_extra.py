"""Quarto post-render step: add the static share pages and the IR atlas to _site/sitemap.xml.
Quarto's own sitemap lists only the pages it renders; the folders under dsa-simulator/, 3d-vascular-anatomy/ and
interventional-radiology/ are copied as resources, so they are appended here.
Runs from the site/ project directory (cwd) or anywhere, via Quarto's QUARTO_PROJECT_OUTPUT_DIR when set."""
import datetime, os, re, sys

BASE = "https://www.radyssey.com/lessons/"
out = os.environ.get("QUARTO_PROJECT_OUTPUT_DIR") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "site", "_site")
smap = os.path.join(out, "sitemap.xml")
if not os.path.isfile(smap):
    print("sitemap_extra: no sitemap.xml at", smap, "(skipped)"); sys.exit(0)

paths = ["interventional-radiology/", "graf-hip-ultrasound/", "mri-physics/"]
for root in ("dsa-simulator", "3d-vascular-anatomy"):
    top = os.path.join(out, root)
    for d, _, files in os.walk(top):
        if "index.html" in files:
            rel = os.path.relpath(d, out).replace(os.sep, "/")
            paths.append(rel + "/")
paths = sorted(set(paths))

xml = open(smap, encoding="utf8").read()
today = datetime.date.today().isoformat()
add = ""
for p in paths:
    u = BASE + p
    if u in xml: continue
    add += "  <url>\n    <loc>%s</loc>\n    <lastmod>%s</lastmod>\n  </url>\n" % (u, today)
if add:
    xml = xml.replace("</urlset>", add + "</urlset>")
    open(smap, "w", encoding="utf8").write(xml)
print("sitemap_extra: added %d url(s)" % len(re.findall("<loc>", add)))
