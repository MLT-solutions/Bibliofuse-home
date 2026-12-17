# Downloadable font library

Static, noindexed library of open-source reading fonts hosted at
`https://bibliofuse.com/fonts/` for BiblioFuse apps (and anyone else). The
machine-readable manifest under `public/fonts/v1/` is the canonical source of
truth consumed by the iOS and Android apps.

Current set (2026-12-17): **138 fonts across 12 languages** — 12 Chinese
(`zh-Hans`, 简体中文), 13 English (`en`), 12 Japanese (`ja`), 12 Korean (`ko`),
12 Russian (`ru`), and 11 each Spanish (`es`), French (`fr`), German (`de`),
Portuguese (`pt`), Dutch (`nl`), Indonesian (`id`), and Malay (`ms`). All are
static `Regular` TTF faces under SIL Open Font License 1.1. Total hosted size is
~216.5 MB; the 2026-12-17 expansion added 113 fonts (~89.7 MiB), with Japanese
(~43.1 MiB) and Korean (~34.0 MiB) dominating. The original 25 Chinese/English
fonts and their manifest entries remain unchanged. German (`de`) is included
for Android language support.

## Layout

| Path | What it is |
|---|---|
| `public/fonts/index.html` | Static catalog page, grouped by language (Chinese, English, Japanese, Korean, Russian, Spanish, French, German, Portuguese, Dutch, Indonesian, Malay), noindex. Self-contained CSS, links to previews, downloads, license pages, sources, and `v1/manifest.json`. |
| `public/fonts/v1/manifest.json` | Manifest contract (`schemaVersion: 1`). |
| `public/fonts/v1/fonts/<id>.<ttf\|otf>` | Original, unmodified font bytes from upstream (byte-for-byte; SHA-256 recorded in manifest). All current hosted files are `.ttf`; the builder also accepts `.otf` and records the matching `format`. |
| `public/fonts/v1/previews/<id>.png` | 480×160 PNG rendered with Pillow using the actual font file, <200 KB each. Samples are language-appropriate: Chinese `夜幕尚未退去，港口早已空无一人。`; English `The harbor emptied an hour before dawn.`; Japanese `日本語の漢字と、あいうえお・アイウエオを書く。`; Korean `새벽의 항구에서 한글과 가나다라마바사를 적었다.`; Russian `Съешь же ещё этих мягких французских булок, да выпей чаю.`; Spanish/French/German/Portuguese/Dutch/Indonesian/Malay use key-accented or common-Latin sentences defined in `PREVIEW_LINES`. |
| `public/fonts/v1/licenses/<id>/OFL.txt` | Upstream SIL OFL 1.1 text with the font's copyright line(s) at the top. |
| `public/fonts/v1/licenses/<id>/index.html` | Noindex license/attribution page: family, designer, copyright, license, version, PostScript name, source link, font download link, full OFL text. `licenseURL` points to this directory URL. |
| `scripts/font-library/build_manifest.py` | Reproducible builder/validator for manifest, previews, license pages, and catalog. Enforces per-language glyph samples/preview coverage, OFL 1.1 name-table/license-text checks, uniqueness, counts, and `--check` consistency. |

`public/` is copied verbatim by Vite into `dist/`, so these files deploy as static
assets without any React route or prerender involvement.

## Manifest contract

URL: `https://bibliofuse.com/fonts/v1/manifest.json`

Relative paths (`file`, `preview`) resolve against `https://bibliofuse.com/fonts/v1/`.
`licenseURL` is an absolute directory URL (`.../licenses/<id>/`, served by its
`index.html`).

```json
{
  "schemaVersion": 1,
  "generatedAt": "2026-12-17T00:00:00Z",
  "fonts": [
    {
      "id": "zh-liu-jian-mao-cao",
      "family": "Liu Jian Mao Cao",
      "language": "zh-Hans",
      "languageLabel": "Chinese",
      "script": "chinese",
      "style": "Regular",
      "category": "handwriting",
      "postScriptName": "LiuJianMaoCao-Regular",
      "file": "fonts/zh-liu-jian-mao-cao.ttf",
      "format": "ttf",
      "sizeBytes": 4951804,
      "sha256": "cab396b91a5b7c0b4005a35891180d06e6751f5ac261fe680aec65c1ae209033",
      "preview": "previews/zh-liu-jian-mao-cao.png",
      "license": "OFL-1.1",
      "licenseURL": "https://bibliofuse.com/fonts/v1/licenses/zh-liu-jian-mao-cao/",
      "copyright": "Copyright 2018 The Liu Jian Mao Cao Project Authors (https://www.github.com/googlefonts/liujianmaocao)",
      "designer": "Liu Zhengjiang, Kimberly Geswein, ZhongQi",
      "sourceURL": "https://github.com/google/fonts/tree/main/ofl/liujianmaocao",
      "version": "1.003"
    }
  ]
}
```

