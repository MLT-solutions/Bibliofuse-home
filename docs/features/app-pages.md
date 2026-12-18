# Sister-app landing pages

`src/pages/ComicReader.jsx` and `WebApp.jsx` — the flagship reader landing page at
`/comicreader` plus the generic `/webapp` page.

`GrepTagReader.jsx` and `ArchiveScanner.jsx` were **deleted 2026-09-09**. GrepTag and
Comic Duplicate Scanner now live on mlogictech.com (`/greptag`,
`/comic-duplicate-scanner`) and their old bibliofuse.com routes 301 there — see
`docs/cloudflare-redirects-greptag-archive.md`. GrepTag's App Store listing already
pointed away from this domain (`marketingUrl: null`, `supportUrl:
www.mlogictech.com/support`); the website was the last artifact still presenting the two
apps as one product line, which is what guideline 4.3(a) flagged.

`SmartDecrypt.jsx` and `ContentCue.jsx` (`/smartdecrypt`, `/contentcue`) are **not**
landing pages anymore — retired 2026-07-20 in favor of their listing on
mlogictech.com/products (off-theme for a reader-focused hub, ~0 organic search on
either page). Both still render a short noindexed "this app has moved" stub with a
link to the mlogictech.com listing, the App Store, and back to BiblioFuse — that stub
page itself is unchanged. `/smartdecrypt/changelog`, `/smartdecrypt/privacy`,
`/contentcue/changelog`, `/contentcue/privacy` are untouched — still the real App
Store-facing compliance pages, still indexed for `en`.

**Temporary, 2026-07-26**: every internal link that used to point at these pages
(Navigation tools dropdown, Footer product list, Home.jsx product-family cards) was
first changed to point at mlogictech.com instead of routing through the stub, but
mlogictech.com/products isn't actually live with these listings yet. Per the product
owner, all of these now point straight at the App Store instead (`smartDecryptAppStoreUrl`
/ `contentCueAppStoreUrl` constants, duplicated locally in `Navigation.jsx`,
`Footer.jsx`, and `Home.jsx` since these components don't share a common constants
module — kept in sync by hand). The same fix was applied to the 7 blog posts that
link to SmartDecrypt and the 1 that links to ContentCue (see `blog.md` if it exists,
or grep `public/blog/*/*.md` for `apps.apple.com/ca/app/smartdecrypt` /
`apps.apple.com/us/app/contentcue`). **Swap these back to mlogictech.com once that
listing goes live** — don't leave the App Store direct-link as permanent without
revisiting; it exists only because mlogictech.com wasn't ready.

