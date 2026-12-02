"""Copy each solution file into the explanation pages that reference it.

A page marks the spot with:
    <!-- code:days/day01/solution.py -->
    <!-- /code -->
Everything between the two markers is replaced with the escaped file content.
Usage: python3 tools/embed_code.py
"""

import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MARKER = re.compile(r"(<!-- code:(?P<path>[^ ]+) -->\n).*?(<!-- /code -->)", re.S)


def render(match):
    source = (ROOT / match["path"]).read_text().rstrip("\n")
    block = '<pre><code class="language-python">\n' + html.escape(source, quote=False) + "\n</code></pre>\n"
    return match.group(1) + block + match.group(3)


for page in sorted((ROOT / "site").glob("*/day*.html")):
    text = page.read_text()
    updated = MARKER.sub(render, text)
    if updated != text:
        page.write_text(updated)
        print("updated", page.relative_to(ROOT))