- **Ordering**: Chinese (`zh-Hans`) entries first, then English (`en`), then the
  added languages in order `ja`, `ko`, `ru`, `es`, `fr`, `de`, `pt`, `nl`, `id`,
  `ms`; family alphabetical (case-insensitive) within each language. The
  original Chinese/English order is preserved exactly.
- **Enums**: `language` is one of `zh-Hans`, `en`, `ja`, `ko`, `ru`, `es`, `fr`,
  `de`, `pt`, `nl`, `id`, `ms`; `script` is one of `chinese`, `latin`,
  `japanese`, `korean`, `cyrillic` (`latin` for es/fr/de/pt/nl/id/ms,
  `cyrillic` for ru, `japanese` for ja, `korean` for ko); `category` is one of
  `serif`/`sans`/`display`/`handwriting`/`mono`; `style` is `"Regular"`;
  `format` is `"ttf"` (or `"otf"` for an OTF file; all current files are TTF);
  `license` is `"OFL-1.1"`.
- **Font-derived fields**: `family`, `postScriptName`, `copyright`, and `version`
  are extracted from the font's `name` table by the builder (nameID 1/16, 6, 0,
  and 5 respectively; `version` is the leading version token after `Version `).
  `sha256` is lowercase hex over the exact hosted bytes; `sizeBytes` is the exact
  byte count. `designer` and `sourceURL` come from the builder's `SPECS` table
  and match upstream metadata.
- `generatedAt` is the generation timestamp; both the initial build and the
  2026-12-17 expansion used `2026-12-17T00:00:00Z`. Rerun with `--generated-at`
  to pin a deterministic value.
- `languageLabel` values are `Chinese`, `English`, `Japanese`, `Korean`,
  `Russian`, `Spanish`, `French`, `German`, `Portuguese`, `Dutch`, `Indonesian`,
  and `Malay`.

## Selection rules

- **License**: only SIL Open Font License 1.1. Each candidate was verified inside
  the font's own `name` table (nameID 0 copyright + nameID 13 license
  description naming SIL OFL 1.1, plus the OFL URL when present) **and** against
  upstream `OFL.txt` / `LICENSE.txt`, which must contain the full canonical OFL
  1.1 text (including the `PREAMBLE` through `DISCLAIMER` sections; the builder
  normalizes line wrapping when matching the header sentence). Apache/GPL/custom/
  unknown licenses were excluded (for example LXGW Neo XiHei / Neo ZhiSong carry
  the IPA Font License, so they are not hosted). The strict nameID 13 check
  excluded Nanum Gothic, Nanum Myeongjo, Nanum Brush Script (nameID 13 is
  `NHN Corporation`, not OFL 1.1), and Arvo (missing nameID 13) even though their
  upstream `OFL.txt` files are OFL 1.1.
- **Unmodified originals**: the hosted `.ttf` files are original upstream bytes —
  no subsetting, renaming, or conversion. This avoids OFL Reserved Font Name
  problems (several fonts carry RFNs such as LXGW / Plex / Lato / Gentium).
- **Uniqueness**: no family overlaps iOS built-ins (New York, Georgia, Charter,
  Iowan Old Style, Palatino, Avenir Next, Gill Sans, Songti SC, Kaiti SC,
  Hiragino Mincho/Sans, AppleMyungjo, Apple SD Gothic Neo), Android/Noto system
  families (Roboto, Noto Sans/Serif, Noto Sans/Serif CJK, Source Han Sans/Serif =
  Noto CJK), or app-bundled reader fonts (Literata, Lora, Atkinson Hyperlegible).
  All 138 hosted families, IDs, and PostScript names are unique across the whole
  library (verified by the builder).
- **Faces**: one static Regular face per family. No variable fonts are hosted;
  variable-only families were skipped unless an official upstream static Regular
  build exists (EB Garamond and Libre Baskerville come from their upstream static
  `fonts/ttf`, Inter from the official v4.1 release zip, and Golos Text from
  `googlefonts/golos-text` static `fonts/ttf`). All 138 hosted files are `.ttf`
  (the builder accepts `.ttf`/`.otf` and records the extension in `format`).
