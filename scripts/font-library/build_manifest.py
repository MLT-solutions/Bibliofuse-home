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
LATIN_COMMON_SAMPLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,;:!?'\"()&-"

LANGUAGE_ORDER = ["zh-Hans", "en", "ja", "ko", "ru", "es", "fr", "de", "pt", "nl", "id", "ms"]
LANGUAGE_META = {
    "zh-Hans": ("Chinese", "chinese", "Chinese · 简体中文"),
    "en": ("English", "latin", "English"),
    "ja": ("Japanese", "japanese", "Japanese · 日本語"),
    "ko": ("Korean", "korean", "Korean · 한국어"),
    "ru": ("Russian", "cyrillic", "Russian · Русский"),
    "es": ("Spanish", "latin", "Spanish · Español"),
    "fr": ("French", "latin", "French · Français"),
    "de": ("German", "latin", "German · Deutsch"),
    "pt": ("Portuguese", "latin", "Portuguese · Português"),
    "nl": ("Dutch", "latin", "Dutch · Nederlands"),
    "id": ("Indonesian", "latin", "Indonesian · Bahasa Indonesia"),
    "ms": ("Malay", "latin", "Malay · Bahasa Melayu"),
}
LANGUAGE_COUNTS = {
    "zh-Hans": (10, 15),
    "en": (10, 15),
    "ja": (10, 12),
    "ko": (10, 12),
    "ru": (10, 12),
    "es": (10, 12),
    "fr": (10, 12),
    "de": (10, 12),
    "pt": (10, 12),
    "nl": (10, 12),
    "id": (10, 12),
    "ms": (10, 12),
}
LANGUAGE_SAMPLES = {
    "zh-Hans": ZH_SAMPLE,
    "en": EN_SAMPLE,
    "ja": "あいうえおアイウエオ漢字日本語",
    "ko": "한글가나다라마바사",
    "ru": "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзий",
    "es": "áéíóúüñÁÉÍÓÚÑ¿¡",
    "fr": "àâæçéèêëîïôœùûüÿ",
    "de": "äöüßÄÖÜ",
    "pt": "áâãàçéêíóôõúÁÂÃÀÇÉÊÍÓÔÕÚ",
    "nl": "éëïóöü",
    "id": LATIN_COMMON_SAMPLE,
    "ms": LATIN_COMMON_SAMPLE,
}
PREVIEW_LINES = {
    "zh-Hans": ["夜幕尚未退去，", "港口早已空无一人。"],
    "en": [EN_SAMPLE],
    "ja": ["日本語の漢字と、", "あいうえお・アイウエオを書く。"],
    "ko": ["새벽의 항구에서 한글과", "가나다라마바사를 적었다."],
    "ru": ["Съешь же ещё этих мягких", "французских булок, да выпей чаю."],
    "es": ["¿Dónde está el pingüino que soñó", "con el niño? ¡Qué rápido corre por el túnel!"],
    "fr": ["À l'île, Noël, le pêcheur français a un rêve naïf :", "un cœur sûr et heureux près du port où il travaille."],
    "de": ["Über die Brücke läuft ein müder König", "mit Äpfeln und Öl die große Straße entlang."],
    "pt": ["À noite, o capitão põe o rádio no ônibus, ouve o coração", "do irmão no país, vê três gaivotas e sai só até o último cais."],
    "nl": ["Vóór het café beïnvloedt de reünie", "de financiële coördinatie van de haven."],
    "id": ["Di dekat pelabuhan, seorang nelayan", "membaca buku sambil menunggu fajar."],
    "ms": ["Di tepi pelabuhan, seorang nelayan", "membaca buku sambil menunggu subuh."],
}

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


