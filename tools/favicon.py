"""Erzeugt die Favicons aus der kleinen Logo-Fassung (kräftigere Formen, tools/arq_logo_klein.png).

Weiße Bildmarke auf grünem Kreis, ohne den Strich: Google zeigt Favicons mit 18 px in einem grauen Kreis,
dort wird der Strich zum Haarstrich. Bewilligt von Niklas am 04.12.2026 (Variante B).

    python tools/favicon.py   -> static/favicon.ico (16/32/48), static/favicon.png (192), static/img/apple-touch-icon.png (180)
"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
GREEN = (0x13, 0x5B, 0x49, 255)


def bildmarke():
    src = Image.open(ROOT / "tools" / "arq_logo_klein.png").convert("RGBA")
    alpha = src.split()[-1]
    w, h = src.size
    # Der Strich ist die erste Spalte, die über fast die ganze Höhe deckend ist; die Bildmarke liegt links davon.
    strich = next(x for x in range(w) if sum(alpha.getpixel((x, y)) > 128 for y in range(0, h, 4)) > 0.95 * h / 4)
    marke = src.crop((0, 0, strich - 2, h))
    marke = marke.crop(marke.split()[-1].point(lambda v: 255 if v > 8 else 0).getbbox())
    weiss = Image.new("RGBA", marke.size, (255, 255, 255, 255))
    weiss.putalpha(marke.split()[-1])
    return weiss


def icon(marke, size, hoehe, kreis=True):
    s4 = size * 4  # vierfach zeichnen, dann verkleinern: glatte Kanten
    can = Image.new("RGBA", (s4, s4), (0, 0, 0, 0) if kreis else GREEN)
    if kreis:
        ImageDraw.Draw(can).ellipse((0, 0, s4 - 1, s4 - 1), fill=GREEN)
    mh = round(s4 * hoehe)
    mw = round(marke.width * mh / marke.height)
    can.alpha_composite(marke.resize((mw, mh), Image.LANCZOS), ((s4 - mw) // 2, (s4 - mh) // 2))
    return can.resize((size, size), Image.LANCZOS)


if __name__ == "__main__":
    m = bildmarke()
    ico = [icon(m, s, 0.68) for s in (48, 32, 16)]
    ico[0].save(ROOT / "static" / "favicon.ico", sizes=[(48, 48), (32, 32), (16, 16)], append_images=ico[1:])
    icon(m, 192, 0.68).save(ROOT / "static" / "favicon.png", optimize=True)
    icon(m, 180, 0.64, kreis=False).save(ROOT / "static" / "img" / "apple-touch-icon.png", optimize=True)
    print("Favicons geschrieben")
