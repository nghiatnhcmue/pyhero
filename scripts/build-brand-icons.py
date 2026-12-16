"""Tạo bộ icon thương hiệu PyHero từ linh vật Bibi (rắn Python hiệp sĩ).

Đầu ra trong public/brand/:
  - bibi-head.png      : đầu Bibi tách nền (dùng trong medallion)
  - icon-{64,192,512}.png : app icon / favicon dạng squircle có nền
"""
import os

from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "public", "mascot", "bibi-encouraging.png")
OUT = os.path.join(ROOT, "public", "brand")
os.makedirs(OUT, exist_ok=True)

HEAD_BOX = (76, 10, 244, 178)


def vertical_gradient(size: int, top: tuple, bottom: tuple) -> Image.Image:
    grad = Image.new("RGBA", (size, size))
    draw = ImageDraw.Draw(grad)
    for y in range(size):
        t = y / max(1, size - 1)
        color = tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3)) + (255,)
        draw.line([(0, y), (size, y)], fill=color)
    return grad


def rounded_mask(size: int, radius: int, scale: int = 4) -> Image.Image:
    big = Image.new("L", (size * scale, size * scale), 0)
    ImageDraw.Draw(big).rounded_rectangle(
        [0, 0, size * scale - 1, size * scale - 1], radius=radius * scale, fill=255
    )
    return big.resize((size, size), Image.LANCZOS)


def rounded_border(size: int, radius: int, color: tuple, width_px: float, scale: int = 4) -> Image.Image:
    big = Image.new("RGBA", (size * scale, size * scale), (0, 0, 0, 0))
    w = max(2, round(width_px * scale))
    half = w // 2
    ImageDraw.Draw(big).rounded_rectangle(
        [half, half, size * scale - 1 - half, size * scale - 1 - half],
        radius=max(2, radius * scale - half),
        outline=color,
        width=w,
    )
    return big.resize((size, size), Image.LANCZOS)


def main() -> None:
    src = Image.open(SRC).convert("RGBA")
    head = src.crop(HEAD_BOX)
    head.resize((256, 256), Image.LANCZOS).save(os.path.join(OUT, "bibi-head.png"))

    for size in (64, 192, 512):
        radius = round(size * 0.24)
        tile = vertical_gradient(size, (0xFE, 0xF9, 0xC3), (0xFB, 0xBF, 0x24))
        glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        ImageDraw.Draw(glow).ellipse(
            [-size * 0.2, -size * 0.55, size * 1.2, size * 0.45], fill=(255, 255, 255, 95)
        )
        tile = Image.alpha_composite(tile, glow.filter(ImageFilter.GaussianBlur(size * 0.04)))

        inner = round(size * 0.94)
        pad = (size - inner) // 2
        top = size - inner
        head_img = head.resize((inner, inner), Image.LANCZOS)

        shadow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        alpha = head_img.split()[3].point(lambda a: round(a * 0.25))
        shadow_layer = Image.new("RGBA", head_img.size, (120, 72, 10, 255))
        shadow_layer.putalpha(alpha)
        shadow.paste(shadow_layer, (pad, top + max(1, round(size * 0.02))), shadow_layer)
        tile = Image.alpha_composite(tile, shadow.filter(ImageFilter.GaussianBlur(max(1, size * 0.015))))

        layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        layer.paste(head_img, (pad, top), head_img)
        tile = Image.alpha_composite(tile, layer)

        out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        out.paste(tile, (0, 0), rounded_mask(size, radius))
        border = rounded_border(size, radius, (217, 119, 6, 175), max(1.2, size * 0.024))
        out = Image.alpha_composite(out, border)
        out.save(os.path.join(OUT, f"icon-{size}.png"))

    print("Brand icons rebuilt cleanly in", OUT)


if __name__ == "__main__":
    main()
