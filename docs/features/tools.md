# Browser tools (`/tools/`)

Five browser utilities that run entirely in the visitor's browser, plus one app-only
converter landing page (`cbz-cbr-pdf-to-epub`), at `/{lang}/tools/` and
`/{lang}/tools/<slug>/`.

## Why this section exists

The site's worst SEO problem was intent mismatch. Eight blog articles targeted
"cbz to pdf online"-style queries, and a searcher who wanted a converter got an essay →
a `/webapp/` landing page → a "Launch Web App" button → **a different domain**
(`bibliofuse-web.netlify.app`). Those pages ran at 0.25–0.7% CTR from positions 8–10,
roughly 5–10× below expectation for those positions.

Meanwhile the actually-useful thing existed on lokaltools.com, earning about one click per
hundred days because LokalTools has no authority for comic/ebook queries.

So the tools moved here (2026-09-09) and the page order was inverted.

## The page contract

`src/components/ToolPageLayout.jsx` enforces the ordering rather than leaving it to each
page, because the ordering is the point:

1. **H1 — the job**, e.g. "Reduce CBZ file size"
2. **The working tool**, above the fold, with only the intro, trust lines and badge row above it
3. Three trust lines — runs on your device · no upload · no account, then one small row of
   App Store and Google Play badges (`src/components/StoreBadges.jsx`, also on the hub)
4. Explanation and FAQ (the FAQ feeds `FAQPage` JSON-LD)
5. **The app pitch, last**, with the badges repeated, aimed at someone who already got what
   they came for

`cbz-cbr-pdf-to-epub` has no browser/WASM tool: its tool slot renders `ConvertEpubPanel`
in `ToolRoutePage.jsx`, which introduces the converter built into BiblioFuse for iPhone,
iPad and Android and carries explicit App Store and Google Play buttons. It sets
`localized: true` in the registry so `ToolPageLayout` emits the normal
`INDEXED_LANGUAGES` hreflang set instead of English-only. `cbz-reducer` and `epub-reducer`
also render a `page.notice` callout above the tool explaining that the browser version is
basic and that ongoing improvements ship in the App Store and Google Play apps.

Do not add a working tool to the homepage. It would compete with these pages for the same
queries and pull ~13 MB of WASM into every branded visit. A cards-only strip is fine.

## Registry

`src/data/tools.js` is the single source of truth for slugs and ordering; `src/App.jsx`
generates routes from `TOOL_SLUGS`, and `ToolsHub.jsx` renders cards from `TOOLS`.
The three build scripts still hold their own hardcoded route lists — see
`build-pipeline.md`.

| Slug | Engine |
|---|---|
| `cbz-reducer` | wasm-vips + @zip.js |
| `epub-reducer` | wasm-vips + @zip.js |
| `pdf-to-cbz` | pdf.js + wasm-vips + @zip.js |
| `pdf-to-jpg` | pdf.js + jszip |
| `qr-generator` | qrcode-generator |
| `cbz-cbr-pdf-to-epub` | app-only landing (`ConvertEpubPanel`, no WASM) |

