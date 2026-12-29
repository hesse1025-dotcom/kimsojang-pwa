#!/usr/bin/env python3
"""김소장 PWA 돌고래주유소 전용 아이콘 · 헤더 아바타 · 어워드 캐릭터 생성 스크립트 (v0.1.105).

v0.1.105: 새 김소장 3D 캐릭터(4각 별 워터마크 제거 마스터 2048×2048, downloads/):
  1) kimsojang_v01105_master_yellow_pump.png  — 연노랑 + 주유건·엄지척 → 돌고래 앱 아이콘 전체 + 돌고래 헤더 아바타
  2) kimsojang_v01105_master_mint_thumb.png   — 연민트 + 엄지척        → 어워드 캐릭터 ksj-char-mint-thumb.png
  3) kimsojang_v01105_master_green_wink.png   — 진한 초록 + 윙크·게이지 → 어워드 캐릭터 ksj-char-green-wink.png
  4) kimsojang_v01105_master_yellow_gauge.png — 연노랑 + 게이지·엄지   → 어워드 캐릭터 ksj-char-yellow-gauge.png

돌고래 전용 파일명(dolgorae-*)으로만 생성한다 — 곤지암이 쓰는 기존 icons/icon-*.png ·
apple-touch-icon.png · favicon-32.png · header-avatar.png 는 덮어쓰지 않는다.

사용: python3 scripts/generate_icons.py
출력: icons/dolgorae-icon-512.png, dolgorae-icon-192.png, dolgorae-apple-touch-icon.png,
      dolgorae-favicon-32.png, dolgorae-icon-maskable-512.png, dolgorae-icon-maskable-192.png,
      dolgorae-header-avatar.png, ksj-char-mint-thumb.png, ksj-char-green-wink.png, ksj-char-yellow-gauge.png
"""
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"
DOWNLOADS = ROOT.parent.parent / "downloads"

MASTERS = {
    "yellow_pump": DOWNLOADS / "kimsojang_v01105_master_yellow_pump.png",
    "mint_thumb": DOWNLOADS / "kimsojang_v01105_master_mint_thumb.png",
    "green_wink": DOWNLOADS / "kimsojang_v01105_master_green_wink.png",
    "yellow_gauge": DOWNLOADS / "kimsojang_v01105_master_yellow_gauge.png",
}
# 헤더·어워드 아바타 크롭: 모자 꼭대기(모자·안경·얼굴)가 원형 안에 모두 들어오는 정사각형
AVATAR_CROP = (380, 225, 1640, 1485)  # left, top, right, bottom (1260×1260)


def sharp_resize(master: Image.Image, px: int) -> Image.Image:
    im = master.resize((px, px), Image.LANCZOS)
    if px <= 512:
        im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=55, threshold=2))
    return im


def maskable(master: Image.Image, px: int) -> Image.Image:
    bg = master.getpixel((8, 8))
    canvas = Image.new("RGB", (px, px), bg)
    inner_px = round(px * 0.80)
    canvas.paste(sharp_resize(master, inner_px), ((px - inner_px) // 2, (px - inner_px) // 2))
    return canvas


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    m1 = Image.open(MASTERS["yellow_pump"]).convert("RGB")
    m2 = Image.open(MASTERS["mint_thumb"]).convert("RGB")
    m3 = Image.open(MASTERS["green_wink"]).convert("RGB")
    m4 = Image.open(MASTERS["yellow_gauge"]).convert("RGB")

    for name, px in {
        "dolgorae-icon-512.png": 512,
        "dolgorae-icon-192.png": 192,
        "dolgorae-apple-touch-icon.png": 180,
        "dolgorae-favicon-32.png": 32,
    }.items():
        sharp_resize(m1, px).save(OUT / name, format="PNG", optimize=True)
        print("saved", OUT / name, px)

    maskable(m1, 512).save(OUT / "dolgorae-icon-maskable-512.png", format="PNG", optimize=True)
    maskable(m1, 192).save(OUT / "dolgorae-icon-maskable-192.png", format="PNG", optimize=True)
    print("saved maskable 512 / 192")

    for m, name, px in [
        (m1, "dolgorae-header-avatar.png", 192),
        (m2, "ksj-char-mint-thumb.png", 256),
        (m3, "ksj-char-green-wink.png", 256),
        (m4, "ksj-char-yellow-gauge.png", 256),
    ]:
        face = m.crop(AVATAR_CROP)
        out = sharp_resize(face, px)
        if name.endswith("header-avatar.png"):
            out = out.convert("RGBA")
        out.save(OUT / name, format="PNG", optimize=True)
        print("saved", OUT / name, px)


if __name__ == "__main__":
    main()
