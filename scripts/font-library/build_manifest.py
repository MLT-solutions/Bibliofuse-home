#!/usr/bin/env python3
"""Build and verify the bibliofuse.com font library.

Requires:
  python3 -m venv .venv && .venv/bin/pip install fonttools pillow

Usage:
  python scripts/font-library/build_manifest.py
  python scripts/font-library/build_manifest.py --check
  python scripts/font-library/build_manifest.py --generated-at 2026-12-17T00:00:00Z
"""

from __future__ import annotations

import argparse
import hashlib
import html
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
V1 = ROOT / "public" / "fonts" / "v1"
CATALOG = ROOT / "public" / "fonts" / "index.html"
BASE_URL = "https://bibliofuse.com/fonts/v1/"

ZH_SAMPLE = "夜幕尚未退去，港口早已空无一人。"
EN_SAMPLE = "The harbor emptied an hour before dawn."

SPECS = [
    {
        "id": "zh-lxgw-wenkai",
        "language": "zh-Hans",
        "languageLabel": "Chinese",
        "script": "chinese",
        "style": "Regular",
        "category": "serif",
        "designer": "LXGW (based on Klee One by Fontworks)",
        "sourceURL": "https://github.com/lxgw/LxgwWenKai",
    },
    {
        "id": "zh-zhuque-fangsong",
        "language": "zh-Hans",
        "languageLabel": "Chinese",
        "script": "chinese",
        "style": "Regular",
        "category": "serif",
        "designer": "Zhejiang JadeFoci Technology Co. Ltd. (JadeFoci)",
        "sourceURL": "https://github.com/TrionesType/zhuque",
    },
    {
        "id": "zh-lxgw-zhenkai",
        "language": "zh-Hans",
        "languageLabel": "Chinese",
        "script": "chinese",
        "style": "Regular",
        "category": "serif",
        "designer": "LXGW (based on Klee One by Fontworks and Batang)",
        "sourceURL": "https://github.com/lxgw/LxgwZhenKai",
    },
    {
        "id": "zh-lxgw-markergothic",
        "language": "zh-Hans",
        "languageLabel": "Chinese",
        "script": "chinese",
        "style": "Regular",
        "category": "sans",
        "designer": "LXGW (based on Tanugo)",
        "sourceURL": "https://github.com/lxgw/LxgwMarkerGothic",
    },
    {
        "id": "zh-xiaolai",
        "language": "zh-Hans",
        "languageLabel": "Chinese",
        "script": "chinese",
        "style": "Regular",
        "category": "handwriting",
        "designer": "LXGW (based on SetoFont by Nozomi Seto)",
        "sourceURL": "https://github.com/lxgw/kose-font",
    },
    {
        "id": "zh-yozai",
        "language": "zh-Hans",
        "languageLabel": "Chinese",
        "script": "chinese",
        "style": "Regular",
        "category": "handwriting",
        "designer": "LXGW (based on YOzFont by Y.OzVox)",
        "sourceURL": "https://github.com/lxgw/yozai-font",
    },
    {
        "id": "zh-ma-shan-zheng",
        "language": "zh-Hans",
        "languageLabel": "Chinese",
        "script": "chinese",
        "style": "Regular",
        "category": "handwriting",
        "designer": "Ma ShanZheng",
        "sourceURL": "https://github.com/google/fonts/tree/main/ofl/mashanzheng",
    },
    {
        "id": "zh-zcool-xiaowei",
        "language": "zh-Hans",
        "languageLabel": "Chinese",
        "script": "chinese",
        "style": "Regular",
        "category": "serif",
        "designer": "Li Dawei",
        "sourceURL": "https://github.com/google/fonts/tree/main/ofl/zcoolxiaowei",
    },
    {
        "id": "zh-zcool-qingke-huangyou",
        "language": "zh-Hans",
        "languageLabel": "Chinese",
        "script": "chinese",
        "style": "Regular",
        "category": "sans",
        "designer": "Zheng Qingke",
        "sourceURL": "https://github.com/google/fonts/tree/main/ofl/zcoolqingkehuangyou",
    },
    {
        "id": "zh-long-cang",
        "language": "zh-Hans",
        "languageLabel": "Chinese",
        "script": "chinese",
        "style": "Regular",
        "category": "handwriting",
        "designer": "Chen Xiaomin",
        "sourceURL": "https://github.com/google/fonts/tree/main/ofl/longcang",
    },
    {
        "id": "zh-liu-jian-mao-cao",
        "language": "zh-Hans",
        "languageLabel": "Chinese",
        "script": "chinese",
        "style": "Regular",
        "category": "handwriting",
        "designer": "Liu Zhengjiang, Kimberly Geswein, ZhongQi",
        "sourceURL": "https://github.com/google/fonts/tree/main/ofl/liujianmaocao",
    },
    {
        "id": "zh-zhi-mang-xing",
        "language": "zh-Hans",
        "languageLabel": "Chinese",
        "script": "chinese",
        "style": "Regular",
        "category": "handwriting",
        "designer": "Wei Zhimang",
        "sourceURL": "https://github.com/google/fonts/tree/main/ofl/zhimangxing",
    },
    {
        "id": "en-eb-garamond",
        "language": "en",
        "languageLabel": "English",
        "script": "latin",
        "style": "Regular",
        "category": "serif",
        "designer": "Georg Duffner, Octavio Pardo",
        "sourceURL": "https://github.com/octaviopardo/EBGaramond12",
    },
    {
        "id": "en-libre-baskerville",
        "language": "en",
        "languageLabel": "English",
        "script": "latin",
        "style": "Regular",
        "category": "serif",
        "designer": "Impallari Type",
        "sourceURL": "https://github.com/impallari/Libre-Baskerville",
    },
    {
        "id": "en-crimson-text",
        "language": "en",
        "languageLabel": "English",
        "script": "latin",
        "style": "Regular",
        "category": "serif",
        "designer": "Sebastian Kosch",
        "sourceURL": "https://github.com/google/fonts/tree/main/ofl/crimsontext",
    },
    {
        "id": "en-cardo",
        "language": "en",
        "languageLabel": "English",
        "script": "latin",
        "style": "Regular",
        "category": "serif",
        "designer": "David Perry",
        "sourceURL": "https://github.com/google/fonts/tree/main/ofl/cardo",
    },
    {
        "id": "en-spectral",
        "language": "en",
        "languageLabel": "English",
        "script": "latin",
        "style": "Regular",
        "category": "serif",
        "designer": "Production Type",
        "sourceURL": "https://github.com/google/fonts/tree/main/ofl/spectral",
    },
    {
        "id": "en-gentium-book-plus",
        "language": "en",
        "languageLabel": "English",
        "script": "latin",
        "style": "Regular",
        "category": "serif",
        "designer": "SIL International",
        "sourceURL": "https://github.com/google/fonts/tree/main/ofl/gentiumbookplus",
    },
    {
        "id": "en-ibm-plex-serif",
        "language": "en",
        "languageLabel": "English",
        "script": "latin",
        "style": "Regular",
        "category": "serif",
        "designer": "Mike Abbink, Bold Monday",
        "sourceURL": "https://github.com/google/fonts/tree/main/ofl/ibmplexserif",
    },
    {
        "id": "en-pt-serif",
        "language": "en",
        "languageLabel": "English",
        "script": "latin",
        "style": "Regular",
        "category": "serif",
        "designer": "ParaType",
        "sourceURL": "https://github.com/google/fonts/tree/main/ofl/ptserif",
    },
    {
        "id": "en-fira-sans",
        "language": "en",
        "languageLabel": "English",
        "script": "latin",
        "style": "Regular",
        "category": "sans",
        "designer": "Carrois Apostrophe",
        "sourceURL": "https://github.com/google/fonts/tree/main/ofl/firasans",
    },
    {
        "id": "en-lato",
        "language": "en",
        "languageLabel": "English",
        "script": "latin",
        "style": "Regular",
        "category": "sans",
        "designer": "Łukasz Dziedzic (tyPoland)",
        "sourceURL": "https://github.com/google/fonts/tree/main/ofl/lato",
    },
    {
        "id": "en-inter",
        "language": "en",
        "languageLabel": "English",
        "script": "latin",
        "style": "Regular",
        "category": "sans",
        "designer": "Rasmus Andersson",
        "sourceURL": "https://github.com/rsms/inter",
    },
    {
        "id": "en-dm-serif-display",
        "language": "en",
        "languageLabel": "English",
        "script": "latin",
        "style": "Regular",
        "category": "display",
        "designer": "Colophon Foundry",
        "sourceURL": "https://github.com/google/fonts/tree/main/ofl/dmserifdisplay",
    },
    {
        "id": "en-ibm-plex-mono",
        "language": "en",
        "languageLabel": "English",
        "script": "latin",
        "style": "Regular",
        "category": "mono",
        "designer": "Mike Abbink, Bold Monday",
        "sourceURL": "https://github.com/google/fonts/tree/main/ofl/ibmplexmono",
    },
]

