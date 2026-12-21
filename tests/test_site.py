from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import unittest

ROOT = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = set()
        self.links = []
        self.nav_links = []
        self.in_nav = False

    def handle_starttag(self, tag, attrs):
        self.tags.add(tag)
        attrs = dict(attrs)
        if tag == "nav":
            self.in_nav = True
        for attr in ("href", "src"):
            if attr in attrs:
                self.links.append(attrs[attr])
        if self.in_nav and tag == "a":
            self.nav_links.append(attrs.get("href"))

    def handle_endtag(self, tag):
        if tag == "nav":
            self.in_nav = False


class SiteTests(unittest.TestCase):
    def test_each_page_has_structure_and_resolvable_local_links(self):
        for path in ROOT.glob("*.html"):
            with self.subTest(page=path.name):
                page = Page()
                page.feed(path.read_text(encoding="utf-8"))
                self.assertTrue({"html", "head", "title", "body", "main", "h1", "nav"} <= page.tags)
                self.assertIn("admissions.html", page.nav_links)
                for link in page.links:
                    parsed = urlsplit(link)
                    if not parsed.scheme and not parsed.netloc and parsed.path:
                        self.assertTrue((path.parent / parsed.path).is_file(), link)

    def test_batches_and_fees_link_to_admission_information(self):
        batches = (ROOT / "batches.html").read_text(encoding="utf-8")
        for name in ("Uday", "Falco", "Pravah", "Quantum"):
            self.assertIn(name, batches)
        self.assertIn("admissions.html", batches)
        self.assertIn("contact.html", (ROOT / "fees.html").read_text(encoding="utf-8"))
