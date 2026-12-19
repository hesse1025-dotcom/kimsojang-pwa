#!/usr/bin/env python3
"""김소장 PWA 앱 아이콘 생성 스크립트 (S-OIL 딥 그린 + 옐로우).

사용: python3 scripts/generate_icons.py
출력: icons/icon-512.png, icons/icon-192.png, icons/apple-touch-icon.png
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

GREEN = (0, 107, 63, 255)      # #006B3F S-OIL deep green
GREEN_DARK = (0, 77, 45, 255)  # #004D2D
YELLOW = (245, 184, 0, 255)    # #F5B800 S-OIL yellow
WHITE = (255, 255, 255, 255)
MINT = (214, 236, 224, 255)

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"
FONT_CANDIDATES = [
    "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf",
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    "/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc",
]


def load_font(size: int) -> ImageFont.FreeTypeFont:
    for p in FONT_CANDIDATES:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def draw_icon(size: int = 1024) -> Image.Image:
    """2048px 캔버스에 그린 뒤 목표 크기로 다운샘플링해 계단 현상을 없앤다."""
    ss = 2
    w = size * ss
    img = Image.new("RGBA", (w, w), GREEN)
    d = ImageDraw.Draw(img)

    # 하단 짙은 그린 밴드 (브랜드 안정감)
    band_top = int(w * 0.885)
    d.rectangle([0, band_top, w, w], fill=GREEN_DARK)

    # 옐로우 오일 드롭 (원 + 삼각형 꼭지)
    cx = w * 0.5
    r = w * 0.128
    cy = w * 0.40
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=YELLOW)
    apex_y = w * 0.175
    half_base = r * 0.80
    d.polygon(
        [(cx, apex_y), (cx - half_base, cy - r * 0.25), (cx + half_base, cy - r * 0.25)],
        fill=YELLOW,
    )
    # 드롭 안 작은 하이라이트
    hl = r * 0.22
    d.ellipse([cx - r * 0.42, cy - r * 0.28, cx - r * 0.42 + hl * 2, cy - r * 0.28 + hl * 2], fill=WHITE)

    # "김소장" 타이틀 (Regular 폰트라 stroke로 두께 보강)
    title_font = load_font(int(w * 0.178))
    title = "김소장"
    stroke = max(2, int(w * 0.006))
    tb = d.textbbox((0, 0), title, font=title_font, stroke_width=stroke)
    tw = tb[2] - tb[0]
    tx = (w - tw) / 2 - tb[0]
    ty = w * 0.60
    d.text((tx, ty), title, font=title_font, fill=WHITE, stroke_width=stroke, stroke_fill=WHITE)

    # 서브 텍스트
    sub_font = load_font(int(w * 0.046))
    sub = "S-OIL 주유소 관리"
    sb = d.textbbox((0, 0), sub, font=sub_font)
    sw = sb[2] - sb[0]
    d.text(((w - sw) / 2 - sb[0], w * 0.838), sub, font=sub_font, fill=MINT)

    # 옐로우 포인트 라인
    line_w = w * 0.20
    line_h = max(4, int(w * 0.012))
    d.rounded_rectangle(
        [(w - line_w) / 2, w * 0.555, (w + line_w) / 2, w * 0.555 + line_h],
        radius=line_h / 2,
        fill=YELLOW,
    )

    return img.resize((size, size), Image.LANCZOS).convert("RGB")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    master = draw_icon(1024)
    targets = {
        "icon-512.png": 512,
        "icon-192.png": 192,
        "apple-touch-icon.png": 180,
    }
    for name, px in targets.items():
        icon = master.resize((px, px), Image.LANCZOS) if px != 1024 else master
        icon.save(OUT / name, format="PNG", optimize=True)
        print(f"saved {OUT / name} ({px}x{px})")


if __name__ == "__main__":
    main()
