"""Quarto post-render step: move the shared header (_header.html, between <!--rdy-hdr...--> and <!--/rdy-hdr-->)
from inside <main> to the top of <body>, so it sits full width in the same place as on the atlas and lessons."""
import os, pathlib, re

out = pathlib.Path(os.environ.get("QUARTO_PROJECT_OUTPUT_DIR", "_site"))
files = os.environ.get("QUARTO_PROJECT_OUTPUT_FILES", "").split("\n")
paths = [pathlib.Path(f) for f in files if f.endswith(".html")] or list(out.glob("*.html"))
blk = re.compile(r"<!--rdy-hdr[\s\S]*?<!--/rdy-hdr-->\s*")
moved = 0
for p in paths:
    html = p.read_text(encoding="utf-8")
    m = blk.search(html)
    if not m:
        continue
    html = html[:m.start()] + html[m.end():]
    anchor = '<div id="quarto-search-results"></div>'
    if anchor in html:
        html = html.replace(anchor, anchor + "\n" + m.group(0), 1)
    else:
        b = re.search(r"<body[^>]*>", html)
        html = html[:b.end()] + "\n" + m.group(0) + html[b.end():]
    p.write_text(html, encoding="utf-8")
    moved += 1
print(f"move_header: moved the header on {moved} page(s)")
