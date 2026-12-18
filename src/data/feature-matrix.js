// Feature × platform matrix — the data behind the comparison table.
//
// Companion to changelog.js, not a replacement. changelog.js answers "what happened,
// in order"; this answers "does platform X do Y, and since when". Both are needed —
// the matrix is what a prospective user checks before buying, the changelog is what
// an existing user reads after updating.
//
// ── Schema ────────────────────────────────────────────────────────────────────
//
// FEATURES[] entries:
//   id       stable slug — safe to use in URLs (?q=page-curl) and never renamed
//   group    one of GROUPS[].id
//   label    display name
//   note     one-line qualifier shown under the label; may be null
//   pro      true when the feature requires BiblioFuse Pro on the platforms that have it
//   aliases  search terms that are NOT in label or note. Load-bearing: a reader
//            searching "tategaki", "RTL" or "OCR" finds nothing against the labels
//            "Vertical Japanese", "Reading-direction switch" and "Live comic & manga
//            translation". Search must cover label + note + aliases.
//   platforms  keyed by PLATFORMS[].id:
//     status   'shipped'  in a public release on that platform
//              'partial'  shipped, with the limitation stated in `note`
//              'review'   submitted for store review on that platform
//              'merged'   in main, NOT in a released build for that platform yet
//              'na'       not applicable, or not built for that platform
//     since    ISO date the work landed in main. Null for 'na'.
//     noteKey  i18n key under featureMatrix.cellNotes, for 'partial' cells that
//              need a qualifier. Null otherwise.
//
// ── The release a feature first shipped in is DERIVED, never stored ───────────
//
// Cells carry only `since`. `releaseFor(platform, since)` walks RELEASES to find the
// first release of that platform cut on or after the landing date, and that is the
// version the UI shows. Storing it per cell meant 150+ hand-assigned strings that
// silently drifted — an early build of this file labelled every iOS cell 2.1.13,
// which claimed controller support arrived in September when it shipped in 2.1.4 in
// July. Add a landing date and the version follows; add a release to RELEASES and
// every affected cell re-derives.
//
// RELEASES dates are the build-cut/availability dates taken from each platform's
// release commits and store records, not from a changelog. They are the coarsest
// honest granularity: a feature landing between two releases is attributed to the
// later one.
//
// ── 'merged' exists because release cadence is per-platform ───────────────────
//
// Each platform ships on its own schedule, so code in main is not automatically in
// anyone's hands. A cell whose `since` is later than that platform's newest release
// is 'merged', not 'shipped' — tvOS in particular has not released since 2.1.7 on
// 2026-07-27 and carries built-but-unreleased work. The public site must render
// 'merged' as "not yet", never as available.
//
// ── Coverage ─────────────────────────────────────────────────────────────────
//
// Covers the native v2 codebases: iOS/macOS from 2026-05-05 (this repo's first
// commit), Windows from 2026-06-07, visionOS from 2026-07-11, tvOS from 2026-07-15,
// Android from 2026-07-15, NAS from 2026-07-18. Every cell verified against source
// rather than release notes.
//
// NOT covered: the Flutter-era v1.x apps. BiblioFuse iOS 1.0 shipped 2026-01-26 and
// Android was Flutter until the 2.0 rewrite, so v1 features live in a different
// codebase whose history is in ~/GitHub/bibliofuse-flutter. Dating them needs that
// repo; do not guess a `since` to make a row look complete. A missing row is honest.
//
// ── i18n ──────────────────────────────────────────────────────────────────────
//
// Translations live in src/locales/<lang>/translation.json under `featureMatrix`,
// keyed by feature id — NOT inline the way changelog.js holds them. changelog.js is
// append-only prose where each entry is written once and never touched, so inlining
// the eleven variants keeps an entry together. Feature labels are the opposite: a
// stable key set that gets re-worded, so they belong in the locale files translators
// already edit, and this file stays reviewable as data.
//
// `label` and `note` here are the English source and the i18n fallback: the page reads
// t(`featureMatrix.features.<id>.label`) with the inline string as defaultValue, so a
// missing key degrades to English rather than to a raw key.
//
// ⚠ EDITING A LABEL HERE IS NOT ENOUGH once the locale key exists — i18next prefers the
// locale value and ignores defaultValue, so the old wording keeps rendering. Two rows
// were renamed here and shipped unchanged for exactly this reason. Change the string in
// src/locales/en/translation.json too (and the other ten), or run
// `node scripts/check-feature-matrix-i18n.mjs`, which fails when they disagree.
//
// `aliases` stay English-only. They are search keys, and users search product terms in
// English (OPDS, RTL, tategaki, CBZ) whatever language the UI is in.

export const PLATFORMS = [
  { id: 'ios', label: 'iOS / iPadOS', version: '2.1.28', family: 'apple' },
  { id: 'watchos', label: 'Apple Watch', version: '2.1.16', family: 'apple' },
  { id: 'macos', label: 'macOS', version: '2.1.24', family: 'apple' },
  { id: 'visionos', label: 'visionOS', version: '2.1.24', family: 'apple' },
  { id: 'tvos', label: 'tvOS', version: '2.1.17', family: 'apple' },
  { id: 'android', label: 'Android', version: '2.0.28', family: 'android' },
  { id: 'androidtv', label: 'Android TV', version: '2.0.28', family: 'android' },
  { id: 'windows', label: 'Windows', version: '1.0.21.0', family: 'desktop' },
  { id: 'nas', label: 'NAS', version: '0.1.20', family: 'server', sublabel: 'Docker / Synology' },
];

export const GROUPS = [
  { id: 'reading', label: 'Reading' },
  { id: 'libraries', label: 'Libraries & servers' },
  { id: 'sync', label: 'Sync, bookmarks & annotations' },
  { id: 'streaming', label: 'Streaming from your own machine' },
  { id: 'formats', label: 'File formats' },
  { id: 'input', label: 'Input & platform' },
];

// Release ladders: [version, date it became available]. Ascending by date.
// Only releases that exist on that platform's store record or release commits.
//
// Product decision 2026-12-08: builds submitted for store review are listed in RELEASES
// and shown as available (green), not as a separate review state. Leave this empty.
export const SUBMITTED_RELEASES = {};