## Shared conventions
- The retired sister-app pages hide the global `Footer` (the `isSmartDecrypt` /
  `isContentCue` flags in `App.jsx`'s `AppLayout`) since they carry their own
  app-specific footer/CTA content. `/comicreader/` was in that list until 2026-09-10 and
  now renders the shared footer like every other page — see "Flagship BiblioFuse Reader"
  below. `isWebApp` is long gone with the WebApp route.
- Each app has a matching pair of sub-pages:
  `/<app>/changelog` → `AppChangelog` (see `changelog.md`)
  `/<app>/privacy` → `AppPrivacy` (see `privacy-pages.md`)
  except the flagship BiblioFuse Reader, which uses the shared `/changelog` and
  `/privacy` pages.
- App logos/screenshots live under `public/image/<app-name>*` and
  `src/assets/` (for BiblioFuse's own feature icons).
- App Store Connect screenshots may be reused when they accurately show the
  feature, but add site-sized derivatives under `public/image/<app>/` instead of
  linking to the raw ASC source files. Keep them framed/cropped so the page's own
  heading remains the primary heading.
- Every native-app hero shows a `DevicePills` row
  (`src/components/DevicePills.jsx`): small inline-SVG icons + labels for the
  platforms the app actually ships on (iphone/iphoneduo/ipad/mac/visionpro/appletv/carplay/
  windows/android/web/docker/synology keys — docker/synology are host-only NAS
  surfaces, not reading devices, added when the comicreader hero grew a
  self-hosting section). `tone="dark"|"light"` matches the hero background,
  `align="start"` for left-aligned heroes. Device names are proper nouns and are
  deliberately not translated. `/webapp` skips the row (it is itself the
  browser tool).
- The header (`src/components/Navigation.jsx`) shows Home, Reader, Sync, and Feature
  tabs, plus an Others dropdown for Guide, Blog, About and the server
  reader and NAS setup pages, and the existing Tools
  dropdown, from `md` (768 px) up. Below that a hamburger button opens `#mobile-menu`, a
  full-width panel with the same tabs and expandable Others and Tools sections, plus a
  "Get the app" button (otherwise hidden below `sm`). The panel closes on navigation, an
  outside tap or Escape; its button labels and navigation labels are translated in all
  11 locales.

## Reader sync compatibility page

`src/pages/ReaderSyncCompatibility.jsx` serves the localized route
`/:lang/comicreader/sync/`, linked by the CTA in the “One shelf for every format”
feature row on `/comicreader/`. Each locale lists sync sources by reading device and
opens the compatibility section with an overview of source reading, managed downloads,
sidecar sync, and direct server API sync. The Mac and Windows row lists SMB shares
as library sources and describes iCloud Drive reading sync separately. The English
guide links to the full-size overview artwork. The other locales render the overview
as translated HTML.

Each source card now leads with **E-Book** and **Audiobook** tabs (added 2026-12-17). Inside
a supported tab are two format tables: **Sync actions by format** and **Long-press
management by format** (actions from the iPhone, iPad and Android context menus). A tab
the source does not support renders an empty table with a not-supported note. Audiobook
data covers supported audio formats, listening progress, listening stats, playlists and
collections; the compatibility matrix lives in `DATA` inside
`ReaderSyncCompatibility.jsx`. The old per-source PNG table cards and their `<details>`
tables were removed from the page; the English overview graphic and the localized HTML
overview remain. Source cards link to their reader/direct-cloud pages, with the combined
iCloud / SMB / OneDrive card linking to all three. Audiobookshelf is now a source card
too (audio-only; its E-Book tab is the empty not-supported state).

The route uses the `redesign.comicReaderPage.syncCompatibility` locale copy, FAQPage,
ItemList, and BreadcrumbList schema, and the shared SEO component's canonical, Open Graph,
and locale-indexing rules. Keep the route in the sitemap, static-route generator, and
prerender allowlist. The graphics are 1600 × 1000 localized PNGs generated from the
companion BiblioFuse iOS repository's source cards.

The home page introduces direct SMB and OneDrive under Streaming & sync and links to
the localized guide. The Reader landing page places those sources beside Komga,
Kavita, and Calibre Content Server in the library row. The setup picker and
usage guide list Calibre alongside the other third-party servers. The library row
and setup picker explain that Calibre sync requires a server account.
In every locale, the reading controls row introduces
Panel Navigation for iPhone and iPad, including compatible streamed PDFs, and Page
Tone and Image Cleanup for iPhone, iPad, and Vision Pro.

## NAS setup pages
`/:lang/nas/synology/` and `/:lang/nas/docker/` (`src/pages/NasSetupPage.jsx`, copy under
`redesign.synologyPage` / `redesign.dockerPage`) are the short consumer guides; the GitHub
guides stay the technical reference. Menu paths, button names and the Read only / Read/Write
wording must match the NAS web UI (`bibliofuse-nas` `internal/webui`). The Synology package
sets no PIN for app connections, which is why that page warns about Read/Write. The Docker
page's `compose.yaml` is a verbatim copy in `src/data/docker-files.js` (re-copy from
`bibliofuse-nas-distribution/docker/` when it changes); its `.env` uses the `latest` tag and
`BF_SERVER_PIN`. Apps reach a Docker server on the home network only.

Both pages are translated in all 11 locales and follow the normal indexing rule (`en`, `es`,
`fr`, `ja` indexed). The "full technical guide" link points at the matching
`docs/<guide>[.<lang>].md` in the distribution repo (`zh` → `zh-CN`). Menu names in a
translation come from the NAS web UI's `i18n.js` and DSM's own language (English DSM terms
for `id`/`ms`, which DSM does not offer).
The "Read in the BiblioFuse app" feature group now lists the iOS/Android long-press
management capabilities for host books (Edit Tags & Rating, Rename on the host, Analyze
file size, Download/Remove Download, Save to Library/Save to Device, Delete, folder
Download & Sync) and notes that the web reader has no right-click menu.
Screenshots in `public/image/nas/` are the NAS distribution repo's sample-library shots.
Social cards are `public/image/nas/og-<id>[.<lang>].jpg` (1200×630, one per page and language). SEO titles
stay ≤ 47 columns and descriptions ≤ 155 (CJK counts double) so Google shows them whole; the
` | BiblioFuse` suffix is added by `SEO.jsx`.

## Server reader pages
`src/pages/ServerReaderPage.jsx` renders `/:lang/{komga,kavita,calibre,opds,audiobookshelf}-reader/`
from `redesign.<id>Page`, and the direct-cloud pages `/direct-cloud/{icloud,onedrive,smb}/`
from the same component with `variant="cloud"` and the cloud entry's `pages` list.
`src/data/server-pages.js` lists `SERVER_PAGES`, `CLOUD_PAGES` and `NAS_PAGES`; they drive
the routes, the **Others** header menu (groups: Connect your server / Direct Cloud / Host
your library), the "different server?" cross-links and the per-source links on
`/comicreader/sync/`. Another source needs a strings block, `public/image/<id>/`
(`add-server-ios.jpg`, 600×1109, and `og.jpg`, plus `.<lang>` copies of both), an entry in
that file and the three build-script route lists. Menu paths, field names and limits must
match the iOS and Android apps; sync claims must match the matrix in
`ReaderSyncCompatibility.jsx`. Pricing wording: lifetime Pro exists on Apple devices only.

The direct-cloud pages render a generated side card (`p.aside`: source name, ebook/audio
format lists, cross-device sync note) instead of a screenshot. Their "What you can do"
section also includes a shared `StatsSubsection` (copy in `redesign.directCloudStats`,
added 2026-12-18) with the reading/listening stats screenshot
(`/image/comicreader/feature-summary/reading-stats.jpg`), explaining time read, pages
read, listening time, streaks, interests and per-source sync for iCloud, OneDrive and
SMB. They document iCloud Drive
(Apple devices only), OneDrive and direct SMB, and state that progress and stats sync
across iOS and Android through shared sidecars for SMB/OneDrive while iCloud stays on
Apple devices. The Audiobookshelf page uses the localized ASC 05-audio screenshot
(`add-server-ios*.jpg`, 600×1304) and `shotWidth`/`shotHeight` on `audiobookshelfPage`.
`ServerReaderPage` also emits `HowTo` JSON-LD built from `p.setup` alongside the FAQ
schema. Each source's "What you can do" `features` list must include the long-press /
context-menu management actions enabled for that source in the iOS and Android code
(2026-12-17): Komga (Mark read/unread/reset/read again, Add to Collection for series,
Add to Reading List for books, create/rename/delete collections & reading lists, remove
inside a list), Kavita (the same plus Want to Read on series and series-level reading
list adds), Audiobookshelf (Add to playlist/collection picker with checkmarks, Details,
Download/Remove Download; create/delete lists and multi-select removal on Android),
iCloud and OneDrive (open, share, rename, edit metadata/rating/tags, analyze file size,
copy to Remote on iCloud, download/remove download, folder Download & Sync, audio
long-press actions; Android OneDrive audio adds playlist/collection creation and
removal), and Calibre/OPDS (managed offline download actions and folder sync only,
read-only server lists), plus direct SMB (same long-press actions as OneDrive, with
rename applied to the file on a writable share; Android audio adds playlist/collection
creation and removal stored in the share sidecar). The Docker page is excluded because
its right-click context menu is not enabled. NAS setup guides (`NasSetupPage.jsx`) now render a "What you can do"
`featuresTitle`/`features` grid between the screenshots and FAQ, mirroring Kavita.

Translated in all 11 locales, like the NAS setup pages. A translated setup step must use the
app's own labels (iOS `Localizable.xcstrings`, Android `values-<lang>`), which differ between
the two platforms in places. The screenshots are iPhone Simulator shots of the empty Add
Server form in each language. **Calibre uses the English shot everywhere** (`shotSuffix` in
the page) until the app translates its four `opds.*calibre*` strings; recapture then.

## Android request page
The homepage Android demand CTA routes to `/:lang/androidrequest/` instead of opening
`mailto:`. `src/pages/AndroidRequest.jsx` renders a localized noindex form that posts
to the Google Apps Script endpoint configured by `VITE_ANDROID_REQUEST_SCRIPT_URL`.
Because Google Apps Script web apps return an opaque cross-origin response to this
static site, the submit UI treats the request as accepted after a short grace period
instead of waiting indefinitely for a readable response.
Submissions include the visible answers plus hidden context fields:
`siteLanguage`, `browserLanguage`, `pagePath`, `referrer`, and `submittedAt`.

The app-interest list is intentionally fixed to:
`SmartDecrypt PDF ZIP`, `ContentCue`, and `Others, please specify`. Comic Duplicate
Scanner is excluded because it needs a bigger screen; GrepTag was removed 2026-09-09
along with the rest of its presence on this domain.

`/androidrequest` is generated as a static fallback for all 11 locales and marked
`noindex, follow`, but it is not added to the sitemap.

## Flagship BiblioFuse Reader
`src/pages/ComicReader.jsx` is the Layer-1 page for the flagship comic/ebook reader at
`/comicreader`. It reuses the translated `redesign.readerSection.*` and
`redesign.toolsHighlight.*` copy shared with the homepage.

**Homepage structure, updated 2026-09-09**: bibliofuse.com is now a single-product site.
The funnel is `Hero` (BiblioFuse Reader) → `ProductFamily` → `AndroidInterestSection` →
`StandaloneToolsSection` → `FaqSection` → `PrivacyStrip` → `BlogPreview` → `FinalCTA`.

Removed in that change: `GrepTagHero` (a full second flagship hero), `ReaderComparisonTable`
(`src/components/ReaderComparisonTable.jsx`, the "Why two apps?" table — deleted), and
`ArchiveScannerSection`. `ProductFamily` is down to four cards — BiblioFuse Reader,
BiblioFuse Web Tool, SmartDecrypt and ContentCue — the last two linking straight to the
App Store rather than to pages on this domain.

The `redesign.grepTagPage`, `redesign.archivePage`, `redesign.archiveSection` and
`redesign.twoAppsSection` blocks were deleted from all 11 locale files. The four
BiblioFuse-only strings that lived under `twoAppsSection` were rehomed rather than lost:
`comicCta` → `redesign.readerSection.cta`, `comicBullet1..3` →
`redesign.readerSection.bullet1..3` (used by `ComicReader.jsx`'s schema featureList).
`Home.jsx` had also been borrowing `redesign.grepTagPage.languages`; it now has its own
`redesign.home.hero.languages`.

**Homepage FAQ item 0** used to answer "Which BiblioFuse app should I start with?" by
comparing BiblioFuse Reader with GrepTag — and that answer feeds the homepage **FAQPage
JSON-LD** via `faqItems` in `Home.jsx`, so the comparison was reaching Google as
structured data. Both question and answer were rewritten as single-product copy in all
11 locales.

`ReaderTeaser`, `ReaderSection` and `ComparisonTable` in `Home.jsx` are defined but never
rendered — pre-existing dead code, left in place.

`Hero`'s `DevicePills` list had drifted from `/comicreader/`'s own hero — missing
`docker`/`synology` (added there when the comicreader hero grew a self-hosting
section) — fixed 2026-07-26 to match. `Hero` also had no link to `/comicreader/`
itself despite being the flagship product's homepage entry point; added a "Learn
more →" link (reuses the existing `redesign.productFamily.learnMore` key) right
under the device chips.

Homepage FAQ copy should stay at the brand/app-chooser level; setup-heavy BiblioFuse
Reader questions belong on `/guide/`.

**`redesign.comicReaderPage.faq` no longer exists (2026-09-10).** The 12 setup FAQs moved
to `/guide/`, and the one leftover — "Does one purchase cover all platforms?" — moved to
the homepage FAQ, where the other buying questions are. The key, `faqTitle`, the FAQ
`<section>`, and the `FaqAnswer` / `RichText` / `stripHtml` / `faqToPlainText` helpers that
supported its nested-bullet answers were all deleted. Two things to know before adding a
FAQ back to this page:

- The array was **empty in all 10 non-English locales** while `en` had one item, so every
  non-English `/comicreader/` was rendering a bare "Frequently Asked Questions" heading
  with nothing under it.
- The page's **FAQPage JSON-LD now comes from `UsageGuide`** — `faqItemsForSchema` maps
  over `USAGE_GUIDE_ITEMS` and reads `redesign.comicReaderPage.usageGuide.items.<key>`.
  Those five answers are the page's only remaining Q&A, they are translated in all 11
  locales, and they are plain text (no HTML to strip). Verified live: `dist/en/comicreader/`
  emits one FAQPage with 5 questions.

**The site footer now renders on `/comicreader/` (2026-09-10).** `AppLayout` in `App.jsx`
used to exclude it (`!isComicReader`), and the page compensated with a hand-rolled
Changelog/Privacy link row plus a "Back to home" button. The exclusion is gone and so are
those two stand-ins — the footer already carries both links. Only the two retired
sister-app stubs (`/smartdecrypt`, `/contentcue`) still opt out.

### Storage quick-links banner and hero formats (2026-12-18)
`src/components/StorageQuickLinks.jsx` renders a slim banner directly below the first
hero on both `/` (`Home.jsx`) and `/comicreader/` (`ComicReader.jsx`). Copy lives in
`redesign.storageQuickLinks` and links grouped because their content support differs:
E-books & audiobooks (OneDrive, SMB, iCloud direct-cloud pages), E-book servers
(Standard OPDS, Kavita, Komga, Calibre, BiblioFuse Host (NAS) linking to `/${lang}/nas/synology/`), and Audiobook server (Audiobookshelf). Home's hero format
strip now has a second **Listens** row after Reads with M4B, MP3, M4A, AAC, FLAC, WAV,
AIFF, CAF, Opus, OGG, MKA and AMR (`redesign.home.hero.listens`).

### Reader feature media (`/comicreader/`)
The comic-reader hero and feature rows use mixed-aspect marketing media
under `public/image/comicreader/feature-summary/`: a transparent 4:3 all-device
hero, a portrait library/shelf image (replaced 2026-12-18 with the localized new-Home
render from `image/home/hero-formats-en.jpg`, 828×1800), a 16:9 navigation demo, and a
portrait reading/listening stats image (`reading-stats.jpg`, 828×1800, from the
2026-12-18 stats screenshot). The hero and video stay in open, transparency-friendly
frames; portrait images use a constrained poster frame so their baked-in headings stay
legible without dominating the copy. The "One shelf for every format" row now covers
audiobooks (Audio tab, audio formats and audio sources), and the new "Know your reading
and listening stats" row sits right after it (with bullets for Kavita / BiblioFuse Host
e-book stats, iCloud / OneDrive / SMB e-book and audiobook stats, Audiobookshelf
server-side listening stats, and activity/streaks/interests), with alternating sides
maintained for the following rows.
The ten-second navigation loop shows the minimap, continuous reading, page curl,
and Panel Navigation on four screens side by side.

The navigation demo has a transparent HEVC MP4 for Safari, an opaque H.264 fallback,
and a matching poster. `FeatureVideo` starts and pauses playback as the media enters/leaves the
viewport, remains muted/inline/looping, exposes a visible play/pause control, and
does not auto-start for visitors who prefer reduced motion. The separate GUI demo is
not loaded on this already media-heavy page because it repeats the all-device hero
story.

`FeatureVideo` takes `sources`, `poster`, `frameClass` and `maxWidthClass` props that
default to the navigation demo, so `DuoSection` reuses it for its own clip. Its
play/pause label, the hero's "Or self-host on a NAS:" line and the web-version link are
translated under `redesign.comicReaderPage.ui.*`.

The third feature row (streaming) shows the App Store "resume & sync" artwork rather
than a Mac screenshot: `public/image/comicreader/sync/resume-sync-<lang>.jpg`, one per
site locale (`SYNC_IMAGE_LANGS`, English fallback), exported at 791 px wide from the
localized ASC set (`pt` uses the pt-BR export, `zh` the zh-Hans one). It renders in the
default portrait frame, and the row has a fifth bullet for progress, bookmark and
annotation sync.

### Apple Watch companion section (`/comicreader/`, added 2026-10-28)
`WatchCompanion` follows the library management row and precedes ToolsHighlight. It uses the approved localized compositions under `public/image/home/watch-companion/`; website `pt` uses `pt-BR.jpg` and website `zh` uses `zh-Hans.jpg`. Copy describes Apple Watch as a companion that browses libraries served by the paired iPhone and controls iPhone Read Aloud plus a comic already open on iPhone. It states that book access, speech playback and comic pages stay on iPhone; it does not claim standalone Watch reading/audio or universal OPDS/Calibre Recent support.

`/features/` lists Apple Watch library browsing and iPhone reading controls as available from 2.1.16, based on the public App Store release and `bibliofuse_iosv2` commit `432d555`.
The release ladders include builds still in store review, shown as ordinary green "available" cells (product decision 2026-12-08, replacing the earlier `READY_FOR_SALE`-only rule); `SUBMITTED_RELEASES` stays empty and the in-review legend renders only when it is not. Cell status is stored (`s()` shipped, `m()` not yet), not derived: `releaseFor()` only supplies the version label, so a cell for unreleased work must be written with `m()` or it shows a bare green dot. As of 2026-12-12: iOS, macOS and visionOS 2.1.24 (macOS added to the ladder on the owner's instruction while still Prepare for Submission; iOS and visionOS waiting for App Review), Android / Android TV 2.0.23, tvOS 2.1.17, Windows 1.0.21, NAS 0.1.18. The Windows and NAS cells for host rename, receiving copies, Convert and rename stay `m()` until those apps release. Rows added 2026-12-12: Home dashboard, Kavita reading stats on Home, Copy to Remote, host rename, Convert comics to EPUB.0 and NAS 0.1.18; the Apple Watch column stays at 2.1.16. The book-menu rows (compress, delete, rename, host actions) were verified against each app's menu code: rename is on iPhone/iPad and, as a library title only, on Android (`renameTitleOnly`). Android's cells for TXT chapter controls, library fast scroll, Calibre QR password import, Recent across catalog servers, Calibre sync and two-way managed-download sync were backfilled from the `bibliofuse-android-native` source on 2026-11-14 (all in 2.0.17); Fit Content / Fit Height / Actual Size is `partial` there (`comicFitOnly`: no PDF scan clean-up).

### Library management section (`/comicreader/`, added 2026-12-08)
A `ReaderFeatureRow` directly after the library-hub streaming row (before `WatchCompanion`), covering the long-press book menu: rename, tags and rating, managed offline downloads, analyze and compress, delete. `ManageSources` lists the sources (on device, iCloud, SMB, OneDrive, BiblioFuse host) and the minimum host versions (`MANAGE_HOSTS`: Mac 2.1.23, PC 1.0.21, NAS 0.1.18). Copy is `redesign.comicReaderPage.manage.*` in all 11 locales. The footnote carries the limits and must stay with the bullets: OneDrive, CBR and RAR save a copy instead of replacing, host books have no Rename, and iCloud/SMB/OneDrive/host libraries are Pro. The image, `public/image/comicreader/manage/book-menu.jpg`, is a cropped iPhone screenshot of a host book's menu (two floating system handles painted out), English in every locale.

### iPhone Duo section (`/comicreader/`, added 2026-10-14)
`DuoSection` (inline in `ComicReader.jsx`, rendered after the feature rows and directly
before `VisionProSection`), `id="iphone-duo"`. A light band, unlike the dark Vision Pro
and Apple TV sections below: the demo clip has a white background and no alpha channel.
The clip is `public/image/comicreader/duo/iphone-duo-demo.mp4` (736x720, 30 fps H.264,
0.63 MB, re-encoded from a 7.4 MB 60 fps screen recording) with a matching poster; it
plays through `FeatureVideo`, so it starts in view, pauses out of view, and stays still
for reduced-motion visitors. Copy under `redesign.comicReaderPage.duo.*`, translated in
all 11 locales; `duo.title` is in the page's schema `featureList`. The four claims come
from `bibliofuse_iosv2` `docs/features/library-and-formats.md` (grid columns per shape,
the layout held still while a reader is open, spreads following the hinge). The
`iphoneduo` pill in `DevicePills.jsx` is shown in the Home and Reader heroes.

### Edition comparison table (`/comicreader/`, updated 2026-08-20)
`ComparisonTable`, `id="comparison-table"`, rendered on `/comicreader/` right after
`VisionProSection`: an 11-row feature table across 4 editions (Apple, PC, Android, and
a new NAS column for Docker/Synology self-hosting) driven entirely by
`redesign.home.table` in each locale's `translation.json` (`editions`/`subtitles`/
`badges`/`rows`, 5-cell rows: label + one cell per edition; `renderLocalizedTableCell`
parses each cell's `main|note` or stacked `main|sub||main2|sub2` pipe syntax). Fully
translated across all 11 locales, unlike `ReaderFamilyGuide` below it.

Rebuilt 2026-07-24 after an Android-parity audit against
`bibliofuse-android-native`'s source (`docs/ios-android-feature-parity.md` plus direct
code checks) showed the table had drifted: Android had actually reached read-format,
compress/merge, and reader-feature (TTS included) parity with Apple/PC, and shipped a
real streaming client (NSD discovery, PIN auth, Local Wi-Fi + Manual Tailscale — no
automatic iCloud discovery, since Android has no iCloud Documents access). The old
single "PC/Mac → iPhone streaming" row no longer made sense once Android could also
stream and NAS could also host, so it was split into two rows, **"Can host a
library"** and **"Stream from a host"** — the latter carries the `unique` badge now,
for Apple's automatic iCloud + Tailscale discovery (still not matched by Android's
Local-Wi-Fi/Manual-Tailscale-only client).

