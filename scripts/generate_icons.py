#!/usr/bin/env python3
"""김소장 PWA 돌고래 전용 아이콘 · 헤더 아바타 · 어워드 캐릭터 생성 스크립트 (v0.1.112).

v0.1.111: 사용자가 새로 보내준 김소장 3D 캐릭터(2048×2048, S-OIL 초록·골드 제복,
동그란 금테 안경, 오른손 엄지척, 왼손 주유 노즐, 연한 노란 배경)로 돌고래 전용
아이콘 · 헤더 아바타 · 어워드 캐릭터를 생성한다.
  - 원본 오른쪽 아래(1888~1983 px)의 4각 별(Gemini 다이아몬드 워터마크)은
    주변 배경색으로 inpaint 복원해 제거한 마스터 사용:
    downloads/kimsojang_v01111_master_yellow_pump.png
  - 돌고래 전용 아이콘 dolgorae-*.png · dolgorae-header-avatar.png
  - 어워드 축하 팝업 캐릭터 ksj-char-green-wink / yellow-gauge / mint-thumb (256px)

v0.1.112: 곤지암(공용) 아이콘 icon-*.png · apple-touch-icon.png · favicon-32.png ·
header-avatar.png 는 v0.1.111 이전 캐릭터로 복원했으므로 이 스크립트로 덮어쓰지 않는다.

사용: python3 scripts/generate_icons.py
"""
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"
WORKSPACE = ROOT.parent.parent
MASTER = WORKSPACE / "downloads" / "kimsojang_v01111_master_yellow_pump.png"

# 헤더·어워드 아바타 크롭: 모자 꼭대기(모자·안경·얼굴)가 원형 안에 모두 들어오는 정사각형 (1200×1200)
AVATAR_CROP = (413, 205, 1613, 1405)  # left, top, right, bottom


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
    m = Image.open(MASTER).convert("RGB")

    # 돌고래 전용만 새 캐릭터로 재생성 — 공용(곤지암) 아이콘은 v0.1.112에서 이전 캐릭터로 복원함
    for prefix in ("dolgorae-",):
        for name, px in {
            f"{prefix}icon-512.png": 512,
            f"{prefix}icon-192.png": 192,
            f"{prefix}apple-touch-icon.png": 180,
            f"{prefix}favicon-32.png": 32,
        }.items():
            sharp_resize(m, px).save(OUT / name, format="PNG", optimize=True)
            print("saved", OUT / name, px)

        maskable(m, 512).save(OUT / f"{prefix}icon-maskable-512.png", format="PNG", optimize=True)
        maskable(m, 192).save(OUT / f"{prefix}icon-maskable-192.png", format="PNG", optimize=True)
        print("saved maskable 512 / 192", prefix or "common")

    face = m.crop(AVATAR_CROP)

    # 돌고래 헤더 아바타 192 (원형 골드링 CSS 로 잘라 씀 · RGBA) — 공용 header-avatar.png 는 건드리지 않음
    for name in ("dolgorae-header-avatar.png",):
        out = sharp_resize(face, 192).convert("RGBA")
        out.save(OUT / name, format="PNG", optimize=True)
        print("saved", OUT / name, 192)

    # 어워드 축하 팝업 캐릭터 3종 (256px · 새 캐릭터 하나로 통일)
    for name in ("ksj-char-green-wink.png", "ksj-char-yellow-gauge.png", "ksj-char-mint-thumb.png"):
        out = sharp_resize(face, 256)
        out.save(OUT / name, format="PNG", optimize=True)
        print("saved", OUT / name, 256)


if __name__ == "__main__":
    main()