- **Coverage**: the builder enforces the language-specific sample for every font
  plus its preview sample; Latin-language families also cover basic Latin:
  - `zh-Hans`: all 3,755 GB2312 Level-1 common Han characters + preview.
  - `en`: basic Latin + preview.
  - `ja`: `あいうえおアイウエオ漢字日本語` + preview (hiragana, katakana, kanji).
  - `ko`: `한글가나다라마바사` + preview.
  - `ru`: `АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзий` + preview (Cyrillic).
  - `es`: `áéíóúüñÁÉÍÓÚÑ¿¡` + basic Latin + preview.
  - `fr`: `àâæçéèêëîïôœùûüÿ` + basic Latin + preview.
  - `de`: `äöüßÄÖÜ` + basic Latin + preview.
  - `pt`: `áâãàçéêíóôõúÁÂÃÀÇÉÊÍÓÔÕÚ` + basic Latin + preview.
  - `nl`: `éëïóöü` + basic Latin + preview.
  - `id`/`ms`: common Latin (`LATIN_COMMON_SAMPLE`) + preview.
- **Size**: Chinese fonts are 3.6–25.9 MB each; the 113 added fonts total
  ~89.7 MiB (Japanese 43.1 MiB, Korean 34.0 MiB, Russian 2.1 MiB, Spanish
  1.5 MiB, French 1.4 MiB, German 0.8 MiB, Portuguese 1.4 MiB, Dutch 1.5 MiB,
  Indonesian 1.0 MiB, Malay 3.0 MiB). Total hosted set is ~216.5 MB. All files
  are below Cloudflare Pages' 25 MiB per-file asset limit; the largest new file
  is Shippori Mincho (8.7 MB). LXGW WenKai (25.9 MB) and Xiaolai (22.2 MB) remain
  the largest overall; they are kept because they are flagship
  reading/handwriting faces with full common-Han coverage.
- **Sources**: files were downloaded from official upstream repos/releases or
  Google Fonts' official `google/fonts` repo. The 112 new Google Fonts families
  use raw static Regular files and `OFL.txt` from `google/fonts` `ofl/<family>`;
  Golos Text (`ru-golos-text`) uses the official `googlefonts/golos-text` static
  `fonts/ttf/GolosText-Regular.ttf` and `OFL.txt` because `google/fonts` only
  hosts its variable build. The `LazyXenon/private-font-library` index was used
  for earlier candidate research, but hosted files are original upstream
  downloads, not copies from that mirror (many mirror files are
  renamed/re-hosted).

### Language coverage summary

| Language | Code | Script | Fonts | Added font size |
|---|---|---|---|---|
| Chinese (Simplified) | `zh-Hans` | `chinese` | 12 | pre-existing |
| English | `en` | `latin` | 13 | pre-existing |
| Japanese | `ja` | `japanese` | 12 | 43.1 MB |
| Korean | `ko` | `korean` | 12 | 34.0 MB |
| Russian | `ru` | `cyrillic` | 12 | 2.1 MB |
| Spanish | `es` | `latin` | 11 | 1.5 MB |
| French | `fr` | `latin` | 11 | 1.4 MB |
| German | `de` | `latin` | 11 | 0.8 MB |
| Portuguese | `pt` | `latin` | 11 | 1.4 MB |
| Dutch | `nl` | `latin` | 11 | 1.5 MB |
| Indonesian | `id` | `latin` | 11 | 1.0 MB |
| Malay | `ms` | `latin` | 11 | 3.0 MB |
| **Total** | | | **138** | **+89.7 MiB** |

### Roster

