#!/usr/bin/env python3
"""Check local links, referenced assets, anchor targets and duplicate IDs in a built static site."""
import argparse
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = Counter()
        self.links = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids[attrs["id"]] += 1
        if tag in ("a", "link", "script", "img"):
            url = attrs.get("href", attrs.get("src"))
            if url:
                self.links.append(url)

def audit(root):
    root = root.resolve()
    pages = {}
    for path in root.rglob("*.html"):
        page = Page()
        page.feed(path.read_text(encoding="utf-8"))
        pages[path.resolve()] = page
    if not pages:
        raise ValueError("No generated HTML found; build the site first.")
    errors = set()
    for path, page in pages.items():
        relative = path.relative_to(root)
        for key, count in page.ids.items():
            if count > 1:
                errors.add(f"{relative}: duplicate ID {key!r}")
        for raw in page.links:
            url = urlsplit(raw)
            if url.scheme or url.netloc:
                continue
            if url.path.startswith("/"):
                target = root / unquote(url.path).lstrip("/")
            elif url.path:
                target = path.parent / unquote(url.path)
            else:
                target = path
            if target.is_dir():
                target /= "index.html"
            target = target.resolve()
            if not target.is_relative_to(root) or not target.is_file():
                errors.add(f"{relative}: missing local target {raw!r}")
            elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
                errors.add(f"{relative}: missing anchor {raw!r}")
    return len(pages), sorted(errors)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="Generated site directory, e.g. _site")
    args = parser.parse_args()
    try:
        count, problems = audit(args.directory)
    except (OSError, ValueError) as exc:
        parser.exit(1, f"{exc}\n")
    print(f"Audited {count} HTML pages; {len(problems)} issue(s).")
    for problem in problems:
        print(problem)
    raise SystemExit(bool(problems))