The NAS column itself was checked against the `bibliofuse-nas` repo (Go host +
embedded browser reader, `docs/features/web-reader.md`): the browser reader supports
EPUB, CBZ/CBR/RAR/ZIP, and TXT/TEXT/MD — **no PDF** (explicitly out of scope per
`docs/docker-synology-web-reader-plan.md`) — with continuous-scroll comics, adjustable
font size, 0–5 ratings, and tags, but no TTS or peek zoom. No compress/merge tools
exist on the host side, so that row stays "-" for NAS.

**`Language support` NAS cell, corrected 2026-07-26**: on 2026-07-24 this was "-" —
the `bibliofuse-nas` repo had no UI localization at all (only JS's locale-aware
`toLocaleLowerCase`/`localeCompare` sorting helpers and a hardcoded `lang="en"` HTML
attribute). That changed with the repo's `60c58ca` commit ("Localize NAS web app and
distribution guides", 2026-07-26), which added a real `internal/webui/assets/i18n.js`
covering the same 11 languages as this site (`LANGUAGE_CODES` in that file: en, es,
fr, nl, pt, ru, zh-CN, ja, ko, id, ms). The cell now reads "11 languages" like
Apple/PC. This is a concrete example of why `docs/index.md`'s sibling-repo section
says to check the actual repo rather than trust an older note in this doc — the
underlying product changed after this doc was first written.

