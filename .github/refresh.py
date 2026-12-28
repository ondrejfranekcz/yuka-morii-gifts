"""Refresh the complete public gift catalog from a downloaded Pokémon price guide."""
import json
import math
import statistics
import sys
from datetime import datetime
from pathlib import Path

CATALOG = Path(__file__).resolve().parents[1] / 'catalog.js'
PREFIX = 'const catalog = '


def refresh(source, guide):
    header, separator, body = source.partition(PREFIX)
    if not separator:
        raise ValueError("Missing catalog")
    catalog = json.loads(body.strip().removesuffix(';'))
    date = datetime.fromisoformat(guide['createdAt']).date().isoformat()
    if date < catalog['date'] or not catalog['cards']:
        raise ValueError('Older guide or empty catalog')
    wanted = {row[3] for row in catalog['cards']}
    prices = {}
    for item in guide['priceGuides']:
        product = item['idProduct']
        if product not in wanted:
            continue
        if product in prices:
            raise ValueError(f'Duplicate product {product}')
        values = [item[field] for field in ('avg', 'trend', 'avg30')]
        if not all(type(v) in (float, int) and math.isfinite(v) and v > 0 for v in values):
            raise ValueError(f'Incomplete guide for product {product}')
        prices[product] = statistics.median(values)
    missing = wanted - prices.keys()
    if missing:
        raise ValueError(f'Missing products {sorted(missing)}')
    rows = []
    for row in catalog['cards']:
        row[4] = prices[row[3]]
        rows.append(json.dumps(row, ensure_ascii=False))
    formatted = ',\n    '.join(rows)
    print(f'Validated {len(rows)} cards for {date}')
    return header + PREFIX + f'''{{
  "date": "{date}",
  "cards": [
    {formatted}
  ]
}};
'''


if __name__ == '__main__':
    with open(sys.argv[1], encoding='utf-8') as file:
        updated = refresh(CATALOG.read_text(encoding='utf-8'), json.load(file))
    CATALOG.write_text(updated, encoding='utf-8')