export const RELEASES = {
  ios: [
    ['2.0.1', '2026-05-13'], ['2.0.2', '2026-05-26'], ['2.0.3', '2026-06-02'],
    ['2.0.5', '2026-06-14'], ['2.1.1', '2026-06-26'], ['2.1.2', '2026-07-02'],
    ['2.1.3', '2026-07-08'], ['2.1.4', '2026-07-16'], ['2.1.7', '2026-07-27'],
    ['2.1.8', '2026-08-06'], ['2.1.13', '2026-09-09'], ['2.1.14', '2026-10-05'],
    ['2.1.15', '2026-10-12'], ['2.1.16', '2026-10-28'],
    ['2.1.17', '2026-11-01'], ['2.1.18', '2026-11-02'],
    ['2.1.19', '2026-11-07'], ['2.1.20', '2026-11-12'], ['2.1.21', '2026-11-13'],
    ['2.1.22', '2026-12-01'], ['2.1.23', '2026-12-08'],
    ['2.1.24', '2026-12-11'], ['2.1.25', '2026-12-16'], ['2.1.26', '2026-12-17'], ['2.1.27', '2026-12-17'], ['2.1.28', '2026-12-18'],
  ],
  watchos: [['2.1.16', '2026-10-28']],
  macos: [
    ['2.0.1', '2026-05-09'], ['2.0.2', '2026-05-26'], ['2.0.5', '2026-06-14'],
    ['2.0.6', '2026-06-16'], ['2.1.0', '2026-06-26'], ['2.1.1', '2026-06-29'],
    ['2.1.2', '2026-07-02'], ['2.1.3', '2026-07-08'], ['2.1.4', '2026-07-16'],
    ['2.1.7', '2026-07-27'], ['2.1.8', '2026-08-09'], ['2.1.9', '2026-08-18'],
    ['2.1.15', '2026-10-12'], ['2.1.16', '2026-10-28'], ['2.1.17', '2026-11-01'],
    ['2.1.21', '2026-11-14'], ['2.1.23', '2026-12-08'],
    ['2.1.24', '2026-12-12'],
  ],
  visionos: [
    ['2.1.4', '2026-07-11'], ['2.1.5', '2026-07-17'], ['2.1.6', '2026-07-23'],
    ['2.1.7', '2026-07-27'], ['2.1.8', '2026-08-09'], ['2.1.9', '2026-08-18'],
    ['2.1.12', '2026-08-24'], ['2.1.15', '2026-10-13'], ['2.1.20', '2026-11-12'],
    ['2.1.22', '2026-12-01'], ['2.1.23', '2026-12-08'],
    ['2.1.24', '2026-12-11'],
  ],
  tvos: [
    ['2.1.5', '2026-07-15'], ['2.1.7', '2026-07-27'], ['2.1.15', '2026-10-12'], ['2.1.17', '2026-11-02'],
  ],
  android: [
    ['2.0.0', '2026-07-22'], ['2.0.3', '2026-07-23'], ['2.0.6', '2026-07-26'],
    ['2.0.7', '2026-08-12'], ['2.0.9', '2026-08-13'], ['2.0.11', '2026-08-17'],
    ['2.0.13', '2026-09-03'], ['2.0.15', '2026-09-08'], ['2.0.16', '2026-10-09'],
    ['2.0.17', '2026-11-11'], ['2.0.18', '2026-11-13'],
    ['2.0.19', '2026-11-20'], ['2.0.20', '2026-12-08'], ['2.0.21', '2026-12-08'],
    ['2.0.22', '2026-12-11'], ['2.0.23', '2026-12-11'],
    ['2.0.24', '2026-12-15'], ['2.0.25', '2026-12-16'], ['2.0.26', '2026-12-17'], ['2.0.27', '2026-12-17'], ['2.0.28', '2026-12-18'],
  ],
  androidtv: [
    ['2.0.0', '2026-07-22'], ['2.0.3', '2026-07-23'], ['2.0.6', '2026-07-26'],
    ['2.0.7', '2026-08-12'], ['2.0.9', '2026-08-13'], ['2.0.11', '2026-08-17'],
    ['2.0.13', '2026-09-03'], ['2.0.15', '2026-09-08'], ['2.0.16', '2026-10-09'],
    ['2.0.17', '2026-11-11'], ['2.0.18', '2026-11-13'],
    ['2.0.19', '2026-11-20'], ['2.0.20', '2026-12-08'], ['2.0.21', '2026-12-08'],
    ['2.0.22', '2026-12-11'], ['2.0.23', '2026-12-11'],
    ['2.0.24', '2026-12-15'], ['2.0.25', '2026-12-16'], ['2.0.26', '2026-12-17'], ['2.0.27', '2026-12-17'], ['2.0.28', '2026-12-18'],
  ],
  windows: [
    ['1.0.5.0', '2026-07-01'], ['1.0.6.0', '2026-07-02'], ['1.0.8.0', '2026-07-18'],
    ['1.0.10.0', '2026-08-10'], ['1.0.15.0', '2026-08-19'], ['1.0.16.0', '2026-09-04'],
    ['1.0.17.0', '2026-09-07'], ['1.0.18.0', '2026-10-14'],
    ['1.0.19.0', '2026-11-14'], ['1.0.21.0', '2026-12-08'],
  ],
  nas: [
    ['0.1.2', '2026-07-19'], ['0.1.5', '2026-07-22'], ['0.1.6', '2026-07-26'],
    ['0.1.7', '2026-07-27'], ['0.1.9', '2026-08-07'], ['0.1.10', '2026-08-10'],
    ['0.1.11', '2026-08-18'], ['0.1.12', '2026-09-02'], ['0.1.13', '2026-10-10'],
    ['0.1.14', '2026-10-11'], ['0.1.15', '2026-11-01'], ['0.1.16', '2026-12-06'],
    ['0.1.17', '2026-12-08'], ['0.1.18', '2026-12-08'],
    ['0.1.19', '2026-12-12'], ['0.1.20', '2026-12-15'],
  ],
};

/**
 * The first release of `platformId` cut on or after `since`.
 * Null when the work postdates every known release — which is what `merged` means.
 */
export function releaseFor(platformId, since) {
  if (!since) return null;
  const ladder = RELEASES[platformId] ?? [];
  const hit = ladder.find(([, date]) => date >= since);
  return hit ? hit[0] : null;
}

// ── Where to get it ─────────────────────────────────────────────────────────
//
// One entry per platform. `kind` picks the badge art; `label` is used where a store
// badge does not exist (the NAS links). URLs mirror the ones ComicReader.jsx uses —
// keep them in step.
export const STORES = {
  ios: { kind: 'apple', url: 'https://apps.apple.com/app/bibliofuse-reader-compress/id6758330093' },
  watchos: { kind: 'apple', url: 'https://apps.apple.com/app/bibliofuse-reader-compress/id6758330093' },
  macos: { kind: 'apple', url: 'https://apps.apple.com/app/bibliofuse-reader-compress/id6758330093' },
  visionos: { kind: 'apple', url: 'https://apps.apple.com/app/bibliofuse-reader-compress/id6758330093' },
  tvos: { kind: 'apple', url: 'https://apps.apple.com/app/bibliofuse-reader-compress/id6758330093' },
  android: { kind: 'play', url: 'https://play.google.com/store/apps/details?id=com.MLOGICTECH.bibliofusereader&hl=en-US&ah=423jBOeRoug68zOF2xwCeFuKVQQ' },
  androidtv: { kind: 'play', url: 'https://play.google.com/store/apps/details?id=com.MLOGICTECH.bibliofusereader&hl=en-US&ah=423jBOeRoug68zOF2xwCeFuKVQQ' },
  windows: { kind: 'microsoft', url: 'https://apps.microsoft.com/store/detail/9N77MZ509ML2' },
  nas: { kind: 'link', label: 'Docker / Synology', url: 'https://github.com/MLT-solutions/bibliofuse-nas-distribution' },
};

// ── Platform essentials ─────────────────────────────────────────────────────
//
// Text-valued rows, not ●/—. These answer "what does this edition actually give me"
// before the boolean grid answers "does it do feature X", and they carry the facts a
// tick cannot express — which formats, which library sources, how many languages.
//
// Sourced from the comparison table on /comicreader so the two pages cannot disagree;
// that table is the canonical wording. `null` renders as "—".
export const SPECS = [
  {
    id: 'read-formats',
    label: 'Read formats',
    note: null,
    pro: false,
    aliases: ['format', 'EPUB', 'PDF', 'CBZ', 'CBR', 'RAR', 'ZIP', 'TXT', 'file type', 'supported'],
    values: {
      ios: 'EPUB · PDF · CBZ · CBR · RAR · ZIP · TXT',
      macos: 'EPUB · PDF · CBZ · CBR · RAR · ZIP · TXT',
      visionos: 'EPUB · PDF · CBZ · CBR · RAR · ZIP · TXT',
      tvos: 'CBZ · CBR · RAR · ZIP',
      android: 'EPUB · PDF · CBZ · CBR · RAR · ZIP · TXT',
      androidtv: 'CBZ · CBR · RAR · ZIP',
      windows: 'EPUB · PDF · CBZ · CBR · RAR · ZIP · TXT',
      nas: 'EPUB · PDF · CBZ · CBR · RAR · ZIP · TXT',
    },
    notes: { tvos: 'Comics only — no text reader', androidtv: 'Comics only — no text reader' },
  },
  {
    id: 'audio-formats',
    label: 'Audio formats',
    note: null,
    pro: false,
    aliases: ['audio', 'audiobook', 'M4B', 'MP3', 'M4A', 'AAC', 'FLAC', 'WAV', 'AIFF', 'CAF', 'Opus', 'OGG', 'MKA', 'AMR', 'listen', 'listen formats'],
    values: {
      ios: 'M4B · MP3 · M4A · AAC · FLAC · WAV · AIFF · CAF · Opus',
      android: 'MP3 · M4B · M4A · AAC · FLAC · WAV · OGG · Opus · MKA · AMR',
    },
    notes: {
      ios: 'Opus needs iOS 18.4 or later',
      android: 'Audio tab on iPhone, iPad and Android',
    },
  },
  {
    id: 'library-sources',
    label: 'Library sources',
    note: null,
    pro: false,
    aliases: ['source', 'local', 'iCloud', 'SMB', 'network', 'folder', 'storage', 'where', 'Audiobookshelf', 'ABS'],
    values: {
      ios: 'Local · iCloud · SMB · OneDrive · a BiblioFuse host · Audiobookshelf',
      macos: 'Local · iCloud · SMB / NAS',
      visionos: 'Local · iCloud · SMB · OneDrive · a BiblioFuse host',
      tvos: 'A BiblioFuse host only',
      android: 'Local · external folders · SMB · OneDrive · a BiblioFuse host · Audiobookshelf',
      androidtv: 'A BiblioFuse host only',
      windows: 'Local · iCloud · SMB / NAS',
      nas: 'Its own attached or network storage',
    },
    notes: { nas: 'Not iCloud' },
  },
  {
    id: 'icloud-bookshelf',
    label: 'iCloud bookshelf',
    note: 'Your library follows you between devices',
    pro: true,
    aliases: ['iCloud', 'sync', 'cross-device', 'cloud', 'bookshelf', 'between devices'],
    values: {
      ios: 'Cross-device sync',
      macos: 'Cross-device sync',
      visionos: 'Cross-device sync',
      tvos: null,
      android: null,
      androidtv: null,
      windows: 'Cross-device sync',
      nas: null,
    },
    notes: { tvos: 'No iCloud on Apple TV' },
  },
  {
    id: 'reader-features',
    label: 'Reader features',
    note: null,
    pro: false,
    aliases: ['peek zoom', 'auto-scroll', 'progress', 'ratings', 'tags', 'TTS', 'reader'],
    values: {
      ios: 'TTS · peek zoom · auto-scroll · progress · ratings · tags',
      macos: 'TTS · auto-scroll · progress · ratings · tags',
      visionos: 'TTS · auto-scroll · progress · ratings · tags',
      tvos: 'Auto-scroll · progress · ratings · tags',
      android: 'TTS · peek zoom · auto-scroll · progress · ratings · tags',
      androidtv: 'Auto-scroll · progress · ratings · tags',
      windows: 'TTS · auto-scroll · progress · ratings · tags',
      nas: 'Continuous scroll · progress · ratings · tags',
    },
    notes: { nas: 'No TTS or peek zoom' },
  },
  {
    id: 'interface-languages',
    label: 'Interface languages',
    note: null,
    pro: false,
    aliases: ['language', 'localisation', 'localization', 'i18n', 'translated'],
    values: {
      ios: '11 languages',
      macos: '11 languages',
      visionos: '11 languages',
      tvos: '11 languages',
      android: '12 languages',
      androidtv: '12 languages',
      windows: '11 languages',
      nas: '11 languages',
    },
    notes: { android: 'Adds German', androidtv: 'Adds German' },
  },
];