CATEGORY_ORDER = ["serif", "sans", "display", "handwriting", "mono"]
OFL_REQUIRED = [
    "This Font Software is licensed under the SIL Open Font License, Version 1.1",
    "SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007",
    "PREAMBLE",
    "DEFINITIONS",
    "PERMISSION & CONDITIONS",
    "TERMINATION",
    "DISCLAIMER",
    "Reserved Font Name",
]


def gb2312_level1():
    chars = []
    for hi in range(0xB0, 0xD8):
        for lo in range(0xA1, 0xFF):
            try:
                chars.append(bytes([hi, lo]).decode("gb2312"))
            except UnicodeDecodeError:
                pass
    return chars


def read_names(font):
    names = {}
    for rec in font["name"].names:
        if rec.platformID == 3 and rec.langID == 0x409:
            try:
                names[rec.nameID] = rec.toUnicode()
            except Exception:
                continue
    if not names:
        for rec in font["name"].names:
            try:
                names.setdefault(rec.nameID, rec.toUnicode())
            except Exception:
                continue
    return names


def normalize_text(value):
    return " ".join(value.replace("\r", " ").replace("\n", " ").split())


def clean_version(raw):
    value = re.sub(r"(?i)^version\s+", "", raw.strip())
    value = value.split(";")[0].strip()
    return value.split()[0] if value else value


