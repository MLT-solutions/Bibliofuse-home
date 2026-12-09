# CBZ vs CBR vs EPUB — Comic and Ebook Formats Explained

**The short answer:** a **CBZ** is a ZIP archive of page images with a different extension. A **CBR** is a RAR archive of the same thing. Inside they are identical — a folder of pictures in reading order — and that single difference in the container explains everything else people argue about, including why CBZ opens almost everywhere and CBR sometimes does not. **EPUB** is a different animal: reflowable text, built for novels rather than scanned pages.

You're looking at a download page and see four different file types: CBZ, CBR, EPUB, PDF. They all claim to be "the same book." Which one should you download? Which will work on your phone, your tablet, or your Mac? And what do those three-letter extensions actually mean?

This guide cuts through the confusion. By the end, you'll know exactly what each format is, where it came from, what's inside it, and which one is right for what you're trying to do.

## The Short Answer

| Format | Contents | Best for |
|--------|----------|---------|
| CBZ | Images in a ZIP archive | Comics, manga, graphic novels |
| CBR | Images in a RAR archive | Same as CBZ, older releases |
| EPUB | HTML + images in a ZIP archive | Text-heavy ebooks, novels |
| PDF | Pages rendered as fixed layout | Documents, technical books |

Now for the longer version, because the details matter.

## CBZ — Comic Book ZIP

CBZ stands for Comic Book ZIP. The format has exactly one rule: rename a ZIP file to `.cbz`. That's it. There's no special encoding, no header magic, no specification document. Open any `.cbz` in a zip utility and you'll find a flat folder of images, named in reading order — `001.jpg`, `002.jpg`, all the way to the last page.

The CBZ format took off in the early 2000s because it solved a simple problem: comic files needed to travel online, and ZIP was everywhere. The `.cbz` extension signaled to reading software "this is a comic, render the images in sequence" rather than "this is a software package, extract to a folder."

**What's inside:** Sequential images, typically JPG or PNG, sometimes WebP. Some files include a `ComicInfo.xml` in the root — a metadata file that stores the title, series, issue number, writer, artist, and other details. Apps like [BiblioFuse](/en/) read this metadata to display correct information in the library.

**Quality:** Depends entirely on the images inside. A CBZ with high-res PNG pages is lossless; a CBZ with compressed WebP pages is smaller but still excellent for most screens.

**Support:** Universal. Every comic reading app on every platform handles CBZ. It's the default format for digital comic collections.

## CBR — Comic Book RAR

CBR stands for Comic Book RAR. Same concept as CBZ, but the container is a RAR archive instead of ZIP.

RAR was popular in file-sharing communities during the era when most comic scanning happened, so older releases are often CBR rather than CBZ. The internal structure is identical — sequential images in reading order. The only difference is the compression algorithm and the archive format.

**The practical difference is licensing, not compression.** RAR is proprietary: both creating and extracting it depend on code that has to be licensed, whereas ZIP is an open format anything can implement freely. That is why a CBR opens fine in a desktop or mobile app but almost never in a browser-based tool — and why most new comic releases use CBZ, leaving CBR as the legacy format. Native apps like [BiblioFuse](/en/comicreader/) read both; the [browser tools on this site](/en/tools/) are CBZ and ZIP only, for exactly that reason.

**Should you convert?** If you have a large CBR collection and want to future-proof it, converting to CBZ is reasonable — though the images inside are identical. Re-archiving the same files on a computer is lossless. BiblioFuse's Tools tab can also make the CBZ on your phone, but it resizes and re-encodes the pages as it does, which usually makes the file smaller rather than identical.

**A note on RAR5:** Some very old CBR files use the newer RAR5 compression standard, which older software can't open. If a CBR file fails to open, this is often why. Re-packaging as CBZ always solves it.

## EPUB — Electronic Publication

EPUB (Electronic Publication) is a completely different beast from CBZ and CBR. It's an open W3C standard designed for text-heavy ebooks — novels, non-fiction, reference books — where the content needs to reflow to fit different screen sizes and font preferences.

Under the hood, EPUB is a ZIP archive containing:
- **HTML or XHTML files** — the chapter text, marked up with semantic tags
- **CSS stylesheets** — fonts, spacing, layout
- **Images** — cover art and any illustrations
- **OPF manifest** — lists every file in the package and defines the reading order
- **NCX or NAV file** — the table of contents

The crucial difference from CBZ is that the content is *text*, not images. This means:

- **Reflow:** The reader controls font size, line spacing, margin width, and background color. The author doesn't control these — the reader does. An EPUB novel looks different on every device based on the user's settings.
- **Accessibility:** Screen readers can read the text aloud. There's no OCR needed because the text is already semantic HTML.
- **Searchability:** You can search for any word in an EPUB. Comics in CBZ format require OCR to search.

