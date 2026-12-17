# Downloadable font library

Static, noindexed library of open-source reading fonts hosted at
`https://bibliofuse.com/fonts/` for BiblioFuse apps (and anyone else). The
machine-readable manifest under `public/fonts/v1/` is the canonical source of
truth consumed by the iOS and Android apps.

Current set (2026-12-17): **25 fonts** — 12 Chinese (`zh-Hans`, 简体中文) and 13
English (`en`), all static `Regular` TTF faces under SIL Open Font License
1.1. Total hosted size is ~127 MB (Chinese files dominate).

## Layout

| Path | What it is |
|---|---|
| `public/fonts/index.html` | Static catalog page, grouped Chinese/English, noindex. Self-contained CSS, links to previews, downloads, license pages, sources, and `v1/manifest.json`. |
| `public/fonts/v1/manifest.json` | Manifest contract (`schemaVersion: 1`). |
| `public/fonts/v1/fonts/<id>.ttf` | Original, unmodified font bytes from upstream (byte-for-byte; SHA-256 recorded in manifest). |
| `public/fonts/v1/previews/<id>.png` | 480×160 PNG rendered with Pillow using the actual font file (Chinese sample `夜幕尚未退去，港口早已空无一人。`; English sample `The harbor emptied an hour before dawn.`), <200 KB each. |
| `public/fonts/v1/licenses/<id>/OFL.txt` | Upstream SIL OFL 1.1 text with the font's copyright line(s) at the top. |
| `public/fonts/v1/licenses/<id>/index.html` | Noindex license/attribution page: family, designer, copyright, license, version, PostScript name, source link, font download link, full OFL text. `licenseURL` points to this directory URL. |
| `scripts/font-library/build_manifest.py` | Reproducible builder/validator for manifest, previews, license pages, and catalog. |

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

- **Ordering**: Chinese (`zh-Hans`) entries first, then English (`en`); family
  alphabetical (case-insensitive) within each language.
- **Enums**: `language` is `"zh-Hans"` or `"en"`; `script` is `"chinese"` or
  `"latin"`; `category` is one of `serif`/`sans`/`display`/`handwriting`/`mono`;
  `style` is `"Regular"`; `format` is `"ttf"`; `license` is `"OFL-1.1"`.
- **Font-derived fields**: `family`, `postScriptName`, `copyright`, and `version`
  are extracted from the font's `name` table by the builder (nameID 1/16, 6, 0,
  and 5 respectively; `version` is the leading version token after `Version `).
  `sha256` is lowercase hex over the exact hosted bytes; `sizeBytes` is the exact
  byte count. `designer` and `sourceURL` come from the builder's `SPECS` table
  and match upstream metadata.
- `generatedAt` is the generation timestamp; the initial build used
  `2026-12-17T00:00:00Z`. Rerun with `--generated-at` to pin a deterministic value.

## Selection rules

- **License**: only SIL Open Font License 1.1. Each candidate was verified inside
  the font's own `name` table (copyright + license description naming SIL OFL
  1.1, plus the OFL URL when present) **and** against upstream `OFL.txt` /
  `LICENSE.txt`, which must contain the full canonical OFL 1.1 text (including
  the `PREAMBLE` through `DISCLAIMER` sections). Apache/GPL/custom/unknown
  licenses were excluded (for example LXGW Neo XiHei / Neo ZhiSong carry the IPA
  Font License, so they are not hosted).
- **Unmodified originals**: the hosted `.ttf` files are original upstream bytes —
  no subsetting, renaming, or conversion. This avoids OFL Reserved Font Name
  problems (several fonts carry RFNs such as LXGW / Plex / Lato / Gentium).
- **Uniqueness**: no family overlaps iOS built-ins (New York, Georgia, Charter,
  Iowan Old Style, Palatino, Avenir Next, Gill Sans, Songti SC, Kaiti SC,
  Hiragino Mincho/Sans, AppleMyungjo, Apple SD Gothic Neo), Android/Noto system
  families (Roboto, Noto Sans/Serif, Noto Sans/Serif CJK, Source Han Sans/Serif =
  Noto CJK), or app-bundled reader fonts (Literata, Lora, Atkinson Hyperlegible).
  No duplicate families within the manifest.
- **Faces**: one static Regular TTF per family. Variable-only families were
  skipped unless an official upstream static Regular build exists (EB Garamond
  and Libre Baskerville come from their upstream static `fonts/ttf`, Inter from
  the official v4.1 release zip).
- **Coverage**: every Chinese font covers all 3,755 GB2312 Level-1 common Han
  characters plus the preview sample; every English font covers basic Latin and
  the preview sample. The builder enforces both.
- **Size**: Chinese fonts are 3.6–25.9 MB each; total hosted set is ~127 MB.
  All files are below Cloudflare Pages' 25 MiB per-file asset limit. LXGW WenKai
  (25.9 MB) and Xiaolai (22.2 MB) are the largest; they are kept because they are
  flagship reading/handwriting faces with full common-Han coverage.
- **Sources**: files were downloaded from official upstream repos/releases or
  Google Fonts' official `google/fonts` repo. The
  `LazyXenon/private-font-library` index was used for candidate research, but
  hosted files are original upstream downloads, not copies from that mirror
  (many mirror files are renamed/re-hosted).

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

## License and attribution compliance

- Every `licenses/<id>/OFL.txt` is the upstream license text for that font: the
  font's copyright line(s) at the top followed by the full SIL OFL 1.1 text.
  Canonical body reference: <https://openfontlicense.org/documents/OFL.txt>.
  The builder refuses to emit a license page unless the file contains the
  required OFL 1.1 headings and permission/conditions/termination/disclaimer
  text.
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

`--check` validates the hosted files against the manifest and confirms preview,
license, and catalog files exist (and previews are 480×160). To add a font: drop
the unmodified `.ttf` at `public/fonts/v1/fonts/<id>.ttf`, add the upstream
OFL text at `public/fonts/v1/licenses/<id>/OFL.txt`, add an entry to `SPECS` in
`build_manifest.py` (designer, sourceURL, category, language), then rerun the
builder. The builder will reject non-OFL name tables, missing OFL text, missing
sample glyphs, low common-Han coverage, duplicate families/PostScript names, or
counts outside 10–15 per language.

## Known notes / risks

- `zh-zhuque-fangsong` still identifies itself as `Zhuque Fangsong (technical
  preview)` in its name table (v0.212); manifest `family` matches the font.
- `zh-lxgw-wenkai` (25.9 MB) and `zh-xiaolai` (22.2 MB) are close to the 25 MiB
  Cloudflare Pages per-file limit — do not re-compress or alter them.
- `en-pt-serif` is Google Fonts' static `PT_Serif-Web-Regular.ttf`; its internal
  PostScript name is `PTSerif-Regular` and version is `1.000W`.
- `en-gentium-book-plus` and `zh-xiaolai` have no `-Regular` suffix in their
  PostScript names (`GentiumBookPlus`, `Xiaolai`); manifest uses the real values.