| Language | ID | Family | Category | Source | Size |
|---|---|---|---|---|---|
| zh-Hans | `zh-lxgw-wenkai` | LXGW WenKai | serif | lxgw/LxgwWenKai v1.530 | 25.9 MB |
| zh-Hans | `zh-zhuque-fangsong` | Zhuque Fangsong (technical preview) | serif | TrionesType/zhuque v0.212 | 8.8 MB |
| zh-Hans | `zh-lxgw-zhenkai` | LXGW ZhenKai Slab GB | serif | lxgw/LxgwZhenKai v0.828 | 17.5 MB |
| zh-Hans | `zh-lxgw-markergothic` | LXGW Marker Gothic | sans | lxgw/LxgwMarkerGothic v1.015 | 3.6 MB |
| zh-Hans | `zh-xiaolai` | Xiaolai | handwriting | lxgw/kose-font v3.126 | 22.2 MB |
| zh-Hans | `zh-yozai` | Yozai | handwriting | lxgw/yozai-font v0.868 | 15.6 MB |
| zh-Hans | `zh-ma-shan-zheng` | Ma Shan Zheng | handwriting | google/fonts `ofl/mashanzheng` | 5.9 MB |
| zh-Hans | `zh-zcool-xiaowei` | ZCOOL XiaoWei | serif | google/fonts `ofl/zcoolxiaowei` | 6.3 MB |
| zh-Hans | `zh-zcool-qingke-huangyou` | ZCOOL QingKe HuangYou | sans | google/fonts `ofl/zcoolqingkehuangyou` | 8.3 MB |
| zh-Hans | `zh-long-cang` | Long Cang | handwriting | google/fonts `ofl/longcang` | 5.2 MB |
| zh-Hans | `zh-liu-jian-mao-cao` | Liu Jian Mao Cao | handwriting | google/fonts `ofl/liujianmaocao` | 5.0 MB |
| zh-Hans | `zh-zhi-mang-xing` | Zhi Mang Xing | handwriting | google/fonts `ofl/zhimangxing` | 4.1 MB |
| en | `en-eb-garamond` | EB Garamond | serif | octaviopardo/EBGaramond12 (static `fonts/ttf`) | 627 KB |
| en | `en-libre-baskerville` | Libre Baskerville | serif | impallari/Libre-Baskerville (static `fonts/ttf`) | 156 KB |
| en | `en-crimson-text` | Crimson Text | serif | google/fonts `ofl/crimsontext` | 107 KB |
| en | `en-cardo` | Cardo | serif | google/fonts `ofl/cardo` | 400 KB |
| en | `en-spectral` | Spectral | serif | google/fonts `ofl/spectral` | 261 KB |
| en | `en-gentium-book-plus` | Gentium Book Plus | serif | google/fonts `ofl/gentiumbookplus` | 819 KB |
| en | `en-ibm-plex-serif` | IBM Plex Serif | serif | google/fonts `ofl/ibmplexserif` | 163 KB |
| en | `en-pt-serif` | PT Serif | serif | google/fonts `ofl/ptserif` (Google `Web` static build) | 359 KB |
| en | `en-fira-sans` | Fira Sans | sans | google/fonts `ofl/firasans` | 457 KB |
| en | `en-lato` | Lato | sans | google/fonts `ofl/lato` | 657 KB |
| en | `en-inter` | Inter | sans | rsms/inter v4.1 release (`extras/ttf`) | 412 KB |
| en | `en-dm-serif-display` | DM Serif Display | display | google/fonts `ofl/dmserifdisplay` | 77 KB |
| en | `en-ibm-plex-mono` | IBM Plex Mono | mono | google/fonts `ofl/ibmplexmono` | 136 KB |


### Roster — added languages (2026-12-17)