def format_size(n):
    if n >= 1024 * 1024:
        return f"{n / (1024 * 1024):.1f} MB"
    return f"{n / 1024:.0f} KB"


def check_license_text(text, font_id):
    missing = [item for item in OFL_REQUIRED if item not in text]
    if missing:
        raise SystemExit(f"{font_id}: OFL.txt is missing canonical OFL 1.1 text: {missing}")
    first = next((line.strip() for line in text.splitlines() if line.strip()), "")
    if "copyright" not in first.lower():
        raise SystemExit(f"{font_id}: OFL.txt must start with the font copyright line")
    if len(text) < 3800:
        raise SystemExit(f"{font_id}: OFL.txt is too short to contain the full license")


def inspect_font(spec):
    font_id = spec["id"]
    font_path = V1 / "fonts" / f"{font_id}.ttf"
    license_path = V1 / "licenses" / font_id / "OFL.txt"
    if not font_path.is_file():
        raise SystemExit(f"{font_id}: missing font file {font_path}")
    if not license_path.is_file():
        raise SystemExit(f"{font_id}: missing license file {license_path}")

    raw = font_path.read_bytes()
    sha = hashlib.sha256(raw).hexdigest()
    font = TTFont(font_path, lazy=True)
    try:
        names = read_names(font)
        cmap = font.getBestCmap() or {}
    finally:
        font.close()

    family = names.get(1) or names.get(16)
    postscript = names.get(6)
    copyright_text = normalize_text(names.get(0, ""))
    license_desc = normalize_text(names.get(13, ""))
    license_url = normalize_text(names.get(14, ""))
    raw_version = normalize_text(names.get(5, ""))

    if not family or not postscript or not copyright_text:
        raise SystemExit(f"{font_id}: missing family/PostScript/copyright name records")
    if not license_desc or not re.search(r"open font license", license_desc, re.I) or not re.search(r"1\.1", license_desc):
        raise SystemExit(f"{font_id}: name table license description is not OFL 1.1: {license_desc!r}")
    if license_url and ("OFL" not in license_url.upper() and "openfontlicense.org" not in license_url.lower()):
        raise SystemExit(f"{font_id}: name table license URL does not point to the OFL: {license_url!r}")

    sample = ZH_SAMPLE if spec["language"] == "zh-Hans" else EN_SAMPLE
    missing = [ch for ch in sample if not ch.isspace() and ord(ch) not in cmap]
    if missing:
        raise SystemExit(f"{font_id}: sample is missing glyphs {missing!r}")

    if spec["language"] == "zh-Hans":
        common = gb2312_level1()
        covered = sum(1 for ch in common if ord(ch) in cmap)
        if covered < 3500:
            raise SystemExit(f"{font_id}: common Han coverage too low ({covered}/{len(common)})")
        coverage_note = f"{covered}/{len(common)} GB2312 L1"
    else:
        latin = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,;:!?-\u2014\u2018\u2019\u201c\u201d"
        if not all(ord(ch) in cmap for ch in latin):
            raise SystemExit(f"{font_id}: missing basic Latin coverage")
        coverage_note = "Latin OK"

    license_text = license_path.read_text(encoding="utf-8")
    check_license_text(license_text, font_id)

    entry = {
        "id": font_id,
        "family": family,
        "language": spec["language"],
        "languageLabel": spec["languageLabel"],
        "script": spec["script"],
        "style": spec["style"],
        "category": spec["category"],
        "postScriptName": postscript,
        "file": f"fonts/{font_id}.ttf",
        "format": "ttf",
        "sizeBytes": len(raw),
        "sha256": sha,
        "preview": f"previews/{font_id}.png",
        "license": "OFL-1.1",
        "licenseURL": f"https://bibliofuse.com/fonts/v1/licenses/{font_id}/",
        "copyright": copyright_text,
        "designer": spec["designer"],
        "sourceURL": spec["sourceURL"],
        "version": clean_version(raw_version),
    }
    return entry, license_text, coverage_note


