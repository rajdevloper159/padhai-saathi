"""Build a portable HTML file from the same data as the CLI."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def render():
    bank = {
        key: json.loads((ROOT / 'data' / f'{key}.json').read_text(encoding='utf-8'))
        for key in ('questions', 'flashcards', 'topics', 'papers')
    }
    template = (ROOT / 'web/template.html').read_text(encoding='utf-8')
    script = (ROOT / 'web/app.js').read_text(encoding='utf-8')
    # Prevent contributed text from terminating the inline script element.
    payload = json.dumps(bank, ensure_ascii=False).replace('<', r'\u003c')
    return template.replace('<script src="app.js"></script>', f'<script>{script}</script>').replace('/*BANK*/', payload)


if __name__ == '__main__':
    (ROOT / 'index.html').write_text(render(), encoding='utf-8')
