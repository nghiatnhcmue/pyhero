from pathlib import Path
from collections import deque
import math
from PIL import Image

RAW_DIR = Path(r"C:\Users\nghia\.gemini\antigravity\brain\14562a9b-fa26-4d7d-a29e-a7b721c2838d")
OUT_DIR = Path(r"d:\Work\Projects\pyhero\public\mascot")

FILES = {
    "raw_happy_1797385442691.jpg": "bibi-happy.png",
    "raw_thinking_1797385465616.jpg": "bibi-thinking.png",
    "raw_cheering_1797385482253.jpg": "bibi-cheering.png",
    "raw_encouraging_1797385491584.jpg": "bibi-encouraging.png",
    "raw_boss_1797385512263.jpg": "bibi-boss.png",
}


def is_bg_pixel(r: int, g: int, b: int, bg_rgb: tuple[int, int, int]) -> bool:
    dist = math.sqrt((r - bg_rgb[0]) ** 2 + (g - bg_rgb[1]) ** 2 + (b - bg_rgb[2]) ** 2)
    return (r > 232 and g > 232 and b > 232) or dist < 28


def remove_exterior_background(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    bg_rgb = px[0, 0][:3]

    visited = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_bg_pixel(r, g, b, bg_rgb):
                visited[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not visited[y][x]:
                r, g, b, _ = px[x, y]
                if is_bg_pixel(r, g, b, bg_rgb):
                    visited[y][x] = True
                    q.append((x, y))

    while q:
        cx, cy = q.popleft()
        px[cx, cy] = (0, 0, 0, 0)
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                r, g, b, _ = px[nx, ny]
                if is_bg_pixel(r, g, b, bg_rgb):
                    visited[ny][nx] = True
                    q.append((nx, ny))

    # Feather & de-fringe 1px border around character silhouette so dark mode has zero white halo
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            adj_transparent = any(
                px[nx, ny][3] == 0
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
            )
            if adj_transparent and (r + g + b) / 3 > 195:
                px[x, y] = (max(0, r - 55), max(0, g - 40), max(0, b - 55), 135)

    bbox = rgba.getbbox()
    if not bbox:
        return rgba
    cropped = rgba.crop(bbox)
    cw, ch = cropped.size
    side = int(max(cw, ch) * 1.12)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(cropped, ((side - cw) // 2, (side - ch) // 2), cropped)
    return canvas.resize((320, 320), Image.Resampling.LANCZOS)


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for src_name, dst_name in FILES.items():
        src = RAW_DIR / src_name
        if not src.exists():
            raise FileNotFoundError(f"Missing generated mascot file: {src}")
        img = Image.open(src)
        out = remove_exterior_background(img)
        dst = OUT_DIR / dst_name
        out.save(dst, format="PNG", optimize=True)
        print(f"Processed {dst_name}: {out.size}")


if __name__ == "__main__":
    main()