def fit_font(font_path, text, max_width, start_size, min_size=14):
    size = start_size
    while size >= min_size:
        font = ImageFont.truetype(str(font_path), size)
        width = font.getlength(text)
        if width <= max_width:
            return font, width, size
        size -= 1
    return ImageFont.truetype(str(font_path), min_size), ImageFont.truetype(str(font_path), min_size).getlength(text), min_size


def render_preview(font_path, entry):
    width, height = 480, 160
    image = Image.new("RGB", (width, height), "#FAF8F3")
    draw = ImageDraw.Draw(image)
    draw.rectangle([0, 0, width - 1, height - 1], outline="#E4DED2", width=1)
    text_color = "#1D1B17"

    if entry["language"] == "zh-Hans":
        first, second = ZH_SAMPLE.split("，")
        lines = [first + "，", second]
        max_width = width - 48
        font, size = None, 30
        while size >= 16:
            candidate = ImageFont.truetype(str(font_path), size)
            if max(candidate.getlength(line) for line in lines) <= max_width:
                font = candidate
                break
            size -= 1
        if font is None:
            font = ImageFont.truetype(str(font_path), 16)
        line_height = int(font.size * 1.55)
        total_height = line_height * len(lines)
        y = (height - total_height) / 2 + line_height / 2
        for line in lines:
            draw.text((width / 2, y), line, font=font, fill=text_color, anchor="mm")
            y += line_height
    else:
        font, _, _ = fit_font(font_path, EN_SAMPLE, width - 48, 26, 14)
        draw.text((width / 2, height / 2), EN_SAMPLE, font=font, fill=text_color, anchor="mm")

    preview_path = V1 / "previews" / f"{entry['id']}.png"
    preview_path.parent.mkdir(parents=True, exist_ok=True)
    image.save(preview_path, format="PNG", optimize=True, compress_level=9)
    if preview_path.stat().st_size >= 200 * 1024:
        raise SystemExit(f"{entry['id']}: preview PNG exceeds 200KB")
    return preview_path