NEW_SPECS = [
    ("ja", "ja-dela-gothic-one", "display", "artakana", "https://github.com/google/fonts/tree/main/ofl/delagothicone"),
    ("ja", "ja-dot-gothic-16", "display", "Fontworks Inc.", "https://github.com/google/fonts/tree/main/ofl/dotgothic16"),
    ("ja", "ja-m-plus-1p", "sans", "Coji Morishita, M+ Fonts Project", "https://github.com/google/fonts/tree/main/ofl/mplus1p"),
    ("ja", "ja-rounded-mplus-1c", "sans", "Coji Morishita, M+ Fonts Project", "https://github.com/google/fonts/tree/main/ofl/roundedmplus1c"),
    ("ja", "ja-sawarabi-gothic", "sans", "mshio", "https://github.com/google/fonts/tree/main/ofl/sawarabigothic"),
    ("ja", "ja-sawarabi-mincho", "serif", "mshio", "https://github.com/google/fonts/tree/main/ofl/sawarabimincho"),
    ("ja", "ja-shippori-mincho", "serif", "FONTDASU", "https://github.com/google/fonts/tree/main/ofl/shipporimincho"),
    ("ja", "ja-yomogi", "handwriting", "Satsuyako", "https://github.com/google/fonts/tree/main/ofl/yomogi"),
    ("ja", "ja-zen-antique", "serif", "Yoshimichi Ohira", "https://github.com/google/fonts/tree/main/ofl/zenantique"),
    ("ja", "ja-zen-kaku-gothic-new", "sans", "Yoshimichi Ohira", "https://github.com/google/fonts/tree/main/ofl/zenkakugothicnew"),
    ("ja", "ja-zen-maru-gothic", "sans", "Yoshimichi Ohira", "https://github.com/google/fonts/tree/main/ofl/zenmarugothic"),
    ("ja", "ja-zen-old-mincho", "serif", "Yoshimichi Ohira", "https://github.com/google/fonts/tree/main/ofl/zenoldmincho"),
    ("ko", "ko-black-han-sans", "display", "Zess Type", "https://github.com/google/fonts/tree/main/ofl/blackhansans"),
    ("ko", "ko-diphylleia", "serif", "Minha Hyung, JAMO", "https://github.com/google/fonts/tree/main/ofl/diphylleia"),
    ("ko", "ko-do-hyeon", "display", "Woowahan Brothers", "https://github.com/google/fonts/tree/main/ofl/dohyeon"),
    ("ko", "ko-gaegu", "handwriting", "JIKJI SOFT", "https://github.com/google/fonts/tree/main/ofl/gaegu"),
    ("ko", "ko-gothic-a1", "sans", "HanYang I&C Co", "https://github.com/google/fonts/tree/main/ofl/gothica1"),
    ("ko", "ko-gowun-batang", "serif", "Yanghee Ryu", "https://github.com/google/fonts/tree/main/ofl/gowunbatang"),
    ("ko", "ko-gowun-dodum", "sans", "Yanghee Ryu", "https://github.com/google/fonts/tree/main/ofl/gowundodum"),
    ("ko", "ko-gugi", "display", "TAE System & Typefaces Co.", "https://github.com/google/fonts/tree/main/ofl/gugi"),
    ("ko", "ko-jua", "display", "Woowahan Brothers", "https://github.com/google/fonts/tree/main/ofl/jua"),
    ("ko", "ko-nanum-gothic-coding", "mono", "Sandoll Communication", "https://github.com/google/fonts/tree/main/ofl/nanumgothiccoding"),
    ("ko", "ko-nanum-pen-script", "handwriting", "Sandoll Communication", "https://github.com/google/fonts/tree/main/ofl/nanumpenscript"),
    ("ko", "ko-song-myung", "serif", "JIKJI", "https://github.com/google/fonts/tree/main/ofl/songmyung"),
    ("ru", "ru-alegreya-sans", "sans", "Juan Pablo del Peral, HT Fonts", "https://github.com/google/fonts/tree/main/ofl/alegreyasans"),
    ("ru", "ru-alice", "serif", "Ksenya Erulevich, Cyreal", "https://github.com/google/fonts/tree/main/ofl/alice"),
    ("ru", "ru-bad-script", "handwriting", "Gaslight", "https://github.com/google/fonts/tree/main/ofl/badscript"),
    ("ru", "ru-forum", "display", "Denis Masharov", "https://github.com/google/fonts/tree/main/ofl/forum"),
    ("ru", "ru-golos-text", "sans", "Alexandra Korolkova, Vitaly Kuzmin", "https://github.com/googlefonts/golos-text"),
    ("ru", "ru-marck-script", "handwriting", "Denis Masharov", "https://github.com/google/fonts/tree/main/ofl/marckscript"),
    ("ru", "ru-old-standard-tt", "serif", "Alexey Kryukov", "https://github.com/google/fonts/tree/main/ofl/oldstandardtt"),
    ("ru", "ru-oranienbaum", "serif", "Oleg Pospelov, Jovanny Lemonad", "https://github.com/google/fonts/tree/main/ofl/oranienbaum"),
    ("ru", "ru-prata", "serif", "Cyreal", "https://github.com/google/fonts/tree/main/ofl/prata"),
    ("ru", "ru-pt-sans", "sans", "ParaType", "https://github.com/google/fonts/tree/main/ofl/ptsans"),
    ("ru", "ru-tenor-sans", "sans", "Denis Masharov", "https://github.com/google/fonts/tree/main/ofl/tenorsans"),
    ("ru", "ru-yeseva-one", "display", "Jovanny Lemonad", "https://github.com/google/fonts/tree/main/ofl/yesevaone"),
    ("es", "es-abril-fatface", "display", "TypeTogether", "https://github.com/google/fonts/tree/main/ofl/abrilfatface"),
    ("es", "es-alfa-slab-one", "display", "JM Solé", "https://github.com/google/fonts/tree/main/ofl/alfaslabone"),
    ("es", "es-barlow", "sans", "Jeremy Tribby", "https://github.com/google/fonts/tree/main/ofl/barlow"),
    ("es", "es-bellefair", "serif", "Nick Shinn, Liron Lavi Turkenic", "https://github.com/google/fonts/tree/main/ofl/bellefair"),
    ("es", "es-noticia-text", "serif", "JM Solé", "https://github.com/google/fonts/tree/main/ofl/noticiatext"),
    ("es", "es-pacifico", "handwriting", "Vernon Adams, Jacques Le Bailly, Botjo Nikoltchev, Ani Petrova", "https://github.com/google/fonts/tree/main/ofl/pacifico"),
    ("es", "es-poppins", "sans", "Indian Type Foundry, Jonny Pinhorn, Ninad Kale", "https://github.com/google/fonts/tree/main/ofl/poppins"),
    ("es", "es-quattrocento", "serif", "Impallari Type", "https://github.com/google/fonts/tree/main/ofl/quattrocento"),
    ("es", "es-titillium-web", "sans", "Accademia di Belle Arti di Urbino", "https://github.com/google/fonts/tree/main/ofl/titilliumweb"),
    ("es", "es-varela-round", "sans", "Joe Prince", "https://github.com/google/fonts/tree/main/ofl/varelaround"),
    ("es", "es-zilla-slab", "serif", "Typotheque", "https://github.com/google/fonts/tree/main/ofl/zillaslab"),
    ("fr", "fr-alata", "sans", "Spyros Zevelakis, Eben Sorkin", "https://github.com/google/fonts/tree/main/ofl/alata"),
    ("fr", "fr-bree-serif", "serif", "TypeTogether", "https://github.com/google/fonts/tree/main/ofl/breeserif"),
    ("fr", "fr-cantarell", "sans", "Dave Crossland", "https://github.com/google/fonts/tree/main/ofl/cantarell"),
    ("fr", "fr-courgette", "handwriting", "Karolina Lach", "https://github.com/google/fonts/tree/main/ofl/courgette"),
    ("fr", "fr-gilda-display", "display", "Eduardo Tunni", "https://github.com/google/fonts/tree/main/ofl/gildadisplay"),
    ("fr", "fr-hind", "sans", "Indian Type Foundry", "https://github.com/google/fonts/tree/main/ofl/hind"),
    ("fr", "fr-instrument-serif", "serif", "Rodrigo Fuenzalida, Jordan Egstad", "https://github.com/google/fonts/tree/main/ofl/instrumentserif"),
    ("fr", "fr-marcellus", "serif", "Astigmatic", "https://github.com/google/fonts/tree/main/ofl/marcellus"),
    ("fr", "fr-playfair-display-sc", "serif", "Claus Eggers Sørensen", "https://github.com/google/fonts/tree/main/ofl/playfairdisplaysc"),
    ("fr", "fr-questrial", "sans", "Joe Prince, Laura Meseguer", "https://github.com/google/fonts/tree/main/ofl/questrial"),
    ("fr", "fr-unna", "serif", "Omnibus-Type", "https://github.com/google/fonts/tree/main/ofl/unna"),
    ("de", "de-abeezee", "sans", "Anja Meiners", "https://github.com/google/fonts/tree/main/ofl/abeezee"),
    ("de", "de-be-vietnam-pro", "sans", "Lâm Bảo, Tony Le, ViệtAnh Nguyễn", "https://github.com/google/fonts/tree/main/ofl/bevietnampro"),
    ("de", "de-crete-round", "serif", "TypeTogether", "https://github.com/google/fonts/tree/main/ofl/creteround"),
    ("de", "de-cutive", "serif", "Vernon Adams", "https://github.com/google/fonts/tree/main/ofl/cutive"),
    ("de", "de-francois-one", "sans", "Vernon Adams", "https://github.com/google/fonts/tree/main/ofl/francoisone"),
    ("de", "de-lilita-one", "display", "Juan Montoreano", "https://github.com/google/fonts/tree/main/ofl/lilitaone"),
    ("de", "de-oxygen", "sans", "Vernon Adams", "https://github.com/google/fonts/tree/main/ofl/oxygen"),
    ("de", "de-patrick-hand", "handwriting", "Patrick Wagesreiter", "https://github.com/google/fonts/tree/main/ofl/patrickhand"),
    ("de", "de-sanchez", "serif", "Daniel Hernandez", "https://github.com/google/fonts/tree/main/ofl/sanchez"),
    ("de", "de-slabo-27px", "serif", "John Hudson", "https://github.com/google/fonts/tree/main/ofl/slabo27px"),
    ("de", "de-titan-one", "display", "Rodrigo Fuenzalida", "https://github.com/google/fonts/tree/main/ofl/titanone"),
    ("pt", "pt-adamina", "serif", "Cyreal", "https://github.com/google/fonts/tree/main/ofl/adamina"),
    ("pt", "pt-allura", "handwriting", "Robert Leuschke", "https://github.com/google/fonts/tree/main/ofl/allura"),
    ("pt", "pt-hammersmith-one", "sans", "Nicole Fally", "https://github.com/google/fonts/tree/main/ofl/hammersmithone"),
    ("pt", "pt-martel", "serif", "Dan Reynolds", "https://github.com/google/fonts/tree/main/ofl/martel"),
    ("pt", "pt-mukta", "sans", "Ek Type", "https://github.com/google/fonts/tree/main/ofl/mukta"),
    ("pt", "pt-neuton", "serif", "Brian Zick", "https://github.com/google/fonts/tree/main/ofl/neuton"),
    ("pt", "pt-righteous", "display", "Astigmatic", "https://github.com/google/fonts/tree/main/ofl/righteous"),
    ("pt", "pt-rowdies", "display", "Jaikishan Patel", "https://github.com/google/fonts/tree/main/ofl/rowdies"),
    ("pt", "pt-sarabun", "sans", "Suppakit Chalermlarp", "https://github.com/google/fonts/tree/main/ofl/sarabun"),
    ("pt", "pt-trocchi", "serif", "Vernon Adams", "https://github.com/google/fonts/tree/main/ofl/trocchi"),
    ("pt", "pt-viga", "sans", "Fontstage", "https://github.com/google/fonts/tree/main/ofl/viga"),
    ("nl", "nl-arapey", "serif", "Eduardo Tunni", "https://github.com/google/fonts/tree/main/ofl/arapey"),
    ("nl", "nl-asap-condensed", "sans", "Omnibus-Type", "https://github.com/google/fonts/tree/main/ofl/asapcondensed"),
    ("nl", "nl-bungee", "display", "David Jonathan Ross", "https://github.com/google/fonts/tree/main/ofl/bungee"),
    ("nl", "nl-dm-serif-text", "serif", "Colophon Foundry", "https://github.com/google/fonts/tree/main/ofl/dmseriftext"),
    ("nl", "nl-khand", "sans", "Indian Type Foundry", "https://github.com/google/fonts/tree/main/ofl/khand"),
    ("nl", "nl-libre-caslon-display", "serif", "Impallari Type", "https://github.com/google/fonts/tree/main/ofl/librecaslondisplay"),
    ("nl", "nl-oleo-script", "display", "soytutype fonts", "https://github.com/google/fonts/tree/main/ofl/oleoscript"),
    ("nl", "nl-rajdhani", "sans", "Indian Type Foundry", "https://github.com/google/fonts/tree/main/ofl/rajdhani"),
    ("nl", "nl-sacramento", "handwriting", "Astigmatic", "https://github.com/google/fonts/tree/main/ofl/sacramento"),
    ("nl", "nl-trirong", "serif", "Cadson Demak", "https://github.com/google/fonts/tree/main/ofl/trirong"),
    ("nl", "nl-yantramanav", "sans", "Erin McLaughlin", "https://github.com/google/fonts/tree/main/ofl/yantramanav"),
    ("id", "id-alike", "serif", "Sveta Sebyakina, Cyreal", "https://github.com/google/fonts/tree/main/ofl/alike"),
    ("id", "id-almendra", "serif", "Ana Sanfelippo", "https://github.com/google/fonts/tree/main/ofl/almendra"),
    ("id", "id-antic-didone", "serif", "Santiago Orozco", "https://github.com/google/fonts/tree/main/ofl/anticdidone"),
    ("id", "id-bangers", "display", "Vernon Adams", "https://github.com/google/fonts/tree/main/ofl/bangers"),
    ("id", "id-didact-gothic", "sans", "Daniel Johnson, Cyreal", "https://github.com/google/fonts/tree/main/ofl/didactgothic"),
    ("id", "id-gruppo", "display", "Vernon Adams", "https://github.com/google/fonts/tree/main/ofl/gruppo"),
    ("id", "id-marcellus-sc", "serif", "Astigmatic", "https://github.com/google/fonts/tree/main/ofl/marcellussc"),
    ("id", "id-news-cycle", "sans", "Nathan Willis", "https://github.com/google/fonts/tree/main/ofl/newscycle"),
    ("id", "id-passion-one", "display", "Fontstage", "https://github.com/google/fonts/tree/main/ofl/passionone"),
    ("id", "id-space-mono", "mono", "Colophon Foundry", "https://github.com/google/fonts/tree/main/ofl/spacemono"),
    ("id", "id-wix-madefor-text", "sans", "Dalton Maag", "https://github.com/google/fonts/tree/main/ofl/wixmadefortext"),
    ("ms", "ms-abhaya-libre", "serif", "Mooniak", "https://github.com/google/fonts/tree/main/ofl/abhayalibre"),
    ("ms", "ms-antic", "sans", "Santiago Orozco", "https://github.com/google/fonts/tree/main/ofl/antic"),
    ("ms", "ms-archivo-black", "sans", "Omnibus-Type", "https://github.com/google/fonts/tree/main/ofl/archivoblack"),
    ("ms", "ms-biryani", "sans", "Dan Reynolds, Mathieu Réguer", "https://github.com/google/fonts/tree/main/ofl/biryani"),
    ("ms", "ms-carlito", "sans", "Łukasz Dziedzic", "https://github.com/google/fonts/tree/main/ofl/carlito"),
    ("ms", "ms-cormorant-sc", "serif", "Christian Thalmann", "https://github.com/google/fonts/tree/main/ofl/cormorantsc"),
    ("ms", "ms-kaushan-script", "handwriting", "Impallari Type", "https://github.com/google/fonts/tree/main/ofl/kaushanscript"),
    ("ms", "ms-lobster", "display", "Impallari Type", "https://github.com/google/fonts/tree/main/ofl/lobster"),
    ("ms", "ms-patua-one", "display", "LatinoType", "https://github.com/google/fonts/tree/main/ofl/patuaone"),
    ("ms", "ms-saira-condensed", "sans", "Omnibus-Type", "https://github.com/google/fonts/tree/main/ofl/sairacondensed"),
    ("ms", "ms-scada", "sans", "Jovanny Lemonad", "https://github.com/google/fonts/tree/main/ofl/scada"),
]

