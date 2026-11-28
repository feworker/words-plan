#!/usr/bin/env python3
"""Build the same standalone offline HTML without network or third-party tools."""
from pathlib import Path
import argparse
import hashlib
ROOT = Path(__file__).resolve().parents[1]
def build():
    page = (ROOT / 'vendor/template.html').read_text(encoding='utf-8')
    parts = {'<!--APP_CSS-->': 'app.css', '<!--VOCAB_DATA-->': 'vocab_data.js', '<!--IPA_DICT-->': 'ipa_dict.js', '<!--APP_JS-->': 'vocab_app.js'}
    for marker, name in parts.items():
        assert page.count(marker) == 1, marker
        source = (ROOT / 'src' / name).read_text(encoding='utf-8')
        if name == 'vocab_app.js':
            source = source.replace('<!--LIT_INLINE-->', '')
        if name.endswith('.js'):
            source = source.replace('</script', '<\\/script')
        page = page.replace(marker, source)
    assert '<!--LIT_INLINE-->' not in page
    return page
if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true', help='Verify committed index.html matches source')
    args = parser.parse_args()
    result = build()
    if args.check:
        assert result == (ROOT / 'index.html').read_text(encoding='utf-8'), 'index.html is stale; run scripts/build.py'
    else:
        (ROOT / 'index.html').write_text(result, encoding='utf-8')
        site = ROOT / 'site'
        site.mkdir(exist_ok=True)
        (site / 'index.html').write_text(result, encoding='utf-8')
        (site / '.nojekyll').touch()
    print('Standalone HTML:', len(result.encode('utf-8')), 'bytes; SHA256', hashlib.sha256(result.encode('utf-8')).hexdigest())