Apple TV and Android TV were added to the Apple/Android subtitle device lists
(previously missing) once Android TV's streaming client was confirmed shipped
(2026-07-24) — see the `ReaderFamilyGuide` note below. Since both TV platforms are
LAN-only companion apps with no iCloud/hosting role, unlike the rest of their
column's devices, the **"Can host a library"**, **"Stream from a host"**, and
**"iCloud bookshelf"** rows footnote them separately via the same
`main|sub||main2|sub2` stacked-cell syntax already used for Mac-only hosting —
Apple TV and Android TV are both Local-Wi-Fi-only, no Tailscale, no iCloud.

The row immediately below it, **"Stream from OPDS, Kavita & Komga"**, is separate
from BiblioFuse desktop-host streaming. It marks support on iPhone, iPad, Vision Pro,
and Android phone/tablet; PC, Apple TV, Android TV, and the NAS/browser edition stay
unsupported in this row. The claim is checked against the native Apple and Android
remote-catalog implementations rather than inferred from the older host-streaming
row. Its label and device notes are translated across all 11 site locales.

**"Read formats" row (updated 2026-07-24)** also footnotes Apple TV and Android TV:
both are CBZ/CBR/ZIP/RAR only, confirmed against `bibliofuse_iosv2`'s
`docs/tvos-streaming-reader-go-no-go-port-plan.md` (PDF/EPUB/TXT/Markdown
deliberately excluded from the tvOS v1 product) and `bibliofuse-android-native`'s
`TvArchiveKind.kt`, whose own doc comment calls itself "a port of tvOS
`TVArchiveKind`" — the same restriction, ported deliberately, not two independent
gaps. See `docs/index.md`'s new "Sibling product repos" section for these repo
paths and what each one covers.

**"Controller input" row (added 2026-07-24 as "Controller / external input",
renamed 2026-07-26 since it only ever described controller input)**: Apple
(iPhone, iPad, Mac, Vision Pro, Apple TV) has full customizable Xbox-style
Bluetooth controller support (`bibliofuse_iosv2/docs/features/
ios-controller-input.md` and `universal-input-mapping.md`); PC has the same Gold
Controller Default with fixed (non-customizable) bindings
(`bibliofuse-windows/docs/features/universal-input-mapping.md`); Android TV has
built-in D-pad/remote navigation wired into its reader. NAS has no controller
support (keyboard only in the browser reader), so that cell is "-".

