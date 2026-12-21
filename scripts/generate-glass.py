#!/usr/bin/env python3
"""Bake both glass finishes with CairoSVG, NumPy, Pillow and SciPy."""
from io import BytesIO
from pathlib import Path

import cairosvg
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter

assets = Path(__file__).resolve().parents[1] / "src/assets/glass"
# Sample at twice the exported resolution to keep curved reflections smooth.
png = cairosvg.svg2png(url=str(assets / "rift.svg"), output_width=2320, output_height=1480)
alpha = np.asarray(Image.open(BytesIO(png)))[:, :, 3]
inside = alpha > 127
distance = distance_transform_edt(inside) - distance_transform_edt(~inside)

# Round the stroke into a lens. Soften the ridge where strokes meet before
# taking derivatives, so the reflected light flows through the joins.
radius = 60
height = radius ** 2 - np.maximum(radius - distance, 0) ** 2
dy, dx = np.gradient(gaussian_filter(height, 8))
y, x = np.nonzero(inside)
nx, ny = -dx[y, x] / (2 * radius), -dy[y, x] / (2 * radius)
d = distance[y, x] / radius
key = -.55 * nx - .835 * ny
rim = np.exp(-((d - .055) / .055) ** 2)
band = np.exp(-((key - .64) / .13) ** 2)
bounce = np.exp(-((key + .77) / .12) ** 2)
sky = np.cos(x / 155 + y / 220)

for theme in ("light", "dark"):
    if theme == "light":
        base, tint = [153, 176, 208], [31, 31, 23]
    else:
        base, tint = [47, 68, 100], [18, 23, 29]
    rgb = base + sky[:, None] * tint
    rgb += (key * 42 - 68 * np.exp(-((d - .19) / .15) ** 2))[:, None]
    # A narrow caustic inside the lower edge and a softer strip of skylight.
    rgb += np.exp(-((d - .34) / .12) ** 2)[:, None] * np.maximum(-key, 0)[:, None] * [92, 130, 152]
    rgb += np.exp(-((ny + .25 + .12 * sky) / .22) ** 2)[:, None] * [34, 44, 52]
    if theme == "light":
        rgb -= (105 * np.exp(-(d / .065) ** 2))[:, None]
    rgb += (band * .92 + bounce * .82 + rim * (.48 if theme == "light" else .9))[:, None] * [155, 164, 179]
    rgba = np.zeros((*alpha.shape, 4), dtype=np.uint8)
    rgba[y, x, :3] = np.clip(rgb, 0, 255)
    rgba[y, x, 3] = 255
    image = Image.fromarray(rgba).resize((1160, 740), Image.Resampling.LANCZOS)
    # Encode before writing so the dev server never imports an empty file.
    output = BytesIO()
    image.save(output, format="WEBP", quality=94, method=6)
    (assets / f"rift-{theme}.webp").write_bytes(output.getvalue())