The EPUB Reducer shows the current live iOS app release (`Tool v2.1.23`) below the title.
Keep `EPUB_TOOL_VERSION` in `src/tools/EPUBReducer.jsx` aligned with the latest iOS App
Store release. The browser tool is an app-install driver; future EPUB tool improvements
belong in the BiblioFuse app's Tools tab, and its page pitch directs users there. Merge
reads EPUB 2 NCX and EPUB 3 navigation links relative to their own
archive directories, including navigation files at the ZIP root. It checks targets
against the reading order and builds navigation from the spine if a book has no
usable TOC links. The merged NCX and EPUB 3 navigation document are always written
beside the package document as `toc.ncx` / `nav.xhtml`, replace each source book's own
copy, and never contain `../` links. The NCX carries `dtb:depth`, `dtb:totalPageNumber`
and `dtb:maxPageNumber` metadata, and play order runs on across the merged book.
`image/jpg` is normalized to `image/jpeg`, and a `<guide>` entry that points at a
picture rather than an XHTML document is dropped. FB2-style chapters whose body is
wrapped in one wide `<span>` of blocks are rewritten to a `<div>`. The merged package
takes the first book's fixed or reflowable layout; in EPUB 3 output, chapters of a book
with the other layout carry it as a spine override (`rendition:layout-…`), and a chapter
that already overrides its layout keeps that. EPUB 3 output keeps a single `cover-image`
(the first book's) and fills an empty `<title/>` from the chapter's contents entry.
Orientation and spread settings are not carried over. Merge applies the image settings
to every input. If the browser cannot start wasm-vips, it uses Canvas to resize and
encode JPEG, PNG, and WebP inputs and keeps any image that it cannot process.

The QR generator supports Kavita, Komga, and Calibre Content Server. The localized
page lists all three and explains that a generated code may contain server
credentials.

## Ported code

The four file tools came from `lokaltools/src/tools/*` and are deliberately kept close to
their source so they stay diffable. Consequences worth knowing:

- **They accept a `dict` prop** — lokaltools' server-built i18n dictionary. This site has
  no such prop, so it is defaulted (`{ dict = {} }`) and every lookup reads through
  optional chaining with an English fallback. **When porting further tools, check for
  `dict.` lookups without a `||` fallback** — a missing one renders an empty button
  rather than throwing, which is easy to miss. `PDFToJPG`'s convert button shipped
  label-less for exactly this reason during the port and was caught in browser testing.
- **They use shadcn/ui token class names** (`bg-primary`, `text-muted-foreground`,
  `border-border`). Those tokens are defined in `tailwind.config.js`, mapped onto this
  site's palette, purely so the ported components need no class rewriting.
- Tool *chrome* is English-only. Only the surrounding page shell is translated.

`src/lib/{download,vips,analytics}.js` are local equivalents of the lokaltools imports.
`analytics.js` is a deliberate no-op — this site collects nothing and says so on every
tool page.

## Cross-origin isolation

wasm-vips spawns pthreads and wants `SharedArrayBuffer`, which requires cross-origin
isolation. `public/_headers` sets COOP/COEP on `/*/tools/*` — scoped rather than sitewide
because COEP also constrains cross-origin subresources and the rest of the site loads
Google Fonts and fetches from `raw.githubusercontent.com`.

Verified: Inter and Sora still load correctly under `COEP: credentialless`.

Tool routes opened through client-side navigation reload once to receive document-level
COOP/COEP headers. The reload guard is scoped to the route and cleared after isolation is
active, so an earlier WASM tool visit cannot block recovery for another tool.
If isolation is unavailable, `vips.js`'s pthread creation returns error code 6 rather
than aborting, so image work can fall back to single-threaded processing.

Assets are vendored into `public/wasm/` (~14 MB) and `public/workers/`. **The pdf.js
worker must match the installed `pdfjs-dist` version** — copy it from
`node_modules/pdfjs-dist/build/` after any upgrade, never from another project.

## Redirects

In `public/_redirects`: `/webapp/` → `/tools/`, `/qr-generator/` →
`/tools/qr-generator/`. `WebApp.jsx` and the standalone `QrGenerator.jsx` page are
deleted; the QR form now lives at `src/tools/QrCodeGenerator.jsx` like any other tool.

The server QR form supports Kavita and Komga API sources (including their optional API
key) and Calibre Content Server. Calibre QR codes must carry both `username` and
`password`, and Generate stays disabled until both are filled: Calibre refuses sync from
anonymous requests, and its Digest login cannot succeed on a username alone. The password
sits in the QR payload as plain text, so the form warns the visitor to keep the code
private. App versions that do not read `password` still prefill the username and ask for
the password in the source editor. Switching server type changes the example port and only
shows the credential fields for that type.

The payload encodes spaces as `%20`, never `+`: iOS `URLComponents` keeps `+` literal, so a
`URLSearchParams` default would corrupt a password or display name containing a space. The
canvas grows past its 260px default for long payloads, because a clipped code will not scan.

`bibliofuse-web.netlify.app` should be retired once these are live.

## Indexing

English only at launch for the browser tools. The non-English locale files carry English
fallback text (from `sync-keys.cjs`), so `/tools/` and the browser tool routes are in
`NOINDEX_NON_EN_ROUTES` in both `generate-sitemap.js` and `generate-static-routes.js`.
The exception is `cbz-cbr-pdf-to-epub`: its copy is genuinely translated in all 11
locales (the only tool with `localized: true`) and it is indexed in `en`, `es`, `fr` and
`ja` like a normal marketing page. Its route is in all three build-script route lists and
deliberately absent from both noindex sets.

**To turn on `es`/`fr`/`ja`:** translate `redesign.toolsPages.*` and `redesign.toolsHub.*`,
confirm with `scripts/scan-untranslated.cjs`, then remove the `/tools/*` entries from both
noindex sets. Wait until the English pages show as indexed in GSC first.

## Still to do — handed off

The four tools remain live on lokaltools.com, so the same tools are published on two
domains. bibliofuse.com is now serving `/tools/`, so the removal is unblocked.

**Not done from this side deliberately.** The `lokaltools` repo has ~160 files modified by
a concurrent monetization/ads workstream, including the three components this change would
delete (`CBZReducer.tsx`, `EPUBReducer.tsx`, `PDFToCBZ.tsx`) plus `src/data/tools.ts` and
`src/app/sitemap.ts`. Editing it in parallel would conflict and could destroy uncommitted
work.

The full spec is in `docs/handoff-lokaltools-tool-migration.md` — registry entries,
component paths, the four learn articles (all blog content, only two of which are in the
tool→learn slug map), the eight redirects with verified targets, and what must NOT be
deleted (`public/wasm/` is shared with other image tools).


## Windows tools and the Netlify retirement (2026-09-10)

`/tools/` gained an "Offline tools for Windows" group carrying BiblioFuse CBZ Resizer
(`9p7b02538tfq`) and BiblioFuse EPUB Resizer (`9pdllhdz6kkl`), moved off the homepage when
`StandaloneToolsSection` was retired. Copy lives at `redesign.toolsHub.offline`.
`MicrosoftStoreBadge` was lifted out of `Home.jsx` into `src/components/` so both pages
share one copy.

**BiblioFuse Web is retired.** Its card pointed at `bibliofuse-web.netlify.app` - the last
thing on the site sending people off-domain for a job the site now does itself, and the
same indirection that made the old conversion articles convert at 0.25-0.7%. Check the
iOS/Android apps for a hardcoded link before taking the Netlify site down.

## Header clearance

Tool pages must clear the `fixed h-16` nav. `ToolPageLayout.jsx` and `ToolsHub.jsx` use
`pt-28`, matching every other page. They originally shipped with `pt-10`/`pt-12`, which put
the breadcrumb behind the header.

## Merge was a hidden feature (fixed 2026-09-10)

`CBZReducer` and `EPUBReducer` both ship a working **merge** mode — CBZ has a
batch/merge processing toggle with an output filename, EPUB has a merge switch that
activates with more than one file — and the components' own internal descriptions say
"Compress or Merge". None of the public copy mentioned it: not the `h1`, `cardDesc`,
`seoTitle`, `seoDesc`, `intro`, or any FAQ entry. Zero occurrences of "merge" or
"combine" across the whole `redesign.toolsPages` block.

That is the mirror image of the false-claim problem found elsewhere the same week: a
shipped capability the site hid, rather than an unshipped one it advertised. It had
measurable cost — Search Console shows real merge demand converting at 0%:
`cbz merger` at **position 1**, `combine cbz files` at 9, `how to merge cbz files` at 6,
plus `merge cbz`, `merge cbz files`, `combine cbz files into one`, `cbz combiner` and
`merge epubs` (~15 impressions total, no clicks). Ranking first for a word the page never
says is why nobody clicked.

Both `h1`s now name it ("Reduce or merge CBZ files", "Compress or merge EPUB files"),
the intros explain how to reach the mode, and each page gained a leading FAQ entry.
Two retired blog articles already 301 here for merge queries
(`merge-cbz-files-online`, `merge-epub-files-online`), so those redirects now land on a
page that actually describes what they promised.

**When adding a tool, check the component's real capabilities against the page copy.**
`src/tools/*.jsx` carries an internal `description` per tool; if it names something the
translation copy does not, the page is under-selling a shipped feature.

## Tool components were never actually localized (fixed 2026-09-10)

`CBZReducer`, `EPUBReducer`, `PDFToCBZ` and `PDFToJPG` (not `QrCodeGenerator`, which
already used real i18n) were ported from lokaltools with a `dict` prop pattern —
`const t = dict.tools?.cbz_reducer || {English defaults}` — that nothing in this app
ever populated. `ToolRoutePage` lazy-loads each component with zero props. Every string
in all four tools was therefore always English, in every locale, regardless of any
translation work — this was invisible in English-only testing and only surfaced when the
site owner checked a non-English `/tools/` page directly.

Refactored all four to `useTranslation()`, reading `redesign.toolsPages.<slug>.tool` with
the exact former hardcoded object kept as the inline fallback (so a locale with no
translation yet — currently all 10 non-English ones — gets the identical English text via
i18next's `fallbackLng: 'en'`, not a missing-key error). Interpolated counts
(`{{count}} items selected`, `Convert {{count}} Files`, `{{count}} Pages Generated`,
`Page {{number}}`) use `t()` directly with `defaultValue` rather than `returnObjects`,
since object-returning keys don't support per-call interpolation.

**One pre-existing bug found and preserved rather than silently changed:** `PDFToCBZ`'s
render body had `{t.upload_label || "Upload PDF Files"}` even though `t.upload_label` was
already resolved to `"Upload PDF File"` (singular) at declaration — the `||` fallback was
dead code, unreachable since the left side was always truthy. The actually-rendered text
today is the singular form; that's what shipped as the English source, not the
unreachable plural. Grep for other doubled fallbacks before assuming a component's stated
default matches what it renders.

**Two functional gaps found while reading the render bodies, not fixed (out of scope for
a localization pass):** `CBZReducer` has `settings.grayscale` state and the processing
function respects it, but no checkbox/toggle exists anywhere in the render to turn it on
— `t.grayscale` is declared but never referenced. `PDFToCBZ` and `EPUBReducer` both have
a working grayscale toggle; `CBZReducer` alone is missing it.

Verified in the browser after refactoring: uploaded a file to `CBZReducer`, clicked
through Batch/Merge, checked every button title and label (`Move Up`, `Move Down`,
`Remove`, `Reset to first filename`, `Output Filename`, the `merged_comic` placeholder)
— all identical to pre-refactor. Confirmed interpolation resolves correctly via the
running i18next instance (`Convert 5 Files`, `7 Pages Generated`, `Page 4`, etc.).

Translating `redesign.toolsPages.*.tool` into the other 10 locales is tracked separately
— this pass only fixed the architecture so translation is possible at all.

## Wasm tools hung at 0% on first visit — cross-origin isolation lost on client-side nav (fixed 2026-09-13)

Real bug report from the site owner, reproduced and confirmed live on bibliofuse.com
before fixing: a wasm tool page (`cbz-reducer`, `epub-reducer`, `pdf-to-cbz`) reached by
clicking through from elsewhere on the site processed nothing — the progress bar sat at
0% indefinitely. A hard refresh on the identical URL fixed it. Not caused by the same-day
i18n refactor (`180916a4`) — that diff touched only text/comment lines; verified with a
line-by-line filter of the commit diff before looking anywhere else.

**Root cause:** `public/_headers` grants COOP/COEP (needed for `SharedArrayBuffer`, which
wasm-vips' pthread pool requires) on `/:lang/tools/*`, but that header is only ever sent
on a real HTTP document response. Every internal link into `/tools/*` — the homepage
`ToolsStrip` cards, the `/tools/` hub cards, the nav dropdown, `ReaderFamilyGuide`'s QR
link, `/comicreader/`'s "no install" link — is a react-router `<Link>`, i.e. a client-side
`pushState`, not a real navigation. A visitor arriving from any page outside `/tools/*`
(none of which carry the header) keeps that earlier page's un-isolated
`window.crossOriginIsolated = false` for the rest of the SPA session; the header is never
re-fetched. `SharedArrayBuffer` stays `undefined`, wasm-vips' thread pool never comes up,
and `getVips()` resolves without ever throwing — so processing just sits at 0% forever
with no visible error. A hard refresh works because that *is* a genuine document request.

Reproduced directly on production, not inferred: loaded the homepage, clicked a
`ToolsStrip` card via the same `<a>` element a real click would use, confirmed
`window.crossOriginIsolated === false` and `typeof SharedArrayBuffer === 'undefined'` on
the resulting `/en/tools/cbz-reducer/` page, dropped a real file in and watched the
process button sit at `0%` for 12 seconds. `location.reload()` on the same URL flipped
both flags to true immediately.

**Fix:** `ToolPageLayout.jsx` (wraps every `/tools/<slug>/` page) checks
`TOOLS.find(t => t.slug === slug)?.wasm` from `src/data/tools.js` — already correctly
marking exactly the three tools that load wasm-vips — and if that tool needs isolation and
`window.crossOriginIsolated` is false, reloads once. Guarded by a `sessionStorage` flag so
a browser that genuinely never grants isolation (very old browser, an extension, a proxy
stripping headers) degrades to wasm-vips' own documented single-threaded fallback instead
of reload-looping. `pdf-to-jpg` and `qr-generator` (`wasm: false`) are untouched — they
don't call `getVips()` and never needed the header. Not touching `ToolsHub.jsx`: the
per-session guard means at most one reload total regardless of which page first triggers
it, so a second isolation check there would just be redundant, not add coverage.

Verified locally that the check does not cause a spurious reload when isolation is already
active (the dev server always isolates the whole origin per `vite.config.js`, so this
class of bug cannot reproduce there at all — confirm any future fix against the *deployed*
site in a fronted tab, the way this one was).

## Tool pages, tools hub, and QR generator translated into all 10 non-English locales (2026-09-13)

Closes the gap the previous entry left open: `redesign.toolsPages.*` (the 4 wasm tool
components' UI strings, plus each tool's SEO copy/sections/FAQ), `redesign.toolsHub.*`
(the `/tools/` hub page, including the "Offline tools for Windows" Microsoft Store card
section), and `redesign.qrGeneratorPage.*` are now translated into es, fr, nl, pt, ru, zh,
ja, ko, id, ms — matching the English source's key structure and `{{placeholder}}` tokens
exactly (verified programmatically, not just spot-checked).

One real gap found and fixed during validation, distinct from the architecture bug above:
the `zh` batch left `toolsHub.offline.eyebrow` and `.desc` — the "Offline tools for
Windows" section's heading and description — in English while correctly translating the
two Store app names' descriptions in the same object. This was the exact live-production
gap that prompted this pass (`toolsHub.offline` showing English on `bibliofuse.com/zh/`);
confirmed no other locale had the same gap before merging.

Format acronyms (CBR, DRM, OCR, PNG, JPEG, WebAssembly), brand/product names
(SmartDecrypt, BiblioFuse Reader, Tailscale), literal example values in placeholder text
(`http://192.168.0.123:5000`, `sk_live_abc123`), the `qrcode-generator` npm package credit,
and the `merged_comic`/`merged_book` output-filename placeholders correctly remain in
Latin script across every locale — flagged once by an automated stray-Latin-script scan
and dismissed after inspection, not assumed safe.