**Android phone/tablet, corrected 2026-07-26**: on 2026-07-24 this cell said the
controller framework existed but wasn't wired to reader actions, per
`bibliofuse-android-native/docs/phone-external-controller-bindings.md`'s explicit
warning not to market it as available. That doc is now stale relative to the code —
commits `173e301` ("add customizable controller input"), `85a9c16` ("localize
controller bindings"), and `f9c491a` ("Fix controller navigation and remote
thumbnails") landed 2026-07-26 and shipped the real thing: `ControllerSettingsScreen`
now has a working capture flow (`beginCapture`) with same-surface conflict swapping
and a Restore Xbox Defaults action, bindings persist via `persistBindings()`, and
`ReaderScreen.kt` now handles `READER_NEXT/PREVIOUS/AUTO_SCROLL/CLOSE/FASTER/SLOWER/
TOGGLE_CONTROLS` — confirmed directly in source, not just from the commit messages
or `docs/android-completion-plan.md`'s item 10 update. The cell now reads "Xbox-style
Bluetooth controller, customizable", matching Apple's phrasing for the same
capability. The `phone-external-controller-bindings.md` doc itself hasn't been
updated in that repo yet — don't trust it over the code the next time this is
checked.

**"Keyboard input" row (added 2026-07-26)**, directly below Controller input:
Mac and Vision Pro share the same fixed reader shortcuts (Page Down/Space, arrow
keys, plus Mac-only ⌘ shortcuts for window/library actions —
`MacInputReferenceView.swift` / `VisionInputReferenceView.swift`); iPad and iPhone
only wire an external keyboard's arrow keys to *library* grid navigation
(`iOS/Features/Library/LibraryView.swift`'s `keyCommands`), not the reader itself,
so that's called out as a narrower sub-case in the same stacked-cell style used
elsewhere in this table. PC has arrow keys/Space (`ReaderPage.xaml.cs`) plus F11/Esc.
Android has no reader keyboard handling anywhere in the phone/tablet codebase, so
that cell is "-" (Android TV's remote/D-pad handling is already covered by the
Controller input row above, not duplicated here). NAS has arrow-key page
navigation in the browser reader (`docs/features/web-reader.md`).

**"Where to get it" row**: the Apple cell's small "iOS and Mac" caption under the
App Store badge was removed 2026-07-26 (per product-owner request) — the
`table.iosNote` translation key was also deleted from all 11 locale files since it
had no other use.

`Home.jsx` contains its own separate, hardcoded `ComparisonTable()` implementation
that reads the same `redesign.home.table` data (kept in sync with the `/comicreader/`
version) — but it is **never actually invoked anywhere in `Home.jsx`**, so it does not
render on the homepage. The homepage's own comparison section is the unrelated
`ReaderComparisonTable` component described above. Confirm before spending more effort
keeping Home.jsx's copy in sync — it may be worth deleting as dead code.

### Usage-guide FAQ (`/comicreader/`, added 2026-07-24)
`UsageGuide` (inline in `ComicReader.jsx`, rendered after `ComparisonTable`, before
`ReaderFamilyGuide`): a 5-item foldable FAQ, "How can you use BiblioFuse Comic
Reader?", condensing five usage scenarios (offline on mobile, bigger screen via
Mac/PC/NAS browser, streaming without device storage, TV lean-back reading, iCloud
auto-load/unload — the streaming answer also names OPDS/Komga/Kavita as of 2026-09-10) into short tap-to-expand Q&A with a small inline-SVG device icon
per item. Each answer links to the full source illustration (a marketing infographic
under `public/image/comicreader/usage-guide/`) via a "View illustration (English)"
link that opens the image in a new tab — the image is never eagerly loaded, keeping
the section lightweight. Unlike `ReaderFamilyGuide` below it, this section IS
translated across all 11 locales (`redesign.comicReaderPage.usageGuide.*`); only the
linked illustration images themselves stay English-only, since they're pre-rendered
marketing graphics with baked-in text that can't be localized.

Since 2026-09-10 these five items are also **the page's FAQPage structured data** — see
the `redesign.comicReaderPage.faq` note under "Flagship BiblioFuse Reader" above. Editing
a `usageGuide` question or answer now changes what Google sees, so keep them phrased as
real questions with self-contained answers.

### Reader-family platform picker (`/comicreader/`, added 2026-07-20)
`src/components/ReaderFamilyGuide.jsx`, rendered after `UsageGuide` on
`/comicreader/`: a 9-row platform coverage matrix now split into four switchable
column groups — Role, Content source support, Book type supported (E-Book / Audio
Book), and Streaming connection modes — with a sticky platform column. Clicking a
group header opens that group and hides the others (default Role); the table still
sits behind the "See the full platform coverage table" toggle (since 2026-07-24).
Content source columns are Local, SMB / NAS, iCloud, OneDrive, Host, OPDS / Kavita /
Komga / Calibre and Audiobookshelf; SMB/NAS is ticked for iPhone/iPad, visionOS and
Android phone (direct SMB), and Audiobookshelf for iPhone/iPad and Android. OneDrive
is ticked for iPhone/iPad, visionOS and Android; Audio Book is ticked only for
iPhone/iPad and Android phone. The interactive picker below adds a Book type question
(E-Book / Audio Book / Both; Both shows a note that ebook/comic and audiobook sources
stay separate), adds Direct SMB / NAS, OneDrive and Audiobookshelf hosts, and resolves
media-type/client/host combinations with explicit can't-do panels (e.g. TV clients
cannot play audiobooks; BiblioFuse host has no audio streaming; Audiobookshelf is
audio-only). SMB and Audiobookshelf away-from-home guidance reuses the Tailscale/VPN
network-setup framing from OPDS; OneDrive works anywhere with internet. It picks what
hosts your library and what you want to read on, and returns the specific host app,
client app, and connection mode to use. Its eyebrow used to read
"Nine surfaces, one setup"; the hardcoded count was dropped on 2026-09-10 ("Every
surface, one setup"). It needed editing on every launch and already disagreed with the
sentence under it — the matrix has nine rows, that sentence lists nine names by merging
Android phone/TV and splitting iPhone/iPad. **An OPDS/Komga/Kavita server is not a tenth
surface**: it is a third-party server BiblioFuse reads from, which is exactly why it is a
content-source column and not a matrix row. The picker itself is
always visible; only the matrix table is collapsed. Client-side only, deliberately
not a new indexed route (see `docs/site-showcase-audit.md` and the 2026-07-20
portfolio review in the repo's chat history — this site can't afford new indexed
surface while ranking position on existing pages is suppressed). English-only,
unlike the rest of the page. Its host/client/streaming-mode data is reviewed and
maintained via `docs/reader-family-data/` (CSVs + `README.md` documenting the review
workflow) rather than inline in this doc — that data changes independently of the
page's own copy and is re-verified by the product owner periodically; check that
folder before trusting a claim this component makes about what a given platform
supports. The matrix no longer has a Status column (removed 2026-07-24 as redundant
with the per-cell "soon" glyph already used for not-yet-shipped capabilities).
`CLIENTS.androidtv.canStream` flipped to `true` (`lanOnly: true`) on 2026-07-24 once
the product owner confirmed Android TV streaming shipped — the coverage matrix row
already only had `streaming.localWifi` set, so only the interactive picker's client
list was stale; see the "sixth pass" comment at the top of the file.

**Seventh pass, 2026-09-10 — OPDS / Kavita / Komga.** Product-owner corrections against
the shipped apps (OPDS 1.x + OPDS-PSE landed 2026-08-10, native Komga/Kavita API
2026-08-12; dates from `src/data/feature-matrix.js`):

- A new **`opds` column in `CONTENT_COLS`**, immediately right of `Host`, ticked for
  iPhone/iPad, visionOS and Android phone. The two TV clients cannot reach a third-party
  server. Table `min-w` went 900 → 1000px to fit the longer label.
- A new **`opds` host option in the picker**, listed last so the three BiblioFuse hosts
  stay together and the third-party option reads as the outlier. It is flagged
  `kind: 'opds'` and short-circuits `Recommendation` before any `MODE_INFO` logic:
  BiblioFuse talks straight to the server over HTTP, so **none of the three connection
  modes apply**. "Only at home" resolves to "same Wi-Fi as the server"; "at home and
  away" resolves to "VPN, or Tailscale on both ends with subnet routing on the host" —
  the user's own network setup, not something the app negotiates. Clients are gated by
  `CLIENTS.<key>.opdsCapable`; Apple TV and Android TV get an explicit can't-do panel
  instead of a wrong recommendation.
- Step 3 links to `/{lang}/tools/qr-generator/` — typing a server URL and credentials on
  a phone is the slow part, and the QR tool already exists for exactly this.
- **`Android phone` role fixed**: it was still ticked under "Standalone reader (no
  streaming)", contradicting the sixth pass that flipped
  `CLIENTS.androidphone.canStream` to `true`. Moved to "has streaming".

The component now takes a `lang` prop (for the QR link) but its own copy stays
English-only, as before.

The `VisionProSection` (rendered after `ToolsHighlight`) covers the native visionOS
app, live on the App Store as part of the universal iOS + Mac purchase. Its copy lives
under `redesign.comicReaderPage.vision.*` and names the three spatial library layouts
(Spatial Bookshelves, Grid View, Slanted Wall) plus the input-method story — four
input bullets as of 2026-07-24: eye tracking & pinch, "Stare edge to scroll"
(visionOS 26's system `scrollInputBehavior(.enabled, for: .look)` gaze-driven
scroll, `bibliofuse_iosv2/visionOS/App/LookToScroll.swift` — no-op below visionOS
26, cannot be exercised in the Simulator), mouse/trackpad/keyboard, and native
window/spatial reading. `visionOS`
is included in the page's `SoftwareApplication` `operatingSystem` schema, and two
visionOS FAQ entries sit near the top of `redesign.comicReaderPage.faq`. Screenshots are
web-optimized JPEGs in `public/image/comicreader/vision/`. Keep marketing of a visionOS
build gated on real App Store availability (see the rollout rules in CLAUDE.md).

### Apple TV section (`/comicreader/`, added 2026-09-10)
`AppleTvSection` (inline in `ComicReader.jsx`, rendered directly after
`VisionProSection`, before `EditionChooser`), `id="apple-tv"`. Deliberately lighter than
the visionOS section above it: one wide infographic
(`public/image/comicreader/appletv/controls.jpg`, 2000x1125 JPEG, resized from
`/Volumes/MasterNAS/BiblioFuse feature summary/TVOS/4.jpg`) that already carries the Siri
Remote control map and the feature legend, then a 1-2-3 flow and four cards saying the
things the picture cannot. Copy under `redesign.comicReaderPage.appletv.*`, translated in
all 11 locales; `appletv.title` is in the page's schema `featureList`.

The section ends with `lanNote`, which states plainly that **Apple TV is local-network
only** — it streams from a Mac or PC on the same Wi-Fi, tvOS has no iCloud Documents
entitlement, and the Tailscale path is built but ships disabled. Keep that caveat: it is
the same fact `ReaderFamilyGuide.jsx`'s `CLIENTS.appletv` note records, and without it
someone buys expecting to read away from home. Anything claimed here must match
`docs/reader-family-data/`.

Cover-thumbnail messaging belongs in both layers: a compact USP line in each
homepage reader card, then fuller explanation in the Reader library section. Site
screenshots should use generated or sanitized covers, not real copyrighted book covers.

When describing Reader streaming, use Mac/PC language unless the feature is truly
Mac-only. iOS can stream and read from both Mac and PC libraries.

### Hero outbound badges (`/comicreader/`, updated 2026-09-10)
Under the three store badges the hero carries a "self-host on a NAS" row — Docker,
Synology, NAS on GitHub — and a Discord badge on its own line. `HOST_BADGES` in
`ComicReader.jsx` holds the label/sub/icon for each; `docker` and `synology` use stroke
icons, `github` and `discord` filled brand marks.

- Docker and Synology link the on-site `/<lang>/nas/docker/` and `/<lang>/nas/synology/`
  setup pages in the same tab. `HostBadge` opens a new tab only for external URLs.
- `HOSTS.docker/synology.appLink` in `ReaderFamilyGuide.jsx` point at the repo root and
  the releases list instead. Those are **deliberately different targets** — the old
  "keep in sync" comment was removed.
- The Discord badge links **`/discord`**, not a `discord.gg` URL. The invite code is
  referenced in exactly one place, `public/_redirects`, so the iOS/Android apps, the App
  Store description and the NAS distribution README can all link `bibliofuse.com/discord`
  and a dead invite is a one-line fix in one repo. Do not inline an invite code in the
  page again.
  - That rule is a **302, not a 301**: browsers cache a 301 indefinitely, so anyone who
    clicked once would keep being sent to the old invite from their own cache after it
    changed here. Every other rule in `_redirects` points somewhere permanent and
    correctly uses 301.
  - The current invite (`UWKcJ4uMMQ`, generated 2026-09-10) has **no expiry** — verified
    via `discord.com/api/v10/invites/<code>?with_expiration=true` returning
    `expires_at: null`. The one it replaced was a 30-day default that would have 404'd on
    2026-10-10; Discord's invite dialog defaults to a temporary link, which is why this
    happens to people who never chose an expiry.
  - Expiry is not the only way an invite dies. An invite is bound to a **channel**, so
    deleting, renaming or restricting that channel breaks it. This one points at
    `#announcement`, which is also read-only for new arrivals — worth repointing at a
    welcome or general channel.