| Language | ID | Family | Category | Source | Size |
|---|---|---|---|---|---|
| ja | `ja-dela-gothic-one` | Dela Gothic One | display | google/fonts `ofl/delagothicone` | 2.4 MB |
| ja | `ja-dot-gothic-16` | DotGothic16 | display | google/fonts `ofl/dotgothic16` | 2.0 MB |
| ja | `ja-m-plus-1p` | M PLUS 1p | sans | google/fonts `ofl/mplus1p` | 1.7 MB |
| ja | `ja-rounded-mplus-1c` | Rounded Mplus 1c | sans | google/fonts `ofl/roundedmplus1c` | 3.2 MB |
| ja | `ja-sawarabi-gothic` | Sawarabi Gothic | sans | google/fonts `ofl/sawarabigothic` | 1.8 MB |
| ja | `ja-sawarabi-mincho` | Sawarabi Mincho | serif | google/fonts `ofl/sawarabimincho` | 3.5 MB |
| ja | `ja-shippori-mincho` | Shippori Mincho | serif | google/fonts `ofl/shipporimincho` | 8.3 MB |
| ja | `ja-yomogi` | Yomogi | handwriting | google/fonts `ofl/yomogi` | 3.9 MB |
| ja | `ja-zen-antique` | Zen Antique | serif | google/fonts `ofl/zenantique` | 5.3 MB |
| ja | `ja-zen-kaku-gothic-new` | Zen Kaku Gothic New | sans | google/fonts `ofl/zenkakugothicnew` | 2.3 MB |
| ja | `ja-zen-maru-gothic` | Zen Maru Gothic | sans | google/fonts `ofl/zenmarugothic` | 3.7 MB |
| ja | `ja-zen-old-mincho` | Zen Old Mincho | serif | google/fonts `ofl/zenoldmincho` | 5.2 MB |
| ko | `ko-black-han-sans` | Black Han Sans | display | google/fonts `ofl/blackhansans` | 975 KB |
| ko | `ko-diphylleia` | Diphylleia | serif | google/fonts `ofl/diphylleia` | 1.9 MB |
| ko | `ko-do-hyeon` | Do Hyeon | display | google/fonts `ofl/dohyeon` | 859 KB |
| ko | `ko-gaegu` | Gaegu | handwriting | google/fonts `ofl/gaegu` | 3.0 MB |
| ko | `ko-gothic-a1` | Gothic A1 | sans | google/fonts `ofl/gothica1` | 2.2 MB |
| ko | `ko-gowun-batang` | Gowun Batang | serif | google/fonts `ofl/gowunbatang` | 8.0 MB |
| ko | `ko-gowun-dodum` | Gowun Dodum | sans | google/fonts `ofl/gowundodum` | 6.9 MB |
| ko | `ko-gugi` | Gugi | display | google/fonts `ofl/gugi` | 968 KB |
| ko | `ko-jua` | Jua | display | google/fonts `ofl/jua` | 2.0 MB |
| ko | `ko-nanum-pen-script` | Nanum Pen | handwriting | google/fonts `ofl/nanumpenscript` | 3.1 MB |
| ko | `ko-nanum-gothic-coding` | NanumGothicCoding | mono | google/fonts `ofl/nanumgothiccoding` | 2.2 MB |
| ko | `ko-song-myung` | Song Myung | serif | google/fonts `ofl/songmyung` | 1.9 MB |
| ru | `ru-alegreya-sans` | Alegreya Sans | sans | google/fonts `ofl/alegreyasans` | 258 KB |
| ru | `ru-alice` | Alice | serif | google/fonts `ofl/alice` | 126 KB |
| ru | `ru-bad-script` | Bad Script | handwriting | google/fonts `ofl/badscript` | 180 KB |
| ru | `ru-forum` | Forum | display | google/fonts `ofl/forum` | 296 KB |
| ru | `ru-golos-text` | Golos Text | sans | googlefonts/golos-text (static `fonts/ttf`) | 87 KB |
| ru | `ru-marck-script` | Marck Script | handwriting | google/fonts `ofl/marckscript` | 82 KB |
| ru | `ru-old-standard-tt` | Old Standard TT | serif | google/fonts `ofl/oldstandardtt` | 244 KB |
| ru | `ru-oranienbaum` | Oranienbaum | serif | google/fonts `ofl/oranienbaum` | 138 KB |
| ru | `ru-prata` | Prata | serif | google/fonts `ofl/prata` | 99 KB |
| ru | `ru-pt-sans` | PT Sans | sans | google/fonts `ofl/ptsans` | 433 KB |
| ru | `ru-tenor-sans` | Tenor Sans | sans | google/fonts `ofl/tenorsans` | 129 KB |
| ru | `ru-yeseva-one` | Yeseva One | display | google/fonts `ofl/yesevaone` | 105 KB |
| es | `es-abril-fatface` | Abril Fatface | display | google/fonts `ofl/abrilfatface` | 66 KB |
| es | `es-alfa-slab-one` | Alfa Slab One | display | google/fonts `ofl/alfaslabone` | 95 KB |
| es | `es-barlow` | Barlow | sans | google/fonts `ofl/barlow` | 102 KB |
| es | `es-bellefair` | Bellefair | serif | google/fonts `ofl/bellefair` | 64 KB |
| es | `es-noticia-text` | Noticia Text | serif | google/fonts `ofl/noticiatext` | 113 KB |
| es | `es-pacifico` | Pacifico | handwriting | google/fonts `ofl/pacifico` | 322 KB |
| es | `es-poppins` | Poppins | sans | google/fonts `ofl/poppins` | 157 KB |
| es | `es-quattrocento` | Quattrocento | serif | google/fonts `ofl/quattrocento` | 154 KB |
| es | `es-titillium-web` | Titillium Web | sans | google/fonts `ofl/titilliumweb` | 62 KB |
| es | `es-varela-round` | Varela Round | sans | google/fonts `ofl/varelaround` | 130 KB |
| es | `es-zilla-slab` | Zilla Slab | serif | google/fonts `ofl/zillaslab` | 264 KB |
| fr | `fr-alata` | Alata | sans | google/fonts `ofl/alata` | 341 KB |
| fr | `fr-bree-serif` | Bree Serif | serif | google/fonts `ofl/breeserif` | 45 KB |
| fr | `fr-cantarell` | Cantarell | sans | google/fonts `ofl/cantarell` | 42 KB |
| fr | `fr-courgette` | Courgette | handwriting | google/fonts `ofl/courgette` | 119 KB |
| fr | `fr-gilda-display` | Gilda Display | display | google/fonts `ofl/gildadisplay` | 66 KB |
| fr | `fr-hind` | Hind | sans | google/fonts `ofl/hind` | 293 KB |
| fr | `fr-instrument-serif` | Instrument Serif | serif | google/fonts `ofl/instrumentserif` | 68 KB |
| fr | `fr-marcellus` | Marcellus | serif | google/fonts `ofl/marcellus` | 45 KB |
| fr | `fr-playfair-display-sc` | Playfair Display SC | serif | google/fonts `ofl/playfairdisplaysc` | 197 KB |
| fr | `fr-questrial` | Questrial | sans | google/fonts `ofl/questrial` | 180 KB |
| fr | `fr-unna` | Unna | serif | google/fonts `ofl/unna` | 69 KB |
| de | `de-abeezee` | ABeeZee | sans | google/fonts `ofl/abeezee` | 45 KB |
| de | `de-be-vietnam-pro` | Be Vietnam Pro | sans | google/fonts `ofl/bevietnampro` | 130 KB |
| de | `de-crete-round` | Crete Round | serif | google/fonts `ofl/creteround` | 58 KB |
| de | `de-cutive` | Cutive | serif | google/fonts `ofl/cutive` | 73 KB |
| de | `de-francois-one` | Francois One | sans | google/fonts `ofl/francoisone` | 77 KB |
| de | `de-lilita-one` | Lilita One | display | google/fonts `ofl/lilitaone` | 27 KB |
| de | `de-oxygen` | Oxygen | sans | google/fonts `ofl/oxygen` | 47 KB |
| de | `de-patrick-hand` | Patrick Hand | handwriting | google/fonts `ofl/patrickhand` | 210 KB |
| de | `de-sanchez` | Sanchez | serif | google/fonts `ofl/sanchez` | 71 KB |
| de | `de-slabo-27px` | Slabo 27px | serif | google/fonts `ofl/slabo27px` | 55 KB |
| de | `de-titan-one` | Titan One | display | google/fonts `ofl/titanone` | 54 KB |
| pt | `pt-adamina` | Adamina | serif | google/fonts `ofl/adamina` | 112 KB |
| pt | `pt-allura` | Allura | handwriting | google/fonts `ofl/allura` | 241 KB |
| pt | `pt-hammersmith-one` | Hammersmith One | sans | google/fonts `ofl/hammersmithone` | 100 KB |
| pt | `pt-martel` | Martel | serif | google/fonts `ofl/martel` | 166 KB |
| pt | `pt-mukta` | Mukta | sans | google/fonts `ofl/mukta` | 422 KB |
| pt | `pt-neuton` | Neuton | serif | google/fonts `ofl/neuton` | 63 KB |
| pt | `pt-righteous` | Righteous | display | google/fonts `ofl/righteous` | 42 KB |
| pt | `pt-rowdies` | Rowdies | display | google/fonts `ofl/rowdies` | 75 KB |
| pt | `pt-sarabun` | Sarabun | sans | google/fonts `ofl/sarabun` | 88 KB |
| pt | `pt-trocchi` | Trocchi | serif | google/fonts `ofl/trocchi` | 67 KB |
| pt | `pt-viga` | Viga | sans | google/fonts `ofl/viga` | 28 KB |
| nl | `nl-arapey` | Arapey | serif | google/fonts `ofl/arapey` | 26 KB |
| nl | `nl-asap-condensed` | Asap Condensed | sans | google/fonts `ofl/asapcondensed` | 108 KB |
| nl | `nl-bungee` | Bungee | display | google/fonts `ofl/bungee` | 116 KB |
| nl | `nl-dm-serif-text` | DM Serif Text | serif | google/fonts `ofl/dmseriftext` | 77 KB |
| nl | `nl-khand` | Khand | sans | google/fonts `ofl/khand` | 309 KB |
| nl | `nl-libre-caslon-display` | Libre Caslon Display | serif | google/fonts `ofl/librecaslondisplay` | 99 KB |
| nl | `nl-oleo-script` | Oleo Script | display | google/fonts `ofl/oleoscript` | 34 KB |
| nl | `nl-rajdhani` | Rajdhani | sans | google/fonts `ofl/rajdhani` | 369 KB |
| nl | `nl-sacramento` | Sacramento | handwriting | google/fonts `ofl/sacramento` | 78 KB |
| nl | `nl-trirong` | Trirong | serif | google/fonts `ofl/trirong` | 193 KB |
| nl | `nl-yantramanav` | Yantramanav | sans | google/fonts `ofl/yantramanav` | 150 KB |
| id | `id-alike` | Alike | serif | google/fonts `ofl/alike` | 68 KB |
| id | `id-almendra` | Almendra | serif | google/fonts `ofl/almendra` | 67 KB |
| id | `id-antic-didone` | Antic Didone | serif | google/fonts `ofl/anticdidone` | 39 KB |
| id | `id-bangers` | Bangers | display | google/fonts `ofl/bangers` | 91 KB |
| id | `id-didact-gothic` | Didact Gothic | sans | google/fonts `ofl/didactgothic` | 190 KB |
| id | `id-gruppo` | Gruppo | display | google/fonts `ofl/gruppo` | 74 KB |
| id | `id-marcellus-sc` | Marcellus SC | serif | google/fonts `ofl/marcellussc` | 47 KB |
| id | `id-news-cycle` | News Cycle | sans | google/fonts `ofl/newscycle` | 175 KB |
| id | `id-passion-one` | Passion One | display | google/fonts `ofl/passionone` | 24 KB |
| id | `id-space-mono` | Space Mono | mono | google/fonts `ofl/spacemono` | 97 KB |
| id | `id-wix-madefor-text` | Wix Madefor Text | sans | google/fonts `ofl/wixmadefortext` | 105 KB |
| ms | `ms-abhaya-libre` | Abhaya Libre | serif | google/fonts `ofl/abhayalibre` | 542 KB |
| ms | `ms-antic` | Antic | sans | google/fonts `ofl/antic` | 38 KB |
| ms | `ms-archivo-black` | Archivo Black | sans | google/fonts `ofl/archivoblack` | 89 KB |
| ms | `ms-biryani` | Biryani | sans | google/fonts `ofl/biryani` | 176 KB |
| ms | `ms-carlito` | Carlito | sans | google/fonts `ofl/carlito` | 613 KB |
| ms | `ms-cormorant-sc` | Cormorant SC | serif | google/fonts `ofl/cormorantsc` | 746 KB |
| ms | `ms-kaushan-script` | Kaushan Script | handwriting | google/fonts `ofl/kaushanscript` | 206 KB |
| ms | `ms-lobster` | Lobster | display | google/fonts `ofl/lobster` | 397 KB |
| ms | `ms-patua-one` | Patua One | display | google/fonts `ofl/patuaone` | 35 KB |
| ms | `ms-saira-condensed` | Saira Condensed | sans | google/fonts `ofl/sairacondensed` | 93 KB |
| ms | `ms-scada` | Scada | sans | google/fonts `ofl/scada` | 89 KB |