for _language, _id, _category, _designer, _source in NEW_SPECS:
    _label, _script, _heading = LANGUAGE_META[_language]
    SPECS.append(
        {
            "id": _id,
            "language": _language,
            "languageLabel": _label,
            "script": _script,
            "style": "Regular",
            "category": _category,
            "designer": _designer,
            "sourceURL": _source,
        }
    )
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
    normalized = normalize_text(text)
    missing = [item for item in OFL_REQUIRED if normalize_text(item) not in normalized]
    if missing:
        raise SystemExit(f"{font_id}: OFL.txt is missing canonical OFL 1.1 text: {missing}")
    first = next((line.strip() for line in text.splitlines() if line.strip()), "")
    if "copyright" not in first.lower():
        raise SystemExit(f"{font_id}: OFL.txt must start with the font copyright line")
    if len(text) < 3800:
        raise SystemExit(f"{font_id}: OFL.txt is too short to contain the full license")


def find_font_path(font_id):
    for ext in ("ttf", "otf"):
        font_path = V1 / "fonts" / f"{font_id}.{ext}"
        if font_path.is_file():
            return font_path, ext
    raise SystemExit(f"{font_id}: missing font file fonts/{font_id}.ttf or .otf")


def inspect_font(spec):
    font_id = spec["id"]
    font_path, font_format = find_font_path(font_id)
    license_path = V1 / "licenses" / font_id / "OFL.txt"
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
    if license_url and ("OFL" not in license_url.upper() and "openfontlicense" not in license_url.lower()):
        raise SystemExit(f"{font_id}: name table license URL does not point to the OFL: {license_url!r}")

    lang = spec["language"]
    sample = LANGUAGE_SAMPLES[lang]
    missing = [ch for ch in sample if not ch.isspace() and ord(ch) not in cmap]
    if missing:
        raise SystemExit(f"{font_id}: sample is missing glyphs {missing!r}")
    preview_missing = sorted(
        {
            ch
            for line in PREVIEW_LINES[lang]
            for ch in line
            if not ch.isspace() and ord(ch) not in cmap
        }
    )
    if preview_missing:
        raise SystemExit(f"{font_id}: preview sample is missing glyphs {preview_missing!r}")

    if lang == "zh-Hans":
        common = gb2312_level1()
        covered = sum(1 for ch in common if ord(ch) in cmap)
        if covered < 3500:
            raise SystemExit(f"{font_id}: common Han coverage too low ({covered}/{len(common)})")
        coverage_note = f"{covered}/{len(common)} GB2312 L1"
    elif lang == "ja":
        coverage_note = "Japanese OK"
    elif lang == "ko":
        coverage_note = "Korean OK"
    elif lang == "ru":
        coverage_note = "Cyrillic OK"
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
        "file": f"fonts/{font_id}.{font_format}",
        "format": font_format,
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
    elif entry["language"] == "en":
        font, _, _ = fit_font(font_path, EN_SAMPLE, width - 48, 26, 14)
        draw.text((width / 2, height / 2), EN_SAMPLE, font=font, fill=text_color, anchor="mm")
    else:
        lines = PREVIEW_LINES[entry["language"]]
        max_width = width - 48
        font = None
        for size in range(30, 11, -1):
            candidate = ImageFont.truetype(str(font_path), size)
            line_height = int(size * 1.55)
            if (
                max(candidate.getlength(line) for line in lines) <= max_width
                and line_height * len(lines) <= height - 16
            ):
                font = candidate
                break
        if font is None:
            font = ImageFont.truetype(str(font_path), 12)
        line_height = int(font.size * 1.55)
        total_height = line_height * len(lines)
        y = (height - total_height) / 2 + line_height / 2
        for line in lines:
            draw.text((width / 2, y), line, font=font, fill=text_color, anchor="mm")
            y += line_height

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
<a class="button" href="{font_link}">Download original font (.{esc(entry['format'])})</a>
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
    groups = []
    for lang in LANGUAGE_ORDER:
        items = [e for e in entries if e["language"] == lang]
        if items:
            groups.append((lang, items))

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

    sections = []
    for lang, items in groups:
        heading = LANGUAGE_META[lang][2]
        sections.append(
            f"""<section>
<h2>{esc(heading)}</h2>
<p class="group-note">{len(items)} fonts · {esc(lang)} · SIL OFL 1.1</p>
<div class="grid">
{cards(items)}
</div>
</section>"""
        )
    sections_html = "\n".join(sections)
    summary = ", ".join(f"{len(items)} {LANGUAGE_META[lang][0]}" for lang, items in groups)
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
<p>{len(entries)} open-source fonts across {len(groups)} languages ({esc(summary)}) for reading, hosted as original, unmodified font files under the SIL Open Font License 1.1.</p>
<div class="top-links">
<a href="v1/manifest.json">manifest.json (v1)</a>
<a href="/">bibliofuse.com</a>
</div>
</header>
{sections_html}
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
        lang = entry["language"]
        if lang not in LANGUAGE_META:
            raise SystemExit(f"{entry['id']}: unsupported language {lang!r}")
        if (entry["languageLabel"], entry["script"]) != LANGUAGE_META[lang][:2]:
            raise SystemExit(f"{entry['id']}: languageLabel/script mismatch for {lang}")
        entries_with_meta.append((entry, license_text, coverage_note, spec))

    lang_rank = {lang: index for index, lang in enumerate(LANGUAGE_ORDER)}
    entries_with_meta.sort(key=lambda item: (lang_rank[item[0]["language"]], item[0]["family"].casefold()))
    entries = [item[0] for item in entries_with_meta]

    for lang in LANGUAGE_ORDER:
        count = sum(1 for e in entries if e["language"] == lang)
        low, high = LANGUAGE_COUNTS[lang]
        if not (low <= count <= high):
            raise SystemExit(f"{lang}: expected {low}-{high} fonts, found {count}")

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
        try:
            existing = json.loads(manifest_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            raise SystemExit(f"manifest.json is not valid JSON: {exc}")
        if existing.get("schemaVersion") != 1:
            raise SystemExit(f"unexpected manifest schemaVersion: {existing.get('schemaVersion')!r}")
        existing_list = existing.get("fonts", [])
        existing_entries = {e["id"]: e for e in existing_list}
        if len(existing_list) != len(existing_entries):
            raise SystemExit("manifest has duplicate font ids")
        if [e["id"] for e in existing_list] != [e["id"] for e in entries]:
            raise SystemExit("manifest entry order or membership does not match builder output")
        for e in entries:
            if existing_entries.get(e["id"]) != e:
                raise SystemExit(f"{e['id']}: manifest mismatch")
            if e["license"] != "OFL-1.1":
                raise SystemExit(f"{e['id']}: license is not OFL-1.1")
            if e["format"] != Path(e["file"]).suffix.lstrip("."):
                raise SystemExit(f"{e['id']}: format does not match file extension")
            font_path = V1 / e["file"]
            raw = font_path.read_bytes()
            if len(raw) != e["sizeBytes"]:
                raise SystemExit(f"{e['id']}: sizeBytes mismatch")
            if hashlib.sha256(raw).hexdigest() != e["sha256"]:
                raise SystemExit(f"{e['id']}: sha256 mismatch")
            for rel in (e["file"], e["preview"], f"licenses/{e['id']}/OFL.txt", f"licenses/{e['id']}/index.html"):
                if not (V1 / rel).is_file():
                    raise SystemExit(f"{e['id']}: missing {rel}")
            preview_path = V1 / e["preview"]
            if preview_path.stat().st_size >= 200 * 1024:
                raise SystemExit(f"{e['id']}: preview PNG exceeds 200KB")
            img = Image.open(preview_path)
            if img.size != (480, 160):
                raise SystemExit(f"{e['id']}: unexpected preview size {img.size}")
            page_text = (V1 / f"licenses/{e['id']}/index.html").read_text(encoding="utf-8")
            if 'name="robots" content="noindex, nofollow"' not in page_text:
                raise SystemExit(f"{e['id']}: license page is missing noindex meta")
        if len(existing_entries) != len(entries):
            raise SystemExit("manifest has unexpected extra entries")
        if not CATALOG.is_file():
            raise SystemExit("catalog page is missing")
        catalog_text = CATALOG.read_text(encoding="utf-8")
        if 'name="robots" content="noindex, nofollow"' not in catalog_text:
            raise SystemExit("catalog page is missing noindex meta")
        for e in entries:
            for needle in (
                f'id="{html.escape(e["id"])}"',
                f'v1/{html.escape(e["file"])}',
                f'v1/{html.escape(e["preview"])}',
                f'v1/licenses/{html.escape(e["id"])}/',
            ):
                if needle not in catalog_text:
                    raise SystemExit(f"{e['id']}: catalog is missing {needle}")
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