// Shorthand builders. No version argument by design — see the header: the release is
// derived from `since` via releaseFor(), so it cannot drift out of step with the date.
const s = (since, noteKey = null) => ({ status: 'shipped', since, noteKey });
const p = (since, noteKey) => ({ status: 'partial', since, noteKey });
const m = (since) => ({ status: 'merged', since, noteKey: null });
const na = { status: 'na', since: null, noteKey: null };

export const FEATURES = [
  {
    id: 'watch-library-browsing',
    group: 'libraries',
    label: 'Apple Watch library browsing',
    note: 'Browse libraries served by the paired iPhone',
    pro: false,
    aliases: ['watchOS', 'Watch', 'wrist', 'library', 'browse'],
    platforms: {
      ios: na, watchos: s('2026-10-28'), macos: na, visionos: na,
      tvos: na, android: na, androidtv: na, windows: na, nas: na,
    },
  },
  {
    id: 'watch-reading-controls',
    group: 'reading',
    label: 'Apple Watch controls for iPhone Read Aloud and an open comic',
    note: 'Speech playback and comic pages stay on iPhone',
    pro: false,
    aliases: ['watchOS', 'Watch', 'wrist', 'TTS', 'text to speech', 'comic remote'],
    platforms: {
      ios: na, watchos: s('2026-10-28'), macos: na, visionos: na,
      tvos: na, android: na, androidtv: na, windows: na, nas: na,
    },
  },
  // ── File formats ───────────────────────────────────────────────────────────
  // Added 2026-09-10. These three dimensions existed only in the 11-row "Compare apps"
  // table on /comicreader/ and were missing from the matrix entirely — CBR appeared
  // nowhere in it at all, despite format support being the first thing a prospective
  // buyer checks. The table has been reduced to an edition chooser, so the matrix is
  // now the single source for per-platform capability.
  {
    id: 'format-cbz-cbr',
    group: 'formats',
    label: 'CBZ, CBR, ZIP & RAR',
    note: null,
    pro: false,
    aliases: ['CBZ', 'CBR', 'RAR', 'ZIP', 'comic archive', 'comic book archive'],
    platforms: {
      ios: s('2026-05-01'), macos: s('2026-05-01'), visionos: s('2026-06-20'),
      tvos: s('2026-07-02'), android: s('2026-05-01'), androidtv: s('2026-07-10'),
      windows: s('2026-05-01'), nas: s('2026-06-01'),
    },
  },
  {
    id: 'format-epub-pdf-txt',
    group: 'formats',
    label: 'EPUB, PDF & TXT',
    note: null,
    pro: false,
    aliases: ['EPUB', 'PDF', 'TXT', 'ebook', 'plain text'],
    platforms: {
      ios: s('2026-05-01'), macos: s('2026-05-01'), visionos: s('2026-06-20'),
      tvos: na, android: s('2026-05-01'), androidtv: na,
      windows: s('2026-05-01'), nas: s('2026-08-10'),
    },
  },
  {
    id: 'icloud-bookshelf',
    group: 'libraries',
    label: 'iCloud bookshelf',
    note: 'Apple platforms only — the shelf and its metadata sync through your own iCloud.',
    // Pro since 2026-08-18. A free user sees a lock row in Locations instead of the
    // iCloud folder list — a whole-folder gate, like Mac streaming and OPDS. It replaced
    // a free "25 oldest books" cap, and the billing card's iCloud row now reads "—" for
    // free on iOS, Mac and visionOS. This said `pro: false` while the SPECS row for the
    // same id said `pro: true`, and both render on /features/, so the page badged one
    // iCloud row Pro and the other not. See bibliofuse_iosv2
    // docs/features/library-and-formats.md and LibraryView.isCloudFolderLocked.
    pro: true,
    aliases: ['iCloud', 'iCloud Drive', 'sync', 'bookshelf', 'Apple sync'],
    platforms: {
      ios: s('2026-05-14'), macos: s('2026-05-14'), visionos: s('2026-06-20'),
      tvos: na, android: na, androidtv: na, windows: na, nas: na,
    },
  },
  {
    id: 'ui-languages',
    group: 'input',
    label: 'Localised interface',
    note: '11 languages on Apple, Windows and the NAS browser reader.',
    pro: false,
    aliases: ['language', 'languages', 'localisation', 'localization', 'i18n', 'translated UI'],
    platforms: {
      ios: s('2026-06-05'), macos: s('2026-06-05'), visionos: s('2026-06-20'),
      tvos: p('2026-07-02', 'tvosPartialLocale'), android: s('2026-06-12'),
      androidtv: s('2026-10-05'), windows: s('2026-06-05'), nas: s('2026-07-26'),
    },
  },

  // ── Reading ────────────────────────────────────────────────────────────────
  {
    id: 'panel-navigation',
    group: 'reading',
    label: 'Panel Navigation',
    note: 'Follow one panel at a time in comic archives, comic EPUBs and supported PDFs.',
    pro: false,
    aliases: ['guided view', 'manga', 'PDF'],
    platforms: { ios: s('2026-11-04'), android: s('2026-11-07') },
  },
  {
    id: 'page-tone',
    group: 'reading',
    label: 'Page Tone',
    note: 'Adjust brightness, contrast, text darkness and grayscale per book for PDF and comic pages.',
    pro: true,
    aliases: ['contrast', 'brightness', 'grayscale', 'presets'],
    platforms: { ios: s('2026-11-04'), visionos: s('2026-11-04'), android: s('2026-11-07') },
  },
  {
    id: 'image-cleanup',
    group: 'reading',
    label: 'Image Cleanup',
    note: 'Reduce moiré and noise or sharpen comic archives and comic EPUBs. Includes Smooth Tones (AI).',
    pro: true,
    aliases: ['descreen', 'screentone', 'moire', 'sharpen'],
    platforms: { ios: s('2026-11-04'), visionos: s('2026-11-04'), android: s('2026-11-07') },
  },
  {
    id: 'txt-chapter-controls',
    group: 'reading',
    label: 'TXT chapter controls',
    note: 'Recognize headings in more languages and customize chapter labels and detection per book.',
    pro: false,
    aliases: ['plain text', 'contents', 'chapter detection'],
    platforms: {
      ios: s('2026-10-24'), macos: s('2026-11-14'), visionos: s('2026-11-12'),
      android: s('2026-10-24'), windows: s('2026-11-14'),
    },
  },
  {
    id: 'live-translation',
    group: 'reading',
    label: 'Live comic & manga translation',
    note: 'On-device PP-OCRv5, typeset back into the balloon',
    pro: true,
    aliases: ['OCR', 'translate', 'scanlation', 'raw manga', 'Japanese', 'Chinese', 'Korean', 'CJK', 'PP-OCR', 'offline translation', 'Apple Intelligence'],
    platforms: {
      ios: s('2026-08-28'),
      macos: na,
      visionos: na,
      tvos: na,
      android: s('2026-09-03'),
      androidtv: na,
      windows: na,
      nas: na,
    },
  },
  {
    id: 'translate-export-cbz',
    group: 'reading',
    label: 'Translate & Export CBZ',
    note: 'Save a fully translated copy of the archive',
    pro: true,
    aliases: ['export', 'save translation', 'translated copy', 'batch translate'],
    platforms: {
      ios: s('2026-08-28'),
      macos: na,
      visionos: na,
      tvos: na,
      android: s('2026-09-03'),
      androidtv: na,
      windows: na,
      nas: na,
    },
  },
  {
    id: 'page-curl',
    group: 'reading',
    label: 'Page curl page turns',
    note: 'Comics, PDF and text, on tap or swipe',
    pro: true,
    aliases: ['curl', 'page flip', 'page turn animation', 'System Curl', 'realistic page turn'],
    platforms: {
      ios: s('2026-08-14'),
      macos: na,
      visionos: na,
      tvos: na,
      android: s('2026-08-21'),
      androidtv: na,
      windows: na,
      nas: na,
    },
  },
  {
    id: 'dual-page-spreads',
    group: 'reading',
    label: 'Dual-page spreads',
    note: 'Landscape tablet or unfolded iPhone Duo, like an open book',
    pro: false,
    aliases: ['spreads', 'two page', 'two-up', 'side by side', 'landscape', 'tablet', 'iPad', 'double page', 'iPhone Duo', 'foldable'],
    platforms: {
      ios: s('2026-08-21'),
      macos: na,
      visionos: s('2026-10-11'),
      tvos: na,
      android: s('2026-08-21'),
      androidtv: na,
      windows: na,
      nas: na,
    },
  },
  {
    id: 'vertical-japanese',
    group: 'reading',
    label: 'Vertical Japanese / vertical EPUB',
    note: 'Proper tategaki rendering and routing',
    pro: false,
    aliases: ['tategaki', 'vertical text', 'vertical writing', 'vertical-rl', 'writing mode', 'Japanese novel', 'light novel', 'ruby'],
    platforms: {
      ios: s('2026-08-09'),
      macos: s('2026-08-10'),
      visionos: s('2026-08-10'),
      tvos: na,
      android: s('2026-08-11'),
      androidtv: na,
      windows: s('2026-08-10'),
      nas: s('2026-08-10'),
    },
  },
  {
    id: 'epub-comic',
    group: 'reading',
    label: 'EPUB comic support',
    note: 'Image-spine and fixed-layout EPUBs',
    pro: false,
    aliases: ['image spine', 'fixed layout', 'comic EPUB', 'manga EPUB', 'pre-paginated'],
    platforms: {
      ios: s('2026-08-08'),
      macos: s('2026-08-08'),
      visionos: s('2026-08-08'),
      tvos: s('2026-08-08'),
      android: s('2026-08-11'),
      androidtv: na,
      windows: s('2026-08-10'),
      nas: s('2026-08-10'),
    },
  },
  {
    id: 'find-in-book',
    group: 'reading',
    label: 'Find in Book / whole-book search',
    note: null,
    pro: false,
    aliases: ['search', 'text search', 'full text search', 'find', 'search inside', 'TXT search'],
    platforms: {
      ios: s('2026-08-13'),
      macos: na,
      visionos: s('2026-10-11'),
      tvos: na,
      android: s('2026-08-13'),
      androidtv: na,
      windows: na,
      nas: na,
    },
  },
  {
    id: 'reading-direction',
    group: 'reading',
    label: 'Reading-direction switch',
    note: 'Mirrors page, slider and controls; auto-set from metadata',
    pro: false,
    aliases: ['RTL', 'LTR', 'right to left', 'left to right', 'manga direction', 'binding', 'mirror', 'Japanese order'],
    platforms: {
      ios: s('2026-08-13'),
      macos: na,
      visionos: na,
      tvos: na,
      android: s('2026-08-12'),
      androidtv: na,
      windows: na,
      nas: na,
    },
  },
  {
    id: 'continuous-page-turn',
    group: 'reading',
    label: 'Continuous-mode & page-turn rewrite',
    note: 'Section scrolling for comics, PDF, EPUB and text; turns land where you expect',
    pro: false,
    aliases: ['continuous', 'webtoon', 'long strip', 'scroll', 'fit width', 'auto-scroll', 'page down', 'vertical scroll'],
    platforms: {
      ios: s('2026-09-01'),
      macos: s('2026-09-01'),
      visionos: s('2026-09-01'),
      tvos: na,
      android: s('2026-08-13'),
      androidtv: na,
      windows: s('2026-09-07'),
      nas: s('2026-09-02'),
    },
  },

  {
    id: 'page-browser',
    group: 'reading',
    label: 'Page Browser',
    note: 'A thumbnail grid of every page in comics and PDF',
    pro: false,
    aliases: ['thumbnails', 'page grid', 'page overview', 'jump to page', 'minimap', 'scrubber'],
    platforms: {
      ios: s('2026-09-13'),
      macos: na,
      visionos: s('2026-10-11'),
      tvos: na,
      android: s('2026-10-09'),
      androidtv: na,
      windows: na,
      nas: na,
    },
  },
  {
    id: 'fit-modes',
    group: 'reading',
    label: 'Fit Content, Fit Height & Actual Size',
    note: 'Plus margin cropping for comics and scan clean-up for PDF',
    pro: false,
    aliases: ['fit', 'fit width', 'fit page', 'zoom', 'crop', 'crop margins', 'auto crop', 'contrast', 'grayscale', 'scan'],
    platforms: {
      ios: s('2026-09-12'),
      macos: na,
      visionos: s('2026-10-11'),
      tvos: na,
      android: p('2026-11-07', 'comicFitOnly'),
      androidtv: na,
      windows: na,
      nas: na,
    },
  },
  {
    id: 'e-ink',
    group: 'reading',
    label: 'E-ink display mode',
    note: 'A reader tuned for e-ink screens',
    pro: false,
    aliases: ['e-ink', 'eink', 'e-paper', 'Boox', 'Onyx', 'e-reader', 'monochrome'],
    platforms: {
      ios: na,
      macos: na,
      visionos: na,
      tvos: na,
      android: s('2026-09-13'),
      androidtv: na,
      windows: na,
      nas: na,
    },
  },

  // ── Libraries & servers ────────────────────────────────────────────────────
  {
    id: 'smb-onedrive',
    group: 'libraries',
    label: 'Direct SMB & OneDrive libraries',
    note: 'Browse SMB and OneDrive folders for ebooks, comics and audio. Reading data and audio progress sync beside the files through sidecars.',
    pro: true,
    aliases: ['network share', 'cloud storage', 'sidecar', 'SMB audio', 'OneDrive audio', 'audio progress'],
    platforms: { ios: s('2026-11-04'), visionos: s('2026-11-12'), android: s('2026-11-11') },
  },
  {
    id: 'folder-download-sync',
    group: 'libraries',
    label: 'Folder downloads & Downloaded filter',
    note: 'Download and sync folders, browse Downloads by folder and filter for offline copies.',
    pro: true,
    aliases: ['download and sync', 'batch', 'offline'],
    platforms: { ios: s('2026-11-04'), android: s('2026-11-11') },
  },
  {
    id: 'library-fast-scroll',
    group: 'libraries',
    label: 'Library fast scroll',
    note: 'Drag the scroll handle to move through large libraries across content sources, with a Go to Top button.',
    pro: false,
    aliases: ['scrollbar', 'shelf', 'go to top', 'top'],
    platforms: { ios: s('2026-11-05'), android: s('2026-11-07') },
  },
  {
    id: 'calibre-qr-password',
    group: 'libraries',
    label: 'Calibre password import by QR',
    note: 'Scan a BiblioFuse server QR code to import Calibre login details.',
    pro: true,
    aliases: ['server setup', 'credentials', 'sign-in'],
    platforms: { ios: s('2026-11-02'), android: s('2026-11-02') },
  },
  {
    id: 'catalog-recent',
    group: 'libraries',
    label: 'Recent across catalog servers',
    note: 'See reading activity from configured catalog servers together in Recent.',
    pro: true,
    aliases: ['continue reading', 'on deck', 'keep reading'],
    platforms: { ios: s('2026-10-24'), android: s('2026-11-02') },
  },
  {
    id: 'komga-kavita-native',
    group: 'libraries',
    label: 'Native Komga & Kavita API',
    note: 'Series detail, tag chips, badges, server-side sort/search',
    pro: true,
    aliases: ['Komga', 'Kavita', 'self-hosted', 'remote library', 'catalog', 'server', 'collections', 'reading lists', 'want to read'],
    platforms: {
      ios: s('2026-08-06'),
      macos: na,
      visionos: s('2026-08-11'),
      tvos: na,
      android: s('2026-08-12'),
      androidtv: na,
      windows: na,
      nas: na,
    },
  },
  {
    id: 'opds',
    group: 'libraries',
    label: 'OPDS 1.x + OPDS-PSE streaming',
    note: 'Comics and audio in the Library and Audio tabs; catalogs split by tab. OPDS 2.0 is not supported.',
    pro: true,
    aliases: ['OPDS', 'PSE', 'page streaming', 'Calibre-Web', 'Calibre', 'COPS', 'Ubooquity', 'catalog feed', 'Atom', 'OPDS audio', 'M4B', 'demo catalog'],
    platforms: {
      ios: s('2026-08-04'),
      macos: na,
      visionos: s('2026-08-05'),
      tvos: na,
      android: s('2026-08-10'),
      androidtv: na,
      windows: na,
      nas: na,
    },
  },
  {
    id: 'calibre-sync',
    group: 'sync',
    label: 'Calibre Content Server sync',
    note: 'Sync supported progress, bookmarks, highlights and notes. Support varies by format and location mapping.',
    pro: true,
    aliases: ['calibre api', 'reading position', 'annotations'],
    platforms: { ios: s('2026-10-28'), visionos: s('2026-10-28'), android: s('2026-10-24') },
  },
  {
    id: 'managed-offline-sync',
    group: 'sync',
    label: 'Two-way sync for managed downloads',
    note: 'Sync supported offline edits with Kavita, Komga, Calibre and BiblioFuse Host after reconnecting.',
    pro: false,
    aliases: ['managed downloads', 'offline', 'sync now'],
    platforms: { ios: s('2026-11-01'), android: s('2026-11-07') },
  },
  {
    id: 'kavita-sync',
    group: 'sync',
    label: 'Kavita position, bookmark & annotation (highlight/note) sync',
    // Position and bookmark sync date from 2026-08-13; EPUB highlight and note sync
    // followed in iOS 2.1.14 and Android 2.0.16. One row, so `since` is the earlier date.
    note: 'Position and bookmarks for comics, EPUB and PDF; highlights and notes for EPUB',
    pro: true,
    aliases: ['bookmark', 'resume', 'reading position', 'progress sync', 'continue reading', 'cross-device', 'annotation', 'annotations', 'highlight', 'highlights', 'note', 'notes'],
    platforms: {
      ios: s('2026-08-13'),
      macos: na,
      visionos: s('2026-10-13'),
      tvos: na,
      android: s('2026-08-13'),
      androidtv: na,
      windows: na,
      nas: na,
    },
  },
  // ── Added 2026-10-14: reader annotations and the shared-state work of Sept–Oct ──
  // Sources: bibliofuse_iosv2 docs/features/reader-annotations.md and
  // reader-bookmarks.md, bibliofuse-android-native docs/features/reader-annotations.md,
  // bibliofuse-windows docs/features/streaming-to-ios.md and readers.md, bibliofuse-nas
  // docs/features/web-reader.md and native-streaming.md.
  {
    id: 'highlights-notes',
    group: 'sync',
    label: 'Highlights & notes',
    note: 'Text highlights in EPUB, TXT and PDF; page and region notes on comics. One searchable list.',
    pro: false,
    aliases: ['annotation', 'annotations', 'highlight', 'highlighter', 'note', 'notes', 'markup', 'region note', 'page note', 'underline'],
    platforms: {
      ios: s('2026-09-12'),
      macos: s('2026-09-13'),
      visionos: s('2026-10-11'),
      tvos: na,
      android: s('2026-10-05'),
      androidtv: na,
      windows: s('2026-10-09'),
      nas: s('2026-10-06'),
    },
  },
  {
    id: 'host-sync',
    group: 'sync',
    label: 'Host sync: position, bookmarks, highlights & notes',
    note: 'One shared state per book for every device streaming from the same BiblioFuse host — CBZ, CBR, PDF, EPUB and TXT',
    pro: true,
    aliases: ['sync', 'cross-device', 'resume', 'reading position', 'bookmark', 'annotation', 'highlight', 'note', 'host', 'NAS', 'Mac', 'PC', 'continue reading'],
    platforms: {
      ios: s('2026-10-08'),
      macos: s('2026-10-08'),
      visionos: s('2026-10-11'),
      tvos: s('2026-10-11'),
      android: s('2026-10-08'),
      androidtv: na,
      windows: s('2026-10-09'),
      nas: s('2026-10-08'),
    },
  },
  {
    id: 'icloud-sync',
    group: 'sync',
    label: 'iCloud books: position & bookmark sync',
    note: 'Books in your own iCloud Drive resume at the exact place on your other Apple devices',
    pro: true,
    aliases: ['iCloud', 'iCloud Drive', 'sync', 'resume', 'cross-device', 'bookmark', 'reading position', 'Apple'],
    platforms: {
      ios: s('2026-10-08'),
      macos: s('2026-10-08'),
      visionos: s('2026-10-11'),
      tvos: na,
      android: na,
      androidtv: na,
      windows: na,
      nas: na,
    },
  },
  {
    id: 'folder-as-library',
    group: 'libraries',
    label: 'Folder-as-library browse',
    note: 'Kavita-style series detail, Volume/Chapter tabs',
    pro: false,
    aliases: ['folder', 'scan in place', 'no import', 'series detail', 'volume', 'chapter', 'SMB', 'network folder', 'browse'],
    platforms: {
      ios: s('2026-08-19'),
      macos: s('2026-08-18'),
      visionos: s('2026-08-19'),
      tvos: na,
      android: s('2026-07-16'),
      androidtv: na,
      windows: s('2026-08-19'),
      nas: s('2026-08-18'),
    },
  },
  {
    id: 'managed-downloads',
    group: 'libraries',
    label: 'Managed downloads & progress sync',
    note: 'Plus a download-cache manager',
    pro: false,
    aliases: ['download', 'offline', 'cache', 'storage', 'download manager', 'save for offline'],
    platforms: {
      ios: s('2026-08-08'),
      macos: na,
      visionos: s('2026-08-03'),
      tvos: na,
      android: s('2026-08-12'),
      androidtv: na,
      windows: na,
      nas: na,
    },
  },

  // ── Streaming from your own machine ────────────────────────────────────────
  {
    id: 'host-incremental-stream',
    group: 'streaming',
    label: 'BiblioFuse host: streams your own library',
    note: 'Vector PDF pages, comic EPUB pages, lazy reflowable EPUB',
    // Pro at the product level, not in the server binary: MacStreamingServer has no
    // isPro check and the NAS server is free to run, but the only thing that consumes
    // this stream — the reading app — requires Pro, so "stream between your devices"
    // is a Pro capability end to end. Flagged 2026-09-09 by product decision.
    //
    // Known imprecision: `pro` is per row, and NAS is the one column where hosting
    // pays off without Pro, because its browser reader is free. If that distinction
    // starts mattering, the flag needs to move per cell rather than per feature.
    pro: true,
    aliases: ['host', 'server', 'serve', 'stream PDF', 'stream EPUB', 'incremental', 'page serving', 'range requests'],
    platforms: {
      ios: na,
      macos: s('2026-08-05'),
      visionos: na,
      tvos: na,
      android: na,
      androidtv: na,
      windows: s('2026-08-10'),
      nas: s('2026-08-10'),
    },
  },
  {
    id: 'client-reads-host',
    group: 'streaming',
    label: 'BiblioFuse app: reads from your host',
    note: 'Bonjour discovery over pinned HTTPS',
    pro: true,
    aliases: ['Bonjour', 'discovery', 'pinned HTTPS', 'LAN', 'stream from Mac', 'stream from PC', 'stream from NAS', 'mDNS'],
    platforms: {
      ios: s('2026-05-12'),
      macos: s('2026-05-12'),
      visionos: s('2026-07-11'),
      tvos: s('2026-07-15'),
      android: s('2026-07-15'),
      androidtv: s('2026-07-22'),
      windows: na,
      nas: na,
    },
  },
  {
    id: 'connection-routes',
    group: 'streaming',
    label: 'Connection routes',
    note: 'iCloud + Tailscale · Local Wi-Fi · manual Tailscale',
    pro: true,
    aliases: ['Tailscale', 'iCloud', 'Wi-Fi', 'remote access', 'VPN', 'outside home', 'away from home', 'connection mode'],
    platforms: {
      ios: s('2026-07-17'),
      macos: s('2026-07-17'),
      visionos: s('2026-07-17'),
      tvos: p('2026-07-17', 'lanOnlyTvos'),
      android: p('2026-07-15', 'noICloudRoute'),
      androidtv: p('2026-07-22', 'lanOnly'),
      windows: s('2026-07-18'),
      nas: s('2026-08-07', 'tailscaleServe'),
    },
  },

  // ── Input & platform ──────────────────────────────────────────────────────
  {
    id: 'controller',
    group: 'input',
    label: 'Game controller + custom bindings',
    note: null,
    pro: false,
    aliases: ['gamepad', 'controller', 'Xbox', 'PlayStation', 'DualSense', 'joystick', 'bindings', 'remap', '8BitDo'],
    platforms: {
      ios: s('2026-07-16'),
      macos: s('2026-07-17'),
      visionos: s('2026-07-17'),
      tvos: s('2026-07-17'),
      android: s('2026-07-26'),
      androidtv: s('2026-07-26'),
      windows: s('2026-07-28'),
      nas: na,
    },
  },
  {
    id: 'keyboard-shortcuts',
    group: 'input',
    label: 'Reader keyboard shortcuts',
    note: null,
    pro: false,
    aliases: ['keyboard', 'hotkeys', 'shortcuts', 'space bar', 'arrow keys', 'Bluetooth keyboard'],
    platforms: {
      ios: s('2026-07-27'),
      macos: s('2026-07-27'),
      visionos: s('2026-07-28'),
      tvos: na,
      android: s('2026-07-27'),
      androidtv: na,
      windows: s('2026-07-28'),
      nas: na,
    },
  },
  {
    id: 'look-to-scroll',
    group: 'input',
    label: 'Look to Scroll',
    note: 'Gaze-driven edge scrolling',
    pro: false,
    aliases: ['gaze', 'eye tracking', 'eyes', 'Vision Pro', 'spatial', 'hands free', 'edge scroll'],
    platforms: {
      ios: na,
      macos: na,
      visionos: s('2026-07-18'),
      tvos: na,
      android: na,
      androidtv: na,
      windows: na,
      nas: na,
    },
  },
  // ── Backfilled 2026-09-09: features predating the July harvest window ─────
  // Dates are first-add or porting commits in each platform's own repository.
  {
    id: 'text-to-speech',
    group: 'reading',
    label: 'Text-to-speech reader',
    note: 'Sentence highlighting, lock-screen controls, sleep timer',
    pro: false,
    aliases: ['TTS', 'read aloud', 'audio', 'speech', 'voice', 'listen', 'narration', 'audiobook', 'Now Playing', 'sleep timer'],
    platforms: {
      ios: s('2026-06-24'),
      macos: s('2026-06-23'),
      visionos: s('2026-07-11'),
      tvos: na,
      android: s('2026-07-21'),
      androidtv: na,
      windows: s('2026-06-08'),
      nas: na,
    },
  },
  {
    id: 'reading-progress-restore',
    group: 'reading',
    label: 'Resume where you left off',
    note: 'Paged and continuous, across archives, PDF and text',
    pro: false,
    aliases: ['resume', 'progress', 'last page', 'continue', 'bookmark position', 'auto-resume', 'remember page'],
    platforms: {
      ios: s('2026-05-26'),
      macos: s('2026-05-26'),
      visionos: s('2026-07-11'),
      tvos: s('2026-07-15'),
      android: s('2026-07-15'),
      androidtv: s('2026-07-22'),
      windows: s('2026-06-08'),
      nas: s('2026-07-19'),
    },
  },
  {
    id: 'export-tools',
    group: 'libraries',
    label: 'Batch & merge export',
    note: 'Combine or convert archives to CBZ and EPUB',
    pro: true,
    aliases: ['export', 'batch', 'merge', 'combine', 'convert', 'CBZ', 'EPUB', 'tools', 'queue', 'bulk'],
    platforms: {
      ios: s('2026-05-10'),
      macos: s('2026-05-11'),
      visionos: s('2026-07-11'),
      tvos: na,
      android: s('2026-07-21'),
      androidtv: na,
      windows: s('2026-06-08'),
      nas: na,
    },
  },
  {
    id: 'bulk-metadata-editing',
    group: 'libraries',
    label: 'Bulk ratings & tags',
    note: 'Multi-select, then edit metadata in one pass',
    pro: false,
    aliases: ['bulk', 'multi-select', 'batch edit', 'tags', 'rating', 'stars', 'metadata', 'select all'],
    platforms: {
      ios: s('2026-06-30'),
      macos: s('2026-06-30'),
      visionos: s('2026-07-11'),
      tvos: na,
      android: s('2026-07-15'),
      androidtv: na,
      windows: s('2026-06-30'),
      nas: na,
    },
  },
  {
    id: 'remote-annotations',
    group: 'streaming',
    label: 'Edit and save streamed books',
    note: 'Change tags and rating on the host, or save a copy locally',
    pro: true,
    aliases: ['annotations', 'tags', 'rating', 'save to library', 'download from host', 'writeback', 'edit remote'],
    platforms: {
      ios: s('2026-06-29'),
      macos: s('2026-06-29'),
      visionos: s('2026-07-11'),
      tvos: na,
      android: s('2026-07-15'),
      androidtv: na,
      windows: na,
      nas: na,
    },
  },
  {
    id: 'iphone-duo',
    group: 'input',
    label: 'iPhone Duo support',
    note: 'Keeps your place across a fold, two-page spreads when open, a library grid per screen',
    pro: false,
    aliases: ['iPhone Duo', 'Duo', 'foldable', 'fold', 'unfold', 'hinge', 'folding iPhone'],
    platforms: {
      ios: s('2026-10-12'),
      macos: na,
      visionos: na,
      tvos: na,
      android: na,
      androidtv: na,
      windows: na,
      nas: na,
    },
  },
  {
    id: 'app-lock',
    group: 'input',
    label: 'App lock',
    note: 'PIN gate on the library',
    pro: false,
    aliases: ['PIN', 'passcode', 'lock', 'privacy', 'private', 'hide', 'password'],
    platforms: {
      ios: na,
      macos: na,
      visionos: na,
      tvos: s('2026-07-15'),
      android: na,
      androidtv: s('2026-07-22'),
      windows: na,
      nas: na,
    },
  },
  {
    id: 'spatial-library',
    group: 'input',
    label: 'Spatial library',
    note: 'Browse shelves placed in the room around you',
    pro: false,
    aliases: ['spatial', 'immersive', 'room', 'shelf', '3D', 'Vision Pro', 'volumetric'],
    platforms: {
      ios: na,
      macos: na,
      visionos: s('2026-07-13'),
      tvos: na,
      android: na,
      androidtv: na,
      windows: na,
      nas: na,
    },
  },
  // ── Added 2026-12-08: book-menu file actions and other work since mid-November ──
  // Sources: bibliofuse_iosv2 docs/features/export-tools.md ("Single-book Analyze and
  // Replace") and docs/delete-books-cross-platform-spec.md, plus each repo's release notes.
  {
    id: 'compress-single-book',
    group: 'libraries',
    label: 'Analyze & compress one book',
    note: 'Estimate the saving, then replace a CBZ, ZIP or EPUB or save a smaller copy. OneDrive books are saved as a copy.',
    pro: false,
    aliases: ['compress', 'compression', 'shrink', 'storage', 'file size', 'save space', 'optimize', 'WebP', 'replace original'],
    platforms: {
      ios: s('2026-12-08'), macos: s('2026-12-08'), visionos: s('2026-12-08'),
      android: s('2026-12-08'), windows: s('2026-12-08'),
    },
  },
  {
    id: 'delete-books',
    group: 'libraries',
    label: 'Delete book files from the library',
    note: 'One confirmation, then the real file is removed. Hidden until you turn off “Hide delete options”.',
    pro: false,
    aliases: ['delete', 'remove', 'trash', 'recycle bin', 'free space', 'long press', 'context menu'],
    platforms: {
      ios: s('2026-12-08'), macos: s('2026-12-08'), visionos: s('2026-12-08'),
      android: s('2026-12-08'), windows: s('2026-12-08'), nas: s('2026-12-08'),
    },
  },
  {
    id: 'rename-books',
    group: 'libraries',
    label: 'Rename books',
    note: 'Rename local, iCloud, SMB and OneDrive books from the book menu.',
    pro: false,
    aliases: ['rename', 'title', 'file name', 'long press', 'context menu'],
    platforms: {
      ios: s('2026-05-10'), macos: s('2026-12-09'), visionos: s('2026-12-09'),
      android: p('2026-10-05', 'renameTitleOnly'), windows: m('2026-12-09'),
    },
  },
  {
    id: 'host-file-actions',
    group: 'streaming',
    label: 'Compress & delete books on your host',
    note: 'The Mac, PC or NAS that holds the book does the work when a paired app asks.',
    pro: true,
    aliases: ['host', 'server', 'NAS', 'Mac', 'PC', 'compress on host', 'delete on host', 'remote'],
    platforms: {
      macos: s('2026-12-08'), windows: s('2026-12-08'), nas: s('2026-12-08'),
    },
  },
  {
    id: 'catalog-search',
    group: 'libraries',
    label: 'Whole-catalog server search',
    note: 'Search an entire Calibre or other OPDS library, even from inside a folder.',
    pro: true,
    aliases: ['search', 'Calibre', 'OPDS', 'catalog', 'server search'],
    platforms: {
      ios: s('2026-11-23'), visionos: s('2026-12-01'), android: s('2026-11-23'),
    },
  },
  {
    id: 'animated-pages',
    group: 'reading',
    label: 'Animated comic pages',
    note: 'GIF, APNG and WebP pages play in CBZ, CBR and comic EPUB.',
    pro: false,
    aliases: ['GIF', 'APNG', 'WebP', 'animation', 'animated'],
    platforms: {
      ios: s('2026-11-12'), macos: s('2026-11-12'), visionos: s('2026-11-12'),
      android: s('2026-11-13'), windows: s('2026-11-12'),
    },
  },
  {
    id: 'tts-skip-rules',
    group: 'reading',
    label: 'Read Aloud skip rules',
    note: 'Choose what the voice skips, such as links, page numbers and footnotes.',
    pro: false,
    aliases: ['TTS', 'text to speech', 'skip', 'footnotes', 'furigana', 'read aloud'],
    platforms: {
      ios: s('2026-10-27'), visionos: s('2026-11-12'), android: s('2026-11-02'), windows: s('2026-11-12'),
    },
  },
  {
    id: 'home-dashboard',
    group: 'libraries',
    label: 'Home dashboard',
    note: 'Continue reading, continue listening, recently modified books, recent highlights and progress for the bookshelf you pick. This device is free; other bookshelves need Pro.',
    pro: false,
    aliases: ['home', 'dashboard', 'continue reading', 'continue listening', 'resume', 'history', 'recent', 'progress', 'bookshelf', 'start screen', 'audio shelves'],
    platforms: {
      ios: s('2026-12-11'), android: s('2026-12-11'),
    },
  },
  {
    id: 'kavita-reading-stats',
    group: 'sync',
    label: 'Kavita reading stats on Home',
    note: 'Your Kavita reading activity and yearly stats, shown on Home.',
    pro: true,
    aliases: ['Kavita', 'stats', 'statistics', 'heatmap', 'reading activity', 'yearly', 'home'],
    platforms: {
      ios: s('2026-12-11'), android: s('2026-12-11'),
    },
  },
  {
    id: 'copy-to-remote',
    group: 'libraries',
    label: 'Copy books to SMB, OneDrive or a host',
    note: 'Copy books from this device to an SMB folder, OneDrive or a BiblioFuse host. Interrupted copies resume. A host needs its latest app to receive them.',
    pro: true,
    aliases: ['copy', 'upload', 'send', 'transfer', 'move books', 'SMB', 'OneDrive', 'NAS', 'host', 'resume copy', 'long press'],
    platforms: {
      ios: s('2026-12-09'), visionos: s('2026-12-09'), android: s('2026-12-09'),
      macos: s('2026-12-09'), windows: m('2026-12-09'), nas: s('2026-12-09'),
    },
  },
  {
    id: 'host-rename',
    group: 'streaming',
    label: 'Rename books on your host',
    note: 'Rename a book on the Mac, PC or NAS that holds it, from a paired app. Needs the latest host app.',
    pro: true,
    aliases: ['rename', 'host', 'server', 'NAS', 'Mac', 'PC', 'file name', 'remote', 'paired'],
    platforms: {
      ios: s('2026-12-09'), visionos: s('2026-12-09'), android: s('2026-12-09'),
      macos: s('2026-12-09'), windows: m('2026-12-09'), nas: s('2026-12-09'),
    },
  },
  {
    id: 'convert-to-epub',
    group: 'libraries',
    label: 'Convert comics to EPUB',
    note: 'Turn PDF, CBZ, ZIP, CBR and RAR comics into EPUB 2 or EPUB 3.',
    pro: true,
    aliases: ['convert', 'conversion', 'EPUB 2', 'EPUB 3', 'PDF to EPUB', 'CBZ to EPUB', 'CBR', 'RAR', 'tools', 'fixed layout'],
    platforms: {
      ios: s('2026-12-09'), macos: s('2026-12-09'), visionos: s('2026-12-09'),
      android: s('2026-12-09'), windows: m('2026-12-09'),
    },
  },
  // ── Audio & current releases (2026-12-17) ──────────────────────────────────
  {
    id: 'audio-tab-player',
    group: 'reading',
    label: 'Audio tab & audiobook player',
    note: 'Dedicated Audio tab with local, iCloud, SMB, OneDrive, OPDS and Audiobookshelf playback: chapters, speed, sleep timer, smart rewind, offline copies and a floating now-playing player.',
    pro: false,
    aliases: ['audiobook', 'audio tab', 'listen', 'player', 'smart rewind', 'sleep timer', 'now playing', 'mini player', 'offline audio', 'M4B'],
    platforms: { ios: s('2026-12-13'), android: s('2026-12-13') },
  },
  {
    id: 'format-audio',
    group: 'formats',
    label: 'Audiobook & audio formats',
    note: 'M4B, MP3, M4A, AAC, FLAC, WAV and Opus; iOS adds AIFF and CAF, Android adds OGG, MKA and AMR. OGG Vorbis is not indexed on iOS.',
    pro: false,
    aliases: ['M4B', 'MP3', 'M4A', 'AAC', 'FLAC', 'WAV', 'AIFF', 'CAF', 'Opus', 'OGG', 'MKA', 'AMR', 'audio format'],
    platforms: { ios: s('2026-12-13'), android: s('2026-12-13') },
  },
  {
    id: 'audiobookshelf',
    group: 'libraries',
    label: 'Audiobookshelf server',
    note: 'Connect an Audiobookshelf server to browse libraries, series, collections and playlists, stream with progress sync, chapters, speed, sleep timer, smart rewind and offline downloads.',
    pro: true,
    aliases: ['Audiobookshelf', 'ABS', 'self-hosted audiobooks', 'audiobook server', 'collections', 'playlists'],
    platforms: { ios: s('2026-12-13'), android: s('2026-12-14') },
  },
  {
    id: 'smb-audio-streaming',
    group: 'streaming',
    label: 'Stream SMB & OneDrive audio',
    note: 'Stream audio directly from Pro SMB and OneDrive folders, with next-track buffering, seekable SMB reads and per-track progress sidecars shared between iOS and Android.',
    pro: true,
    aliases: ['SMB audio', 'OneDrive audio', 'stream audiobook', 'next track', 'audio progress', 'folder sequence'],
    platforms: { ios: s('2026-12-16'), android: s('2026-12-16') },
  },
  {
    id: 'opds-audio',
    group: 'libraries',
    label: 'OPDS audio',
    note: 'Audio-only OPDS publications play in the Audio tab while mixed publications appear in both tabs. Catalogs split by tab; the demo catalog is free, other catalogs need Pro.',
    pro: true,
    aliases: ['OPDS audio', 'audio catalog', 'M4B', 'stream audiobook', 'demo catalog'],
    platforms: { ios: s('2026-12-15'), android: s('2026-12-15') },
  },
  {
    id: 'audio-lists',
    group: 'reading',
    label: 'Audio playlists & collections',
    note: 'Source-scoped playlists and collections for local, iCloud, SMB and OneDrive audio, with sidecar sync for connected folders. Local-device lists stay on the device.',
    pro: false,
    aliases: ['playlist', 'collection', 'audio list', 'queue', 'favorites'],
    platforms: { ios: s('2026-12-17'), android: s('2026-12-17') },
  },
  {
    id: 'abs-lists',
    group: 'libraries',
    label: 'Audiobookshelf playlists & collections',
    note: 'Browse server playlists and collections, and add or remove books from them.',
    pro: true,
    aliases: ['ABS playlists', 'ABS collections', 'Audiobookshelf playlist', 'Audiobookshelf collection', 'list'],
    platforms: { ios: s('2026-12-13'), android: s('2026-12-14') },
  },
  {
    id: 'audio-playback-modes',
    group: 'reading',
    label: 'Track-end playback modes',
    note: 'Choose auto next, repeat folder, repeat track or stop after track for local, iCloud, SMB and OneDrive folder and playlist queues.',
    pro: false,
    aliases: ['repeat', 'loop', 'auto next', 'stop after track', 'folder sequence', 'playlist queue'],
    platforms: { ios: s('2026-12-16'), android: s('2026-12-17') },
  },
  {
    id: 'listening-stats',
    group: 'reading',
    label: 'Audiobookshelf listening stats',
    note: 'Listening activity heatmap, listened time, active days, longest streak and interests by author, narrator and genre.',
    pro: true,
    aliases: ['listening stats', 'ABS stats', 'heatmap', 'streak', 'interests', 'yearly stats'],
    platforms: { ios: s('2026-12-13'), android: s('2026-12-14') },
  },
  {
    id: 'consumption-stats',
    group: 'sync',
    label: 'Reading & listening stats per source',
    note: 'Per-source activity for local, iCloud (iOS), SMB, OneDrive and BiblioFuse host ebook sources: time read, pages read, listening time, heatmaps and streaks, synced across devices.',
    pro: false,
    aliases: ['reading stats', 'consumption stats', 'time read', 'pages read', 'listening time', 'heatmap', 'sidecar', 'statistics', 'listening stats'],
    platforms: { ios: s('2026-12-17'), android: s('2026-12-17'), macos: m('2026-12-17'), windows: m('2026-12-17'), nas: m('2026-12-17') },
  },
  {
    id: 'premium-themes',
    group: 'input',
    label: 'Pro app themes',
    note: 'Six Pro themes — Parchment, Nocturne, Ocean Glass, Sage Clay, Amber Keys and Dusk Neon — restyle the tab bar, Home shelf, covers and stats. Standard stays free.',
    pro: true,
    aliases: ['theme', 'premium theme', 'Parchment', 'Nocturne', 'Ocean Glass', 'Sage Clay', 'Amber Keys', 'Dusk Neon', 'appearance'],
    platforms: { ios: s('2026-12-14'), android: s('2026-12-14') },
  },
  {
    id: 'reader-look',
    group: 'reading',
    label: 'Reader Look: colours, fonts & layout',
    note: 'Page colours (Auto, Light, Sepia, Dark free; Pro presets and custom slots), fonts including CJK faces, margins, alignment, hyphenation and page-coloured reader bars.',
    pro: false,
    aliases: ['page colour', 'page color', 'font', 'typography', 'CJK', 'hyphenation', 'margins', 'custom colour', 'Look'],
    platforms: { ios: s('2026-12-14'), android: s('2026-12-14') },
  },
  {
    id: 'demo-catalog',
    group: 'libraries',
    label: 'Free demo catalog',
    note: 'Official BiblioFuse OPDS demo catalog with CBZ, EPUB and M4B samples, free without Pro from onboarding, Settings and Locations.',
    pro: false,
    aliases: ['demo', 'try', 'sample', 'onboarding', 'official catalog', 'M4B'],
    platforms: { ios: s('2026-12-15'), android: s('2026-12-15') },
  },
  {
    id: 'themed-covers',
    group: 'reading',
    label: 'Generated covers for coverless books',
    note: 'Themed cover art for books and audio files without cover images.',
    pro: false,
    aliases: ['cover', 'placeholder cover', 'themed cover', 'fallback cover'],
    platforms: { ios: s('2026-12-15'), android: s('2026-12-15') },
  },
  {
    id: 'rebuild-thumbnails',
    group: 'libraries',
    label: 'Rebuild folder thumbnails',
    note: 'Clear cached folder thumbnails and rebuild covers, including recursive four-cover folder mosaics.',
    pro: false,
    aliases: ['thumbnail', 'folder cover', 'mosaic', 'cache'],
    platforms: { ios: s('2026-12-15'), android: s('2026-12-15') },
  },
  {
    id: 'audio-playlist-playback',
    group: 'reading',
    label: 'Sequential playlist playback',
    note: 'Local, iCloud, SMB and OneDrive playlists play as one flattened queue from the tapped entry; repeat folder wraps the playlist and collections play only the selected entry.',
    pro: false,
    aliases: ['playlist', 'queue', 'sequential', 'continue', 'play all', 'playlist playback'],
    platforms: { ios: s('2026-12-17'), android: s('2026-12-17') },
  },
  {
    id: 'player-waveform',
    group: 'reading',
    label: 'Animated player waveform',
    note: 'Three-band waveform above the player time bar, clipped at the playhead and coloured for standard and Pro themes.',
    pro: false,
    aliases: ['waveform', 'audio visualizer', 'player', 'wave', 'visualiser'],
    platforms: { ios: s('2026-12-17'), android: s('2026-12-17') },
  },
  {
    id: 'player-artwork-fallbacks',
    group: 'reading',
    label: 'Player artwork & vinyl fallback',
    note: 'Embedded or same-folder cover art in the player and system Now Playing or lock screen; a rendered vinyl fallback when no cover exists.',
    pro: false,
    aliases: ['artwork', 'cover', 'now playing', 'lock screen', 'vinyl', 'fallback'],
    platforms: { ios: s('2026-12-17'), android: s('2026-12-17') },
  },
  {
    id: 'folder-artwork-fallbacks',
    group: 'libraries',
    label: 'Folder cover mosaics & bookshelf placeholder',
    note: 'Recursive four-cover folder mosaics from nested books, and a theme-adaptive bookshelf illustration for folders without real cover art.',
    pro: false,
    aliases: ['folder cover', 'mosaic', 'bookshelf', 'placeholder', 'recursive', 'thumbnail'],
    platforms: { ios: s('2026-12-17'), android: s('2026-12-17') },
  },
  {
    id: 'abs-list-management',
    group: 'libraries',
    label: 'Audiobookshelf list management & Series tab',
    note: 'Create and delete Audiobookshelf playlists and collections, remove or multi-select books, and browse server Series read-only.',
    pro: true,
    aliases: ['Audiobookshelf', 'create playlist', 'delete playlist', 'create collection', 'series', 'multi-select'],
    platforms: { ios: s('2026-12-17'), android: s('2026-12-17') },
  },
  {
    id: 'animated-launch-screen',
    group: 'input',
    label: 'Animated launch screen',
    note: 'Clean BiblioFuse mark reveal with spring animation, pulsing aura, masked light sweep and fade-out, plus a black masked-reflection splash.',
    pro: false,
    aliases: ['launch', 'splash', 'startup', 'animation', 'splash screen'],
    platforms: { ios: na, android: s('2026-12-17') },
  },
  {
    id: 'icloud-audio-folders',
    group: 'libraries',
    label: 'iCloud audio folders in Locations',
    note: 'Locations lists local and iCloud folders containing audio, including audio-only folders, with iCloud sibling tracks loading on demand.',
    pro: true,
    aliases: ['iCloud audio', 'folder picker', 'audio folders', 'locations', 'sibling tracks'],
    platforms: { ios: s('2026-12-17'), android: na },
  },
  {
    id: 'downloadable-fonts',
    group: 'reading',
    label: 'Downloadable & custom fonts',
    note: '138 SIL OFL fonts in 12 languages with dynamic language filter, long-press zoom preview, one-time offline downloads and three custom TTF/OTF slots. Custom fonts take priority over downloadable fonts, which override the standard Font setting.',
    pro: false,
    aliases: ['font', 'fonts', 'OFL', 'custom font', 'TTF', 'OTF', 'typography', 'downloadable font', 'language filter', 'font zoom'],
    platforms: { ios: s('2026-12-17'), android: s('2026-12-17') },
  },
  {
    id: 'custom-tts-voice',
    group: 'reading',
    label: 'Custom OpenAI-compatible Read Aloud voice',
    note: 'Optional OpenAI-compatible speech endpoint with your own server, model, voice and API key stored in Keychain/AndroidKeyStore; Test Connection, response-format and header options. Overrides system TTS while enabled; errors pause with retry.',
    pro: false,
    aliases: ['TTS', 'Read Aloud', 'custom voice', 'OpenAI', 'speech endpoint', 'API key', 'voice', 'narration'],
    platforms: { ios: s('2026-12-17'), android: s('2026-12-17') },
  },
  {
    id: 'managed-audio-downloads',
    group: 'libraries',
    label: 'Managed audio downloads & shared Downloads',
    note: 'Download audio offline from iCloud, SMB, OneDrive, OPDS and Audiobookshelf; the shared Downloads screen gets All/Ebook/Audio tabs, every-source filter and source shortcuts. Connected audio downloads sync resume positions and stats through sidecars; SMB/OneDrive audio still needs Pro.',
    pro: false,
    aliases: ['audio download', 'offline audio', 'Downloads', 'Downloads tabs', 'shared downloads', 'audio offline'],
    platforms: { ios: s('2026-12-18'), android: s('2026-12-18') },
  },
];