**Image-heavy EPUBs:** Manga in EPUB format is unusual but exists. When it does, the "pages" are actually full-page images embedded in HTML wrappers — essentially CBZ-style content inside an EPUB container. These files don't reflow well and are generally larger than equivalent CBZ files because the HTML overhead adds little benefit when the content is images.

**DRM:** Many commercial EPUB files from bookstores use Adobe DRM or Apple's FairPlay, which locks the file to a specific account and app. DRM-free EPUBs — from project Gutenberg, most small publishers, and direct author sales — work in any EPUB reader including [BiblioFuse](/en/).

## PDF — Portable Document Format

PDF is a fixed-layout format. Unlike EPUB, the author controls exactly where every element appears on every page. Margins, font sizes, columns — all fixed. PDF was designed for print, and it shows.

For comics, PDF works but isn't ideal:
- Files are often large because PDF stores vector and raster content together
- Zooming on a phone is awkward because the layout doesn't reflow
- Double-page spreads in PDF are one page — the spread isn't natural

For technical manuals, reference books, and scanned documents, PDF is often the best choice because the fixed layout preserves the exact visual structure.

## Which Format Should You Download?

**Manga or comics:** CBZ is the best choice. If only CBR is available and no CBZ, download CBR — they're identical in practice. If you need to save storage space, download whichever format the source offers and use BiblioFuse's compression tool afterward.

**Novels and text ebooks:** EPUB every time. It reflowable, accessible, and readable on any screen size without awkward zooming.

**Scanned books or technical documents:** PDF if the layout matters (diagrams, tables, multi-column text). EPUB if the source offers it and you care more about readability than exact layout fidelity.

**Mixed content (illustrated novel, art book):** EPUB with embedded images is common for illustrated novels; CBZ works better for art-heavy content where the image quality is paramount.

## Format Compatibility in BiblioFuse

[BiblioFuse](/en/) reads all of these natively on iPhone, iPad, and Mac:

- **CBZ and CBR** — direct archive reading, no extraction step, page-turn and scroll reading modes
- **ZIP and RAR** — treated identically to CBZ and CBR
- **EPUB** — full chapter navigation, font controls, line spacing, background color
- **PDF** — PDF rendering with zoom and page turn
- **TXT** — plain text with reader controls

The Tools tab in BiblioFuse handles format conversion on-device: compress a CBZ's images to WebP to shrink the file size, or turn a CBR, RAR, ZIP, or PDF into a CBZ.

## A Note on File Size

For the same visual content, you can expect roughly:

| Format | Relative size | Why |
|--------|--------------|-----|
| CBZ with PNG | Largest | Lossless images |
| CBZ with JPEG | Medium | Lossy compression |
| CBZ with WebP | Smallest | Modern compression |
| EPUB (text) | Tiny | Text compresses extremely well |
| PDF | Variable | Depends heavily on content type |

A manga volume in PNG CBZ format typically runs 300–400 MB. The same volume compressed to WebP in a CBZ runs 40–80 MB — an 80% reduction with no visible quality loss on a phone screen. That math matters when you have 50 volumes of a series.

Now that you know what each format contains, you can make the right choice for your collection — and know exactly what your reading app needs to do to open it.

## Frequently Asked Questions

**What is the difference between CBZ and CBR comic formats?**
Both CBZ and CBR are sequential image archives — CBZ uses a ZIP container and CBR uses RAR. The images inside are identical; only the outer archive format differs. CBZ is the modern standard because ZIP is open and unencumbered; CBR is found on older releases. BiblioFuse reads both without conversion.

**Can I read EPUB files in a comic reader app?**
Yes, if the app supports EPUB natively. BiblioFuse handles DRM-free EPUB files alongside CBZ and CBR — you can keep novels and graphic novels in the same library. EPUB is a reflowable format, so font size, line spacing, and margins are adjustable by the reader.

**Which format is better for manga — CBZ or EPUB?**
CBZ is almost always the better choice for manga. Manga pages are full-page images, and CBZ is purpose-built for that. EPUB manga exists but adds HTML wrapper overhead without benefit. Download CBZ (or CBR) whenever it's available for comics and manga.

**How do I convert CBR to CBZ?**
CBR and CBZ contain identical image files — the only difference is the archive container. You can re-archive them: extract the CBR, select all images, zip them, and rename the file from .zip to .cbz. BiblioFuse's Tools tab can also make a CBZ from a CBR directly on iPhone, resizing and re-encoding the pages.

**Why is my CBZ file so large?**
Large CBZ files usually contain high-resolution PNG images, which are lossless and storage-heavy. Converting to WebP at 80% quality typically reduces file size by 75–88% with no visible change on a phone or tablet screen. BiblioFuse's built-in compression tool handles this on-device.
