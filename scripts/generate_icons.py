#!/usr/bin/env python3
"""김소장 PWA 앱 아이콘 생성 스크립트 — 3D 캐릭터 마스코트(김소장 L안 · 딥그린 배경) 기반.

사용: python3 scripts/generate_icons.py [원본 PNG 경로]
기본 원본: <workspace>/downloads/kimsojang_char_l_megathumb.png (v0.1.30 최종 선택 — 엄지척 가장 크게 키운 버전)
출력: icons/icon-512.png, icon-192.png, apple-touch-icon.png, favicon-32.png, icon-maskable-512.png,
      staff-icon-512.png, staff-icon-192.png, staff-apple-touch-icon.png, staff-favicon-32.png
"""
import sys
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"
DEFAULT_SOURCES = [
    ROOT.parent.parent / "downloads" / "kimsojang_char_l_megathumb.png",
    ROOT.parent.parent / "downloads" / "kimsojang_char_l_bigthumb.png",
    ROOT.parent.parent / "downloads" / "kimsojang_char_l_both.png",
    ROOT.parent.parent / "downloads" / "kimsojang_icon_2_mascot.png",
    ROOT / "icons" / "source-mascot-1024.png",
]
# v0.1.28: 앱(김소장) + 직원용 보관증(staff-*) 아이콘 모두 같은 캐릭터(김소장 L안 · 모자+가슴 이름)로 교체
TARGETS = {
    "icon-512.png": 512,
    "icon-192.png": 192,
    "apple-touch-icon.png": 180,
    "favicon-32.png": 32,
    "staff-icon-512.png": 512,
    "staff-icon-192.png": 192,
    "staff-apple-touch-icon.png": 180,
    "staff-favicon-32.png": 32,
}


def find_source(argv):
    if len(argv) > 1:
        return Path(argv[1])
    for cand in DEFAULT_SOURCES:
        if cand.exists():
            return cand
    raise SystemExit("원본 마스코트 PNG 경로를 인자로 주세요: python3 scripts/generate_icons.py <png>")


def sharp_resize(master: Image.Image, px: int) -> Image.Image:
    im = master.resize((px, px), Image.LANCZOS)
    if px <= 512:
        # 다운샘플 후 약한 언샤프로 가장자리 선명도 보정
        im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=55, threshold=2))
    return im


def main() -> None:
    src = find_source(sys.argv)
    master = Image.open(src).convert("RGB")
    if master.width != master.height:
        side = min(master.size)
        left = (master.width - side) // 2
        top = (master.height - side) // 2
        master = master.crop((left, top, left + side, top + side))

    OUT.mkdir(parents=True, exist_ok=True)
    for name, px in TARGETS.items():
        sharp_resize(master, px).save(OUT / name, format="PNG", optimize=True)
        print(f"saved {OUT / name} ({px}x{px})")

    # maskable 512(안드로이드): 가운데 80% 안전영역에 캐릭터 배치, 배경은 원본 모서리 색
    bg = master.getpixel((8, 8))
    canvas = Image.new("RGB", (512, 512), bg)
    inner = sharp_resize(master, 410)
    canvas.paste(inner, ((512 - 410) // 2, (512 - 410) // 2))
    canvas.save(OUT / "icon-maskable-512.png", format="PNG", optimize=True)
    print(f"saved {OUT / 'icon-maskable-512.png'} (512x512 maskable)")


if __name__ == "__main__":
    main()