// ── Helpers the page can build on ───────────────────────────────────────────

/** Text a search box should match against for one feature. */
export function searchIndex(feature) {
  return [feature.label, feature.note ?? '', ...feature.aliases].join(' ').toLowerCase();
}

/**
 * Rows matching a free-text query. Empty query returns everything.
 *
 * Terms match at a word boundary rather than anywhere in the string, so "PIN" finds
 * "PIN gate" and "pinned HTTPS" but not "image-spine". Plain substring matching made
 * every short query noisy, and short queries are the common case. Prefixes still work:
 * "trans" matches "translation".
 */
export function searchFeatures(features, query) {
  const q = query.trim().toLowerCase();
  if (!q) return features;
  const terms = q.split(/\s+/).filter(Boolean);
  const matchers = terms.map(
    (t) => new RegExp(`(^|[^a-z0-9])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'),
  );
  return features.filter((f) => {
    const haystack = searchIndex(f);
    return matchers.every((re) => re.test(haystack));
  });
}

/** Rows with at least one cell that landed on or after `isoDate`. */
export function changedSince(features, isoDate) {
  return features.filter((f) =>
    Object.values(f.platforms).some((c) => c.since && c.since >= isoDate),
  );
}

/** True when a cell should read as available to a user today. */
export function isAvailable(cell) {
  return cell.status === 'shipped' || cell.status === 'partial';
}