## License and attribution compliance

- Every `licenses/<id>/OFL.txt` is the upstream license text for that font: the
  font's copyright line(s) at the top followed by the full SIL OFL 1.1 text.
  Canonical body reference: <https://openfontlicense.org/documents/OFL.txt>.
  The builder refuses to emit a license page unless the file starts with a
  copyright line and contains the required OFL 1.1 headings and
  permission/conditions/termination/disclaimer text (whitespace-normalized so a
  wrapped header sentence such as Yomogi's still matches the canonical text).
- Every `licenses/<id>/index.html` repeats the copyright notice, designer,
  version, PostScript name, license name, source URL, and a relative download
  link to the original font, alongside the full license text (escaped in HTML).
  `manifest.json` carries the same copyright/license/source fields so apps can
  surface attribution without fetching the license page.
- Because files are unmodified, no Reserved Font Name restrictions are triggered.
  The catalog and license pages state that the OFL allows use, modification and
  redistribution (including bundling), requires copyright/license retention,
  forbids using RFNs on modified versions, and forbids selling the fonts by
  themselves.
- Note on Inter: the upstream v4.1 zip `LICENSE.txt` uses "PERMISSION AND
  CONDITIONS" instead of the canonical "PERMISSION & CONDITIONS"; the hosted
  `OFL.txt` uses the canonical OFL 1.1 text from `google/fonts` `ofl/inter`
  (copyright 2020 The Inter Project Authors), while the manifest `copyright`
  field preserves the font name-table string (2016).

## noindex and indexing

- `public/fonts/index.html` and every `licenses/<id>/index.html` include
  `<meta name="robots" content="noindex, nofollow">`.
- `public/_headers` adds `X-Robots-Tag: noindex, nofollow` for `/fonts/*`
  (Cloudflare Pages header rule; `public/` is copied to `dist/`).
- `public/robots.txt` deliberately allows all crawlers — a `Disallow` would
  prevent crawlers from seeing the `noindex` directive. Do not add `/fonts/` to
  a robots disallow.
- `scripts/generate-sitemap.js` does not list `/fonts/` routes (an explicit
  comment marks the exclusion); the catalog/license pages are static files copied
  by Vite, not SPA routes, and are never prerendered into `dist/<lang>/...`.

## Rebuilding / adding fonts

The builder needs `fonttools` and `pillow` (use a throwaway venv; they are not
npm dependencies):

```bash
python3 -m venv /tmp/fontvenv
/tmp/fontvenv/bin/pip install fonttools pillow
/tmp/fontvenv/bin/python scripts/font-library/build_manifest.py \
  --generated-at 2026-12-17T00:00:00Z
/tmp/fontvenv/bin/python scripts/font-library/build_manifest.py --check
```

`--check` parses `manifest.json`, verifies schema version, entry ordering and
membership, every file/preview/license exists, exact `sizeBytes` and `sha256`,
`license == "OFL-1.1"` and format/extension agreement, preview dimensions
(480×160) and <200 KB size, noindex meta on license pages/catalog, and that the
catalog links every font's ID, file, preview, and license page. To add a font:
drop the unmodified `.ttf` or `.otf` at `public/fonts/v1/fonts/<id>.<ext>`, add
the upstream OFL text at `public/fonts/v1/licenses/<id>/OFL.txt`, add an entry to
`SPECS` in `build_manifest.py` (designer, sourceURL, category, language), then
rerun the builder. New languages are registered in `LANGUAGE_ORDER`,
`LANGUAGE_META`, `LANGUAGE_COUNTS`, `LANGUAGE_SAMPLES`, and `PREVIEW_LINES`. The
builder rejects non-OFL name tables (including nameID 13 not naming OFL 1.1),
missing OFL text, missing sample/preview glyphs, low common-Han coverage,
duplicate families/PostScript names, or counts outside 10–15 for `zh-Hans`/`en`
and 10–12 for each added language.

## Known notes / risks

- `zh-zhuque-fangsong` still identifies itself as `Zhuque Fangsong (technical
  preview)` in its name table (v0.212); manifest `family` matches the font.
- `zh-lxgw-wenkai` (25.9 MB) and `zh-xiaolai` (22.2 MB) are close to the 25 MiB
  Cloudflare Pages per-file limit — do not re-compress or alter them.
- `en-pt-serif` is Google Fonts' static `PT_Serif-Web-Regular.ttf`; its internal
  PostScript name is `PTSerif-Regular` and version is `1.000W`.
- `en-gentium-book-plus` and `zh-xiaolai` have no `-Regular` suffix in their
  PostScript names (`GentiumBookPlus`, `Xiaolai`); manifest uses the real values.
- `ja-rounded-mplus-1c` uses `google/fonts` `ofl/roundedmplus1c` (name-table
  family `Rounded Mplus 1c`, PostScript `RoundedMplus1c-Regular`) because the
  newer `ofl/mplusrounded1c` directory lacks `OFL.txt`; both are the same
  Rounded M+ 1c design with OFL 1.1 name tables. Designer credit is
  `Coji Morishita, M+ Fonts Project`.
- `ru-golos-text` is the official upstream static `fonts/ttf/GolosText-Regular.ttf`
  from `googlefonts/golos-text`; `google/fonts` `ofl/golostext` only ships a
  variable font (`GolosText[wght].ttf`), so the static upstream build was used.
- Strict nameID 13 verification excluded several otherwise-OFL candidates:
  `Nanum Gothic`, `Nanum Myeongjo`, and `Nanum Brush Script` carry
  `NHN Corporation` in nameID 13 (so the Korean roster uses `ko-nanum-pen-script`
  with family `Nanum Pen`, `ko-nanum-gothic-coding` with family
  `NanumGothicCoding`, plus Gowun/Diphylleia/Gothic A1/Gugi/Do Hyeon/Jua/
  Black Han Sans/Song Myung/Gaegu); `Arvo` has no nameID 13 and was replaced
  by Cutive in the German roster.
- `ja-yomogi`'s upstream `OFL.txt` wraps the header sentence
  `This Font Software is licensed under the SIL Open Font License,\nVersion 1.1.`
  across two lines; the file is kept unmodified and the builder's whitespace-
  normalized license check accepts it.
- The 2026-12-17 expansion adds ~89.7 MiB across 113 fonts (Japanese 43.1 MiB,
  Korean 34.0 MiB) for a ~216.5 MB hosted total. Every individual file remains
  below Cloudflare Pages' 25 MiB limit; all new files are static Regular TTFs
  (no OTF or variable fonts were needed).