## ContentCue and SmartDecrypt (retired 2026-07-20)
**Their screenshots were deleted 2026-09-10.** `public/image/offline-apps/smartdecrypt/`
was 38 MB of marketing PNGs still being deployed on every build. `SmartDecrypt.jsx` and
`ContentCue.jsx` are 53- and 49-line stubs that render only `/image/smartdecrypt-logo.png`
and their ContentCue equivalent, so none of it had been referenced since the retirement.
The two logos are still in use and stay.

Both used to be full Layer-1 marketing pages here; see "Sister-app landing pages"
above for why and what replaced them (mlogictech.com/products). Before retirement,
ContentCue's page (`/contentcue`) marketed ContentCue: Read & Listen (iOS + iPadOS +
native visionOS, ASC id 6770080864) with the app's blue brand identity, a Vision Pro
launch hero, pain-point cards, a 3-step how-it-works, feature sections (position
restore, ad outlines, RSS, podcasts, website TTS), a dark native-visionOS showcase, a
CarPlay section, iCloud/Siri, pricing, and FAQ — that structure and its
`redesign.contentcuePage.*` / `redesign.decryptSection.*` translation keys are now
unused (left in place across all 11 locale files, not pruned). The one-off
copy-injection scripts from that redesign (`scripts/contentcue-redesign-en.cjs`,
`scripts/contentcue-redesign-locales.cjs`) are similarly dead but left as-is.

## Adding a new sister app
Adding one means: new page component in `src/pages/`, new route + sub-routes in
`App.jsx`, a new entry in `AppChangelog.jsx`'s `APP_CONFIGS` and `AppPrivacy.jsx`'s
`PRIVACY_CONFIGS`, and a new `data/changelog-<app>.js` file. Consider whether it
actually fits the reader/ebook theme first — see `docs/site-showcase-audit.md`
§3 ("off-theme apps dilute the hub") and the ContentCue/SmartDecrypt retirement above
before adding a page that draws on a different audience than this hub's.


## Homepage structure, updated 2026-09-10

`Hero -> SecondHero -> ThirdHero -> AudioHero -> ThemeShowcase -> ToolsStrip -> FaqSection -> PrivacyStrip -> BlogPreview -> StickyDownloadBar`.

Removed: `ProductFamily` ("The BiblioFuse family"), `AndroidInterestSection`,
`StandaloneToolsSection`, `FinalCTA` ("Start here"), and the hand-maintained
`redesign.home.hero.version` pill, which read "Version 2.0.1" while the changelog was at
2.1.7. `Home.jsx` went from ~1030 to ~600 lines; those removals orphaned seven helpers
(`ProductCard`, `WebToolButton`, `ComparisonTable`, `ReaderTeaser`, `ReaderSection`,
`ReaderFeatureRow`, `AppStoreImageBadge` and the table-cell renderers), all deleted.

**Two heroes below the fold, split 2026-09-10.** `SecondHero` originally carried both the
streaming story and the translation story; they were separated so neither has to carry the
other's pitch.

- `SecondHero` — **streaming & sync**, dark band (`#0b1220`), artwork right. Names the
  three answers to "my phone is full": a BiblioFuse host app (Mac/PC/Synology/Docker),
  your own iCloud Drive, and a third-party OPDS / Komga / Kavita server. Copy under
  `redesign.home.secondHero.*`, written fresh in all 11 locales. Its CTA points at
  `/{lang}/comicreader/#setup-guide`, **not** `/features/`: the label promises "which
  combination works" and the picker answers that with a concrete host + client + mode
  recommendation, where the matrix answers "does platform X do Y, and since when".
  `ThirdHero`'s CTA still links `/features/`, so the matrix keeps a homepage link.
- `ThirdHero` — **live comic & manga translation**, light band, artwork left, violet
  accent. It leads on translation because that is the one thing the field does not have:
  Panels gates OPDS behind a $9.99/yr tier, Komic does native Komga/Kavita, YACReader
  needs its own desktop server, and none advertise in-place translation. Copy is the
  previous `secondHero` block, moved to `redesign.home.thirdHero.*`.
- `AudioHero` (added 2026-12-17) — **audiobooks & the Audio tab**, light blue band, artwork
  right, `redesign.home.audioHero.*`, localized `hero-audio-<lang>.jpg` (ASC 05-audio) and
  alt `redesign.altTexts.heroAudio`. CTAs to `/audiobookshelf-reader/` and `/features/`.
- `ThemeShowcase` (added 2026-12-17) — auto-cycling phone mock of the six Pro themes with
  palettes copied from `AppTheme.swift`; pauses on hover/focus and skips autoplay for
  `prefers-reduced-motion`. Copy under `redesign.home.themesShowcase.*`; theme names reuse
  the app's localized theme labels. Its CTA points at `/features/`.

The light/dark alternation and the mirrored artwork side are deliberate — two dark bands
in a row read as one long block. Feature claims and dates come from
`src/data/feature-matrix.js`; check there before editing them.

**That move exposed a real i18n gap.** The old `secondHero` had never been translated: all
10 non-English locales were serving the English strings, and `es`/`fr`/`ja` homepages are
in `INDEXED_LANGUAGES`, so indexed pages were carrying English body copy — the exact
pattern in the 2026-06-24 incident writeup. `redesign.home.thirdHero.*` is now translated
in all 11. Run `node scripts/scan-untranslated.cjs` after adding any homepage section;
the build does not catch this.

**Hero artwork, replaced 2026-09-10; refreshed 2026-12-17.** The phone shots are App
Store screenshots in `public/image/home/`: `hero-formats-<lang>.jpg` (Hero, replaced
2026-12-17 with the localized "Manage ebooks, comics & audiobooks" Home render — 828×1800
JPEG, same `heroImageLang()` mapping; `hero-formats.jpg` is a copy of English; sources
`exports/2026-12-16-home-audio-v2/ios/<locale>/01-home.png` on the NAS; rendered as
`<lang>.jpg` via sips from the 1320×2868 PNG). `hero-audio-<lang>.jpg` (AudioHero, same
828×1800 export from `05-audio.png`, English copy `hero-audio.jpg`). `hero-streaming` and
`hero-translation` are the localized ASC exports described below. `redesign.altTexts.heroImage`
describes the Home screen and `redesign.altTexts.heroAudio` the Audio tab. The other two were originally resized to 416x900 JPEG:
`hero-streaming-<lang>.jpg` (SecondHero, the Add OPDS Server screen with its OPDS / Komga /
Kavita connection types), `hero-translation-<lang>.jpg` (ThirdHero, the Live Translation
settings screen). Since 2026-10-14 these two are the localized App Store artwork, one
828x1800 export per site locale chosen by `heroImageLang()` in `Home.jsx` (English
fallback; `pt` is the pt-BR set, `zh` the zh-Hans one), and their alt texts
(`redesign.altTexts.heroStreaming` / `heroTranslation`) describe those screens. They
replaced `/image/offline-apps/bibliofuse/iphone/1.png`, which was a 1.8 MB PNG rendered
into a 380px slot and was the homepage LCP element; the same file was used for two
different sections. Sources are on the NAS at
`/Volumes/MasterNAS/BiblioFuse feature summary/Bibliofuse iPhone/{1,4,12}.jpg`. Each `img`
now carries intrinsic `width`/`height`, the hero is `fetchpriority="high"`, and the two
lower ones are `loading="lazy"`. `public/image/offline-apps/bibliofuse/{iphone,ipad}/`
(21 MB, 12 unused PNGs) was left referenced by nothing and was **deleted on 2026-09-10**.
Only `mac/1.png` survives under that path — it is the streaming feature row's image on
`/comicreader/`. The `imageBase` constant in `Home.jsx` went with the folders; the one in
`ComicReader.jsx` stays for that single file.

`ToolsStrip` is **cards only, by design**. A working tool on the homepage would compete
with the `/tools/<slug>/` pages for the same queries and pull ~13 MB of WASM into every
branded visit. The card grid now has six entries (`lg:grid-cols-3`, two rows) because the
app-only CBZ/CBR/PDF to EPUB converter joined the registry on 2026-12-17.

