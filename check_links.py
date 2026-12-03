"""Check the document links using GitHub Pages project-site URL semantics."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, unquote, urljoin, urlsplit


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.urls = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.add(attrs["id"])
        for key in ("href", "src"):
            if attrs.get(key):
                self.urls.append(attrs[key])


def check_site(root):
    prefix = "/alibaba/"
    base = "https://wch1007.github.io" + prefix
    private = "/wch1007/alibaba-work-archive"
    pages = {}
    errors = []
    for path in root.rglob("*.html"):
        page = Links()
        page.feed(path.read_text(encoding="utf-8"))
        pages[path.relative_to(root).as_posix()] = page
    for source, page in pages.items():
        for href in page.urls:
            url = urlsplit(urljoin(base + source, href))
            if url.hostname == "github.com":
                if url.path.startswith(private):
                    errors.append((source, "Private document bypasses sign-in", href))
                if url.path == "/login":
                    dest = parse_qs(url.query).get("return_to", [""])[0]
                    if not dest.startswith(private + "/blob/main/"):
                        errors.append((source, "Missing private document destination", href))
                continue
            if url.hostname != "wch1007.github.io" or url.path.startswith("/chenghaowang-web/"):
                continue
            if not url.path.startswith(prefix):
                errors.append((source, "Link escapes the Pages project", href))
                continue
            target = unquote(url.path[len(prefix):])
            if not target or target.endswith("/"):
                target += "index.html"
            if not (root / target).is_file():
                errors.append((source, "File missing", href))
            elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
                errors.append((source, "Anchor missing", href))
    if errors:
        raise ValueError("\n".join(f"{s}: {why}: {u}" for s,why,u in errors))
    return len(pages), sum(len(p.urls) for p in pages.values())


if __name__ == "__main__":
    total, links = check_site(Path(__file__).resolve().parent / "docs")
    print(f"Checked {total} pages and {links} link and asset references.")