def license_page(entry, license_text):
    esc = html.escape
    font_link = f"../../{entry['file']}"
    preview_link = f"../../{entry['preview']}"
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{esc(entry['family'])} — License &amp; Attribution | BiblioFuse Font Library</title>
<style>
:root {{ color-scheme: light; }}
* {{ box-sizing: border-box; }}
body {{ margin: 0; font: 16px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #faf8f3; color: #1d1b17; }}
main {{ max-width: 820px; margin: 0 auto; padding: 32px 20px 64px; }}
a {{ color: #3c5a99; }}
.back {{ font-size: 14px; text-decoration: none; }}
h1 {{ font-size: 30px; line-height: 1.2; margin: 18px 0 6px; }}
.sub {{ color: #5c574e; margin: 0 0 22px; }}
.preview {{ display: block; width: 100%; max-width: 480px; height: auto; border-radius: 8px; }}
dl {{ display: grid; grid-template-columns: 150px 1fr; gap: 8px 16px; margin: 24px 0; }}
dt {{ color: #5c574e; font-weight: 600; }}
dd {{ margin: 0; overflow-wrap: anywhere; }}
.actions {{ display: flex; flex-wrap: wrap; gap: 10px; margin: 20px 0 28px; }}
.button {{ display: inline-block; padding: 8px 14px; border: 1px solid #d8d0c0; border-radius: 8px; background: #fff; text-decoration: none; color: #1d1b17; font-size: 14px; }}
pre {{ white-space: pre-wrap; overflow-wrap: anywhere; background: #fff; border: 1px solid #e4ded2; border-radius: 10px; padding: 18px; font: 13px/1.55 ui-monospace, SFMono-Regular, Menlo, monospace; }}
@media (max-width: 560px) {{ dl {{ grid-template-columns: 1fr; gap: 2px; }} dd {{ margin-bottom: 10px; }} }}
</style>
</head>
<body>
<main>
<a class="back" href="../../../">← BiblioFuse Font Library</a>
<h1>{esc(entry['family'])}</h1>
<p class="sub">{esc(entry['languageLabel'])} · {esc(entry['category'])} · {esc(entry['style'])}</p>
<img class="preview" src="{preview_link}" width="480" height="160" alt="{esc(entry['family'])} sample">
<dl>
<dt>Designer</dt><dd>{esc(entry['designer'])}</dd>
<dt>Copyright</dt><dd>{esc(entry['copyright'])}</dd>
<dt>License</dt><dd>SIL Open Font License 1.1 (<a href="https://openfontlicense.org" rel="noopener">OFL 1.1</a>)</dd>
<dt>Version</dt><dd>{esc(entry['version'])}</dd>
<dt>PostScript name</dt><dd><code>{esc(entry['postScriptName'])}</code></dd>
<dt>Source</dt><dd><a href="{esc(entry['sourceURL'])}" rel="noopener">{esc(entry['sourceURL'])}</a></dd>
</dl>
<div class="actions">
<a class="button" href="{font_link}">Download original font (.ttf)</a>
<a class="button" href="OFL.txt">Plain-text OFL.txt</a>
<a class="button" href="../../../manifest.json">manifest.json</a>
</div>
<h2>License text</h2>
<pre>{esc(license_text.rstrip())}</pre>
</main>
</body>
</html>
"""


def catalog_html(entries, generated_at):
    esc = html.escape
    zh = [e for e in entries if e["language"] == "zh-Hans"]
    en = [e for e in entries if e["language"] == "en"]

    def cards(items):
        blocks = []
        for e in items:
            blocks.append(
                f"""<article class="card" id="{esc(e['id'])}">
  <a href="v1/{esc(e['file'])}"><img src="v1/{esc(e['preview'])}" width="480" height="160" loading="lazy" alt="{esc(e['family'])} preview"></a>
  <div class="card-body">
    <h3>{esc(e['family'])}</h3>
    <p class="meta">{esc(e['designer'])}</p>
    <p class="meta">{esc(e['category'])} · {esc(e['style'])} · {format_size(e['sizeBytes'])} · OFL 1.1</p>
    <div class="links">
      <a class="dl" href="v1/{esc(e['file'])}" download>Download</a>
      <a href="v1/licenses/{esc(e['id'])}/">License</a>
      <a href="{esc(e['sourceURL'])}" rel="noopener">Source</a>
    </div>
  </div>
</article>"""
            )
        return "\n".join(blocks)

    total_bytes = sum(e["sizeBytes"] for e in entries)
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Font Library | BiblioFuse</title>
<style>
* {{ box-sizing: border-box; }}
body {{ margin: 0; font: 15px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; background: #faf8f3; color: #1d1b17; }}
main {{ max-width: 1180px; margin: 0 auto; padding: 36px 20px 64px; }}
a {{ color: #3c5a99; }}
header h1 {{ font-size: 30px; line-height: 1.2; margin: 0 0 8px; }}
header p {{ margin: 0 0 10px; color: #5c574e; max-width: 780px; }}
header .top-links {{ display: flex; flex-wrap: wrap; gap: 14px; font-size: 14px; margin-top: 12px; }}
section {{ margin-top: 38px; }}
section h2 {{ font-size: 22px; margin: 0 0 6px; }}
section .group-note {{ margin: 0 0 16px; color: #5c574e; font-size: 14px; }}
.grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 18px; }}
.card {{ background: #fff; border: 1px solid #e4ded2; border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; }}
.card img {{ display: block; width: 100%; height: auto; border-bottom: 1px solid #eee8dc; }}
.card-body {{ padding: 14px; display: flex; flex-direction: column; gap: 4px; flex: 1; }}
.card h3 {{ margin: 0 0 2px; font-size: 17px; line-height: 1.3; }}
.meta {{ margin: 0; font-size: 13px; color: #5c574e; }}
.links {{ display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 10px; font-size: 13px; }}
.links a {{ text-decoration: none; }}
.links a:hover {{ text-decoration: underline; }}
.links .dl {{ padding: 6px 12px; border-radius: 7px; background: #1d1b17; color: #fff; }}
.note {{ margin-top: 42px; background: #fff; border: 1px solid #e4ded2; border-radius: 12px; padding: 18px 20px; font-size: 13.5px; color: #3a362f; }}
.note h2 {{ font-size: 17px; margin: 0 0 8px; }}
.note p {{ margin: 0 0 8px; }}
.note p:last-child {{ margin-bottom: 0; }}
footer {{ margin-top: 28px; font-size: 12.5px; color: #6b655b; }}
</style>
</head>
<body>
<main>
<header>
<h1>BiblioFuse Font Library</h1>
<p>{len(entries)} open-source fonts ({len(zh)} Chinese, {len(en)} English) for reading, hosted as original, unmodified font files under the SIL Open Font License 1.1.</p>
<div class="top-links">
<a href="v1/manifest.json">manifest.json (v1)</a>
<a href="/">bibliofuse.com</a>
</div>
</header>
<section>
<h2>Chinese · 简体中文</h2>
<p class="group-note">{len(zh)} fonts · zh-Hans · SIL OFL 1.1</p>
<div class="grid">
{cards(zh)}
</div>
</section>
<section>
<h2>English</h2>
<p class="group-note">{len(en)} fonts · en · SIL OFL 1.1</p>
<div class="grid">
{cards(en)}
</div>
</section>
<div class="note">
<h2>License &amp; attribution</h2>
<p>Every font is distributed under the SIL Open Font License 1.1 and is hosted here as the original, unmodified font file from its upstream source — no subsetting, renaming, or format conversion. Each license folder includes the full OFL 1.1 text with the font's copyright notice at the top, plus links to the designer, source, and original download.</p>
<p>The OFL allows free use, modification, and redistribution (including bundling with software or apps) provided copyright and license notices are kept. Modified versions must not use Reserved Font Names, and the font files may not be sold by themselves.</p>
<p>Files total {format_size(total_bytes)}. Manifest generated {esc(generated_at)}. This catalog is kept out of search indexes (noindex); see <a href="v1/manifest.json">manifest.json</a> for machine-readable metadata.</p>
</div>
<footer>BiblioFuse · <a href="/">bibliofuse.com</a> · <a href="v1/manifest.json">Font manifest v1</a></footer>
</main>
</body>
</html>
"""


def build(generated_at, check_only=False):
    entries_with_meta = []
    seen_ids = set()
    seen_ps = set()
    seen_families = set()
    for spec in SPECS:
        entry, license_text, coverage_note = inspect_font(spec)
        if entry["id"] in seen_ids or entry["postScriptName"].casefold() in seen_ps or entry["family"].casefold() in seen_families:
            raise SystemExit(f"duplicate font entry: {entry['id']}")
        seen_ids.add(entry["id"])
        seen_ps.add(entry["postScriptName"].casefold())
        seen_families.add(entry["family"].casefold())
        if entry["category"] not in CATEGORY_ORDER:
            raise SystemExit(f"{entry['id']}: invalid category {entry['category']}")
        entries_with_meta.append((entry, license_text, coverage_note, spec))

    lang_rank = {"zh-Hans": 0, "en": 1}
    entries_with_meta.sort(key=lambda item: (lang_rank[item[0]["language"]], item[0]["family"].casefold()))
    entries = [item[0] for item in entries_with_meta]

    for lang in ("zh-Hans", "en"):
        count = sum(1 for e in entries if e["language"] == lang)
        if not (10 <= count <= 15):
            raise SystemExit(f"{lang}: expected 10-15 fonts, found {count}")

    manifest = {
        "schemaVersion": 1,
        "generatedAt": generated_at,
        "fonts": entries,
    }
    manifest_text = json.dumps(manifest, ensure_ascii=False, indent=2) + "\n"
    manifest_path = V1 / "manifest.json"

    if check_only:
        if not manifest_path.is_file():
            raise SystemExit("manifest.json is missing")
        existing = json.loads(manifest_path.read_text(encoding="utf-8"))
        existing_entries = {e["id"]: e for e in existing.get("fonts", [])}
        for e in entries:
            if existing_entries.get(e["id"]) != e:
                raise SystemExit(f"{e['id']}: manifest mismatch")
            for rel in (e["file"], e["preview"], f"licenses/{e['id']}/OFL.txt", f"licenses/{e['id']}/index.html"):
                if not (V1 / rel).is_file():
                    raise SystemExit(f"{e['id']}: missing {rel}")
            img = Image.open(V1 / e["preview"])
            if img.size != (480, 160):
                raise SystemExit(f"{e['id']}: unexpected preview size {img.size}")
        if len(existing_entries) != len(entries):
            raise SystemExit("manifest has unexpected extra entries")
        if not CATALOG.is_file():
            raise SystemExit("catalog page is missing")
        print(f"OK: {len(entries)} fonts verified; manifest, previews, license pages, and catalog are consistent.")
        return

    manifest_path.write_text(manifest_text, encoding="utf-8")

    for entry, license_text, coverage_note, spec in entries_with_meta:
        render_preview(V1 / entry["file"], entry)
        page_path = V1 / "licenses" / entry["id"] / "index.html"
        page_path.write_text(license_page(entry, license_text), encoding="utf-8")
        print(f"{entry['id']:28} {entry['family']:32} {entry['sizeBytes']:>10}  {entry['postScriptName']:34} {coverage_note}")

    CATALOG.write_text(catalog_html(entries, generated_at), encoding="utf-8")
    print(f"Wrote {manifest_path.relative_to(ROOT)}, previews, license pages, and {CATALOG.relative_to(ROOT)}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--generated-at", default=None)
    args = parser.parse_args()
    generated_at = args.generated_at or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    build(generated_at, check_only=args.check)


if __name__ == "__main__":
    main()
