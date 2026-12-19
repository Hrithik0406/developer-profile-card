"""Local checks for the static portfolio and assignment pages."""
from html.parser import HTMLParser
from pathlib import Path
import shutil
import subprocess
import unittest
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
PAGES = ("index.html", "assignment.html")


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.duplicates = set()
        self.references = []
        self.labels = []
        self.images_without_alt = 0
        self.scripts = []
        self.in_script = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if identifier := attrs.get("id"):
            if identifier in self.ids:
                self.duplicates.add(identifier)
            self.ids.add(identifier)
        for attribute in ("href", "src"):
            if value := attrs.get(attribute):
                self.references.append(value)
        for attribute in ("aria-labelledby", "aria-describedby"):
            self.labels.extend(attrs.get(attribute, "").split())
        if tag == "img" and not attrs.get("alt"):
            self.images_without_alt += 1
        if tag == "script":
            self.in_script = True

    def handle_endtag(self, tag):
        if tag == "script":
            self.in_script = False

    def handle_data(self, data):
        if self.in_script and data.strip():
            self.scripts.append(data)


def parse_page(name):
    page = Page()
    page.feed((ROOT / name).read_text(encoding="utf-8-sig"))
    return page


class SiteChecks(unittest.TestCase):
    def test_unique_ids_and_label_targets(self):
        for name in PAGES:
            with self.subTest(page=name):
                page = parse_page(name)
                self.assertFalse(page.duplicates, page.duplicates)
                self.assertFalse(set(page.labels) - page.ids)

    def test_local_links_and_assets(self):
        for name in PAGES:
            page = parse_page(name)
            for reference in page.references:
                url = urlsplit(reference)
                if url.scheme or url.netloc:
                    continue
                with self.subTest(page=name, reference=reference):
                    if url.path:
                        self.assertTrue((ROOT / unquote(url.path)).is_file())
                    elif url.fragment:
                        self.assertIn(unquote(url.fragment), page.ids)

    def test_images_have_descriptions(self):
        for name in PAGES:
            with self.subTest(page=name):
                self.assertEqual(parse_page(name).images_without_alt, 0)

    @unittest.skipUnless(shutil.which("node"), "Node.js is optional")
    def test_javascript_parses(self):
        subprocess.run(["node", "--check", str(ROOT / "portfolio.js")], check=True)
        for name in PAGES:
            for script in parse_page(name).scripts:
                with self.subTest(page=name):
                    subprocess.run(["node", "--check"], input=script, text=True, check=True)


if __name__ == "__main__":
    unittest.main()