The homepage FAQ is down to **four** top-level questions. The rest moved to `/guide/`, and
"Does one purchase cover all platforms?" moved *up* here from `/comicreader/` on
2026-09-10 (see below) — it is a buying question, and it was the last item left on the
reader page's own FAQ. The four that remain keep the FAQPage schema on the site's
strongest page.

### Feature matrix refresh (2026-12-18)
`PLATFORMS` now lists iOS 2.1.28, Android/Android TV 2.0.28 and NAS 0.1.20; `RELEASES`
adds iOS 2.1.27 (2026-12-17) and 2.1.28 (2026-12-18), Android/Android TV 2.0.27
(2026-12-17) and 2.0.28 (2026-12-18). New `FEATURES` rows: Downloadable & custom fonts
(2.1.27 / 2.0.27), Custom OpenAI-compatible Read Aloud voice (2.1.27 / 2.0.27) and
Managed audio downloads & shared Downloads (2.1.28 / 2.0.28). Release commits are not
fix-only — 2.1.27/2.0.27 shipped the font library, custom TTF/OTF slots and custom TTS
endpoint, and 2.1.28/2.0.28 unified audio managed downloads and shared Downloads tabs.
Fix-only changes (Read Aloud orb, page colour scope, Kavita PDF bookmark retry, EPUB CFI
regex) need no extra matrix rows.

### Feature matrix refresh (2026-12-17, second submissions)
`PLATFORMS` now lists iOS 2.1.26, Android/Android TV 2.0.26 and NAS 0.1.20. `RELEASES`
adds iOS 2.1.26 (2026-12-17) and Android/Android TV 2.0.26 (2026-12-17). Because the site
treats submitted builds as released (product decision 2026-12-08), the 2.1.26 / 2.0.26
cells are `shipped` green cells: audio playlists/collections (now iOS + Android),
sequential playlist playback, animated player waveform, player artwork/vinyl fallback,
folder cover mosaics/bookshelf placeholder, ABS list management/Series tab, Android
animated launch screen, and iOS iCloud audio folders. `consumption-stats` moves to
shipped on iOS/Android (time and pages summary) with macOS host merged; track-end
playback modes are shipped on Android too. Feature cells render only a green dot and the
resolved version (no In App Review / not-yet subtext or partial/review legend); merged
cells stay hidden unless "Include features built but not yet released" is on. New row
labels/notes and changed notes are mirrored across all 11 locales.

Earlier 2026-12-17 update: `PLATFORMS` versions moved to iOS 2.1.25 / Android 2.0.25 /
NAS 0.1.20, with 15 new audio/ABS/theme/stats rows and an `audio-formats` SPECS row. The
old instruction to hold iOS audio lists/stats until the branch merged is superseded by
the 2.1.26 submission in the release ladder.

## `/comicreader/` edition chooser replaced the compare table

`EditionChooser` (4 cards - Apple / PC / Android / NAS, with purchase model and store
links) replaced an 11-row `ComparisonTable`. Eight of those rows already existed in
`/features/` more granularly. Three did **not**, and were added to the matrix as a new
`formats` group plus two features: read-format support (CBR appeared nowhere in the matrix
at all), iCloud bookshelf, and localised interface. `/features/` is now the single source
for per-platform capability; the chooser only answers "which one do I download".

The matrix distinguishes submitted builds from public releases. iOS 2.1.19
(build 138, source through `e8ad86ae`) is labeled **In App Review** and appears in
the default view alongside public iOS 2.1.18. Its rows cover Panel Navigation,
Page Tone, Image Cleanup, SMB and OneDrive, folder downloads and the Downloaded
filter, fast library scrolling, and Calibre QR password import. The review status
applies to iOS and iPadOS. The visionOS Page Tone and Image Cleanup cells remain
behind the unreleased filter until a visionOS build is submitted.

`redesign.home.table` was renamed `redesign.comicReaderPage.editions` - it had not been on
the homepage for some time and the old key misled.

**Store links live in code, not in the locale files (2026-09-10).** Each edition item used
to carry its own `href`, which meant 11 copies of every store URL and no way to notice one
rotting. Two had: the PC card returned **410** (stale Store ID `9n1lnmm3f7h9`) and the
Android card **404** (wrong package name `com.mlogictech.bibliofuse`), while the same two
links in the hero above were fine. `EDITION_HREFS` in `ComicReader.jsx` now maps
`item.key` to the same `appStoreUrl` / `bibliofusePcUrl` / `playStoreUrl` / `nasRepoUrl`
constants the hero uses, `href` was stripped from all 11 locale files, and items whose
`key` has no mapping are filtered out rather than rendering a dead card. Never put a store
URL back into `translation.json`.

## Step 2 code-verification findings (2026-09-10)

Four Sonnet agents were pointed at the sibling repos to draft code-verified guide answers
and audit what the site already claims. Wave one (Apple onboarding/formats/libraries, and
Android) found four live problems. Raw output is not in this repo; the durable findings are:

### `feature-matrix.js` contradicted itself, twice
- **`icloud-bookshelf` had `pro: true` in `SPECS` and `pro: false` in `FEATURES`** — the
  same row id in both arrays, and **both render on `/features/`**, so the page badged one
  iCloud row Pro and the other free. The truth is Pro: iCloud became a whole-folder gate on
  2026-08-18 (`LibraryView.isCloudFolderLocked`), replacing a free "25 oldest books" cap,
  and the billing card's iCloud row already reads "—" for free on iOS, Mac and visionOS.
  A free user following the old copy would have expected sync and hit a paywall.
  `scripts/check-feature-matrix-i18n.mjs` now fails the build when a shared row id carries
  disagreeing `pro` flags — nothing caught this before.
- **The Android "Library sources" spec row said "Local · external folders"**, omitting the
  BiblioFuse host, while the same file's Android streaming FEATURES row correctly marked
  streaming as shipped. Fixed in the data file and all 11 locale value strings (the page
  prefers the locale over the data file, so both had to change).

### Bookmark sync is Kavita-only
`ReaderBookmarkSyncCoordinator` hard-types `KavitaBookmarkProvider`; no Komga equivalent
exists anywhere in the Apple repo. Position sync works for both. The homepage translation
hero claimed "Native Komga & Kavita API, with position and bookmark sync" in all 11
locales — corrected to name Kavita for bookmarks. (One agent claim did **not** hold up on
checking: it reported Komga was never live-validated. `KomgaProviderTests.swift`'s header
says it *was* validated against a live Komga on 2026-08-05, after first shipping from the
OpenAPI document. Komga's catalogue path is tested; only bookmark sync is missing.)

### The Android correction from earlier that day held up
All four published claims verified in source — discovery, manual address, copy-to-library,
and position writeback. Two refinements applied:
- Manual address entry is **not** "type any IP cold": the host must have been paired once
  on the local network first, so its certificate pin is stored. The guide now says so.
- Ratings and tags post back to the host too. The parity doc's "dead code, zero call sites"
  note was accurate on 2026-07-18 and **fixed three days later** — a reminder that even a
  repo's own audit doc goes stale, which is why source beats docs.

### Two findings deliberately not acted on
- **Android phone and Android TV are one application** — one `applicationId`, one manifest
  with both launcher categories, one shared Play Billing entitlement, so they cannot be two
  separate purchases as built. The site does not actually claim otherwise (its only
  "sold separately" line is Android vs iOS vs PC, which is true), so no copy changed. Worth
  checking the live Play Console listing before anyone writes otherwise.
- **Phone/tablet controller support is real** — gamepad, D-pad, analog triggers and keyboard
  shortcuts are wired end to end, so `docs/phone-external-controller-bindings.md`'s
  "do not market this" warning is stale. The site makes no controller claim for Android
  phone, so this is an opportunity rather than a defect.

## Full localization audit found a real gap (2026-09-10)

Prompted by the site owner noticing English fallback in non-English pages. A
value-comparison scanner (`scan-untranslated.cjs`) exists but is noisy — it flags
structural fields (`key: 'apple'`, `tint: 'blue'`), brand names, and legitimate cognates
("Contact", "Blog", "Tools" as loanwords in several languages) alongside real bugs, so a
raw run isn't actionable. A structural diff (does the key exist at all in each locale,
independent of its value) plus manual review of the scanner's flagged prose strings
found the real issue underneath the noise.

**13 strings, on the flagship page and the homepage, pasted as English-only in the
2026-09-10 restructure commit (`943c4fcd`) and never propagated:**

- `comicReaderPage.editions.matrixCta` — the "Compare every feature by platform" link
  under the edition chooser on `/comicreader/`.
