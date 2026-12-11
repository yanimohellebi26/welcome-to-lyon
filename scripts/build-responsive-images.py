"""Encode responsive delivery variants; preserve source artwork and aspect ratio."""
from pathlib import Path
from PIL import Image, ImageOps
import json

root = Path(__file__).resolve().parents[1]
output = root / 'public' / 'images'
output.mkdir(exist_ok=True)
manifest = []
for filename, widths in [
    ('lyon-panorama.jpg', [640, 1280, 1920]),
    ('student-life-editorial-v2.png', [480, 960, 1536]),
]:
    source = root / 'public' / filename
    with Image.open(source) as original:
        original = ImageOps.exif_transpose(original).convert('RGB')
        for width in widths:
            height = round(original.height * width / original.width)
            image = original.resize((width, height), Image.Resampling.LANCZOS)
            destination = output / f'{source.stem}-{width}.webp'
            image.save(destination, 'WEBP', quality=84, method=6)
            manifest.append({'source': filename, 'file': destination.name, 'width': width,
                             'height': height, 'bytes': destination.stat().st_size})
(root / 'docs/design/responsive-images.json').write_text(json.dumps(manifest, indent=2)+'\n')
for item in manifest:
    print(f"{item['file']}: {item['bytes']:,} bytes")
