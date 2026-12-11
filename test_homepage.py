from pathlib import Path
import re

page = Path("index.html").read_text(encoding="utf8")


def test_navigation_targets():
    targets = re.findall(r'href="#([^"]+)"', page)
    assert targets
    for target in targets:
        assert page.count(f'id="{target}"') == 1


def test_local_assets():
    for url in re.findall(r'(?:src|href)="([^"]+)"', page):
        if not url.startswith(("#", "https:", "mailto:")):
            assert Path(url).is_file(), url