- `readerSection.features.library.bullet4/5` and `.reading.bullet4/5` — four
  title+body pairs covering the newest features (native Komga/Kavita, OPDS, live
  translation, spreads/page-curl/tategaki) on the same page's feature rows.
- `home.toolsStrip.eyebrow/title/desc/cta` — the tools section on the homepage itself
  (not `toolsHub`/`toolsPages`, which are intentionally English-only per the tools doc —
  this is a different, unguarded key on the indexed homepage).

All 13 were live in English on `es`, `fr`, `nl`, `pt`, `ru`, `zh`, `ja`, `ko`, `id`, `ms` —
`es`, `fr`, `ja` are indexed. Translated into all 10; verified in the built output that no
locale still matches the English string.

**Two factual corrections applied to the source text before translating**, so a false
claim wasn't propagated into 10 more languages:
- `library.bullet4Body` claimed Komga/Kavita bookmark sync "both ways" — the same
  overstatement already corrected on the homepage hero earlier in the day (bookmark sync
  is Kavita-only; see the feature-matrix section above). Fixed to match.
- `reading.bullet5Body` bundled page-curl turns (Pro) into a sentence with dual-page
  spreads and tategaki (both free) with no Pro disclosure. Split so only page-curl reads
  as Pro.

**One translation-introduced bug caught before shipping:** the Russian draft glued a
Cyrillic "т" onto the Latin word "ategaki" — `тategaki`, mixed script, not a rendering
issue but a literal typo from translating "tategaki" as if the first letter needed
transliterating. Caught by a stray-Latin-character validation pass (the same style used
for every locale batch this session) and fixed before commit.

**One inconsistency caught against this session's own precedent:** the corrected
`library.bullet4Title` was translated as "Native Komga & Kavita" (kept in English) for
`es`/`fr`/`nl`/`pt`, while the equivalent homepage bullet earlier the same day used a
localized title ("API nativa de Komga y Kavita", etc.) for those same four locales.
Aligned to match — the site should not phrase the identical claim two different ways
depending on which section a visitor is reading.

### How to run this check yourself
`node scripts/scan-untranslated.cjs` for the noisy first pass; cross-reference its hits
against a structural key-existence diff (every locale should have the same key set as
`en`) to separate real gaps from cognates/structural fields/known-English-only sections
(`toolsPages`, `toolsHub`, `qrGeneratorPage`, and the retired `smartdecryptPage` /
`contentcuePage` / `decryptSection` / `contentcueSection` / `androidRequestPage` keys,
all documented elsewhere as intentionally untranslated or dead).

## Edition cards gained a photo thumbnail (2026-09-10)

The four `EditionChooser` cards (Apple, PC, Android, NAS) each carry a cropped device
photo above the existing badge/name/subtitle text, sourced from four wide device-lineup
renders the site owner supplied (1586x992 each, mostly empty gradient background around
the device art — hero-shot format, not built as tileable backgrounds).

**Why a thumbnail and not a full card background:** the request was to use the renders as
card backgrounds, but the cards are small (~260x325 in the 4-column grid) while the
source images are wide hero shots with the interesting content concentrated on the right
side. A photographic full-bleed background behind the existing text would need a heavy
scrim to stay legible, and at that card size would show mostly empty gradient once
cropped to fit — while adding real weight to the site's heaviest page. Offered three
options; the site owner chose the thumbnail treatment.

Processing (one-off, not part of the build): cropped each source to the device grouping
(dropping the empty left portion — 480-560px of the 1586px width, sized per image since
the art starts at a different x-offset in each), downsized to 900px wide, saved as JPEG
q82. Result: 62-102 KB per image, 336 KB total, `loading="lazy"` — versus 1.3-1.5 MB each
for the sources. Files at `public/image/comicreader/editions/{apple,pc,android,nas}.jpg`.

`alt=""` on the thumbnails: the image is decorative next to text that already states the
platform (`BiblioFuse Reader iOS / macOS`, etc.), so an empty alt avoids double-announcing
the same information to a screen reader.

## Reader-family picker is no longer English-only (2026-09-10)

Reversed a deliberate scope decision from the picker's original build ("translating a
decision tree into 11 locales isn't worth it") at the site owner's direct request. All
display strings — HOSTS/CLIENTS labels and notes, MODE_INFO labels/details, MATRIX_ROWS
platform names, the three column-group label sets, the coverage-table legend, the
section eyebrow/title/intro, and the `Recommendation` component's prose — moved to
`redesign.readerFamilyGuide` (80 leaf strings). Non-display logic fields (`canStream`,
`tailscaleCapable`, `icloudRelay`, `lanOnly`, `kind`, `opdsCapable`) stay as plain JS in
`HOSTS`/`CLIENTS`, since those drive branching and have no text to translate.

**The `Recommendation` component's composed sentences became named-interpolation
templates**, not JS template literals: `step1: 'Run the host on <strong>{{hostLabel}}</strong>.'`
filled via a small `fill()` helper and rendered through `dangerouslySetInnerHTML`
(`escapeValue: false` is already set globally in `src/i18n.js` for exactly this pattern,
matching `Guide.jsx`'s `RichText`). This is the standard i18next approach for text
assembled from user-selected state — the alternative, composing full sentences from
separately-translated fragments, does not hold up across languages with different word
order and grammatical agreement.

English-only in every non-English locale for now (tracked separately for translation),
served via `fallbackLng` exactly like the tools pages were before their own fix earlier
today — no visual change for existing English users, nothing breaks for non-English
users, translation can land without any further code change.

**Verified byte-identical against the pre-refactor output**, not just "builds without
errors": read the coverage table's full rendered content and five distinct
`Recommendation` branches (OPDS-capable away/home, OPDS-incapable client, a capped
Mac-to-Apple-TV pairing, and a normal PC-to-Android pairing) before and after, all
character-for-character the same.

## Reader-family coverage and picker expanded (2026-12-17)

- Coverage matrix content columns now include SMB / NAS ticks for iPhone/iPad,
  visionOS and Android phone (direct SMB/Connected Files), plus new OneDrive and
  Audiobookshelf columns. A new Book type supported group (E-Book / Audio Book)
  sits beside Content source support; Audio Book is iPhone/iPad and Android phone
  only (visionOS/macOS/Windows/TV/hosts have no Audio tab or host audio).
- The matrix's top header groups are collapsible tabs: clicking a group opens its
  sub-columns and hides the other groups, keeping the wide table usable on mobile.
- Picker: added Book type question, Direct SMB / NAS, OneDrive and Audiobookshelf
  host options, and recommendation branches for SMB, OneDrive and Audiobookshelf.
  All host/client/book-type/where combinations return guidance; unsupported pairs
  get explicit notices. Away-from-home SMB and Audiobookshelf copy explains the
  Tailscale/VPN network setup; OneDrive notes cloud access works at home and away.
- Hosts/clients now carry media and direct/ABS capability flags in JS; all new copy
  and changed strings are localized in `redesign.readerFamilyGuide` across the 11
  locales.

## Third hero trimmed of duplicated OPDS/Komga/Kavita content (2026-09-13)

`ThirdHero` used to spend its second sentence and two of its four bullets restating
what `SecondHero` already owns — connecting to OPDS/Komga/Kavita servers. That was
redundant: `SecondHero`'s whole job is naming the three answers to "my phone is full",
one of which is exactly this. Removed at the site owner's request, across all 11
locales: the sentence "Pair it with native Kavita and Komga libraries or any OPDS
catalogue and your whole collection travels with you." (and its per-locale equivalent),
and bullets 2-3 ("Native Komga & Kavita API...", "OPDS 1.x and OPDS-PSE streaming...").
`ThirdHero` now leads on translation alone — its one actual point of differentiation —
with the remaining two bullets (translation itself, and vertical
Japanese/spreads/page-curl) both about the reading experience, not connectivity.

## Reader-family picker translated into all 10 locales (2026-09-13)

The English `redesign.readerFamilyGuide` content (80 leaf strings) extracted on
2026-09-10 is now translated into es, fr, nl, pt, ru, zh, ja, ko, id, ms. Verified
per-locale: exact key structure vs the English source, every `{{hostLabel}}` /
`{{clientLabel}}` / `{{clientNote}}` / `{{modeLabel}}` interpolation placeholder
preserved literally at the same key (a mistranslated or dropped placeholder would
render literally as `{{hostLabel}}` on the page), and no stray Latin text in
zh/ja/ko/ru outside approved proper nouns. Confirmed live in the browser: the
Chinese-language OPDS recommendation branch (host=OPDS/Kavita/Komga,
client=Android phone) renders with correct numbered steps, the QR-code CTA link,
and the away-from-home VPN/Tailscale note, structurally identical to the English
version.
