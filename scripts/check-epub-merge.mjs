// Run with node scripts/check-epub-merge.mjs (PUPPETEER_EXECUTABLE_PATH is optional).
import assert from 'node:assert/strict';
import { once } from 'node:events';
import puppeteer from 'puppeteer';
import { createServer } from 'vite';

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } });
try {
  await server.listen();
  const browser = await puppeteer.launch({ headless: true });
  try {
    const page = await browser.newPage();
    const origin = server.resolvedUrls.local[0];
    await page.goto(new URL('/@vite/client', origin).href);
    const result = await page.evaluate(async () => {
      const { processMergeEPUB } = await import('/src/lib/epub-merge.js');
      const { BlobReader, BlobWriter, TextReader, TextWriter, ZipReader, ZipWriter } =
        await import('/node_modules/@zip.js/zip.js/index.js');
      const opfNS = 'http://www.idpf.org/2007/opf';
      const htmlNS = 'http://www.w3.org/1999/xhtml';
      const ncxNS = 'http://www.daisy.org/z3986/2005/ncx/';
      const chapter = 'Text/Глава 1.xhtml';
      const href = 'Text/%D0%93%D0%BB%D0%B0%D0%B2%D0%B0%201.xhtml';
      const chapterXML = '<html xmlns="' + htmlNS + '" dir="rtl"><head><title>Fallback chapter</title></head>' +
        '<body><h1 id="start" style="writing-mode: vertical-rl">Readable chapter</h1></body></html>';
      const resolve = (from, to) => decodeURIComponent(new URL(to, 'https://epub.test/' + from).pathname.slice(1));
      const parseXML = (text) => new DOMParser().parseFromString(text, 'application/xml');

      async function fixture(version, folder, title, broken = false, withImage = false, layout = null, options = {}) {
        const opfPath = folder + 'content.opf';
        const nav = version === 2 ? (options.ncxHref || 'toc.ncx') : 'nav.xhtml';
        const chapterPath = folder + chapter;
        const navDir = (folder + nav).slice(0, (folder + nav).lastIndexOf('/') + 1);
        const from = navDir.split('/').filter(Boolean);
        const to = chapterPath.split('/').filter(Boolean);
        let common = 0;
        while (common < from.length && common < to.length && from[common] === to[common]) common++;
        const chapterFromNav = [...Array(from.length - common).fill('..'), ...to.slice(common)].join('/');
        const navHref = broken ? '' : chapterFromNav + '#start';
        const cover = options.cover === true;
        const bodySpan = options.bodySpan === true;
        const html = bodySpan
          ? '<html xmlns="' + htmlNS + '" dir="rtl"><head><title/></head>' +
            '<body class="z">\n<span id="c1"><div class="title1"><p>Chapter</p></div><p>Text</p></span>\n</body></html>'
          : chapterXML;
        let chapterBody = html === chapterXML && withImage
          ? html.replace('</body>', '<p><img src="../image.png" alt="Orange square"/></p></body>')
          : html;
        if (options.svg) chapterBody = chapterBody.replace('</body>', '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/></body>');
        const creator = options.creator
          ? '<dc:creator xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="' + opfNS +
            '" opf:role="aut" opf:file-as="Doe, Jane">Jane Doe</dc:creator>' : '';
        const fallbackItems = options.fallback
          ? '<item id="gif" href="a.gif" media-type="image/gif" fallback="alt"/>' +
            '<item id="alt" href="a.png" media-type="image/png"/>' : '';
        const reservedItem = options.reserveID ? '<item id="' + options.reserveID + '" href="r.txt" media-type="text/plain"/>' : '';
        const writer = new ZipWriter(new BlobWriter('application/epub+zip'));
        const entries = {
          mimetype: 'application/epub+zip',
          'META-INF/container.xml': '<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles>' +
            '<rootfile full-path="' + opfPath + '" media-type="application/oebps-package+xml"/></rootfiles></container>',
          [opfPath]: '<package xmlns="' + opfNS + '" version="' + version + '.0" unique-identifier="pub"><metadata>' +
            '<dc:identifier xmlns:dc="http://purl.org/dc/elements/1.1/" id="pub">urn:fixture</dc:identifier>' +
            (layout ? '<meta property="rendition:layout">' + layout + '</meta>' : '') + creator +
            (cover && version === 2 ? '<meta name="cover" content="cover-img"/>' : '') + '</metadata><manifest>' +
            '<item id="toc" href="' + nav + '"' + (version === 2 ? ' media-type="application/x-dtbncx+xml"' :
              ' media-type="application/xhtml+xml" properties="nav"') + '/>' +
            '<item id="c" href="' + href + '" media-type="application/xhtml+xml"/>' +
            (withImage ? '<item id="image" href="image.png" media-type="image/png"/>' : '') + fallbackItems + reservedItem +
            (cover ? '<item id="cover-img" href="images/cover.jpg" media-type="image/jpg"' +
              (version === 3 ? ' properties="cover-image"' : '') + '/>' : '') +
            '</manifest><spine' + (version === 2 ? ' toc="toc"' : '') + (options.ppd ? ' page-progression-direction="' + options.ppd + '"' : '') + '>' +
            (options.navInSpine && version === 3 ? '<itemref idref="toc"/>' : '') + '<itemref idref="c"/></spine>' +
            (cover && version === 2 ? '<guide><reference href="images/cover.jpg" title="cover" type="cover"/></guide>' : '') +
            '</package>',
          [chapterPath]: chapterBody,
          [folder + nav]: version === 2
            ? '<ncx xmlns="' + ncxNS + '"><navMap><navPoint><navLabel><text>' + title +
              '</text></navLabel><content src="' + navHref + '"/></navPoint></navMap></ncx>'
            : '<html xmlns="' + htmlNS + '" xmlns:epub="http://www.idpf.org/2007/ops"><body><nav epub:type="toc"><ol><li>' +
              '<a href="' + navHref + '">' + title + '</a></li></ol></nav></body></html>',
        };
        if (options.fallback) { entries[folder + 'a.gif'] = 'GIF'; entries[folder + 'a.png'] = 'PNG'; }
        if (options.reserveID) entries[folder + 'r.txt'] = 'reserved';
        if (options.encrypted) {
          entries['META-INF/encryption.xml'] = '<encryption xmlns="urn:oasis:names:tc:opendocument:xmlns:container">' +
            '<EncryptedData xmlns="http://www.w3.org/2001/04/xmlenc#"><EncryptionMethod Algorithm="' + options.encrypted +
            '"/><CipherData><CipherReference URI="' + chapterPath + '"/></CipherData></EncryptedData></encryption>';
        }
        for (const [path, value] of Object.entries(entries)) await writer.add(path, new TextReader(value));
        if (withImage) {
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 160;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = 'orange';
          ctx.fillRect(0, 0, 160, 160);
          const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
          await writer.add(folder + 'image.png', new BlobReader(png));
        }
        if (cover) {
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 16;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = 'purple';
          ctx.fillRect(0, 0, 16, 16);
          const jpeg = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8));
          await writer.add(folder + 'images/cover.jpg', new BlobReader(jpeg));
        }
        return new File([await writer.close()], title + '.epub');
      }

      async function merge(files, resize = false) {
        let vipsAttempts = 0;
        let skippedImages = 0;
        const blob = await processMergeEPUB(files, resize ? { maxSize: 80, grayscale: true } : {},
          () => { vipsAttempts++; throw new Error('Simulated Vips startup failure'); },
          () => {}, () => { skippedImages++; });
        const header = new DataView(await blob.slice(0, 30).arrayBuffer());
        const validMimetypeHeader = header.getUint32(0, true) === 0x04034b50 &&
          header.getUint16(8, true) === 0 && header.getUint16(26, true) === 8 &&
          header.getUint16(28, true) === 0;
        const reader = new ZipReader(new BlobReader(blob));
        try {
          const entries = new Map((await reader.getEntries()).map((entry) => [entry.filename, entry]));
          const read = (path) => entries.get(path).getData(new TextWriter());
          const container = parseXML(await read('META-INF/container.xml'));
          const opfPath = container.getElementsByTagNameNS('*', 'rootfile')[0].getAttribute('full-path');
          const opfText = await read(opfPath);
          const opf = parseXML(opfText);
          const opfDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
          const manifest = new Map([...opf.getElementsByTagNameNS(opfNS, 'item')].map((item) => [item.id, item]));
          const spineProperties = [...opf.getElementsByTagNameNS(opfNS, 'itemref')].map((ref) => ref.getAttribute('properties'));
          const spine = [...opf.getElementsByTagNameNS(opfNS, 'itemref')].map((ref) =>
            resolve(opfPath, manifest.get(ref.getAttribute('idref')).getAttribute('href')));
          const tocID = opf.getElementsByTagNameNS(opfNS, 'spine')[0].getAttribute('toc');
          const ncxPath = resolve(opfPath, manifest.get(tocID).getAttribute('href'));
          const ncx = parseXML(await read(ncxPath));
          const srcs = [...ncx.getElementsByTagNameNS(ncxNS, 'content')].map((node) => node.getAttribute('src'));
          const ncxMeta = Object.fromEntries([...ncx.getElementsByTagNameNS(ncxNS, 'meta')]
            .map((meta) => [meta.getAttribute('name'), meta.getAttribute('content')]));
          const playOrders = [...ncx.getElementsByTagNameNS(ncxNS, 'navPoint')].map((node) => Number(node.getAttribute('playOrder')));
          const nav = [...manifest.values()].find((item) => item.getAttribute('properties') === 'nav');
          let navPaths;
          let navPath = null;
          if (nav) {
            navPath = resolve(opfPath, nav.getAttribute('href'));
            const navDoc = parseXML(await read(navPath));
            navPaths = [...navDoc.getElementsByTagNameNS(htmlNS, 'a')].map((a) => resolve(navPath, a.getAttribute('href')));
          }
          const dimensions = [];
          const declaredImages = [];
          const linkedImages = [];
          if (resize) {
            for (const item of manifest.values()) {
              if (item.getAttribute('media-type') === 'image/jpeg') {
                const path = resolve(opfPath, item.getAttribute('href'));
                declaredImages.push(path);
                const bitmap = await createImageBitmap(await entries.get(path).getData(new BlobWriter('image/jpeg')));
                dimensions.push([bitmap.width, bitmap.height]);
                bitmap.close();
              }
            }
            for (const path of spine) {
              const img = parseXML(await read(path)).getElementsByTagNameNS(htmlNS, 'img')[0];
              linkedImages.push(resolve(path, img.getAttribute('src')));
            }
          }
          const chapterTexts = await Promise.all(spine.map(read));
          const coverImages = [...manifest.values()]
            .filter((item) => (item.getAttribute('properties') || '').split(/\s+/).includes('cover-image'))
            .map((item) => item.getAttribute('id'));
          const allIds = [...opf.getElementsByTagName('*')].map((node) => node.getAttribute('id')).filter(Boolean);
          const manifestItems = [...manifest.values()];
          const danglingIdrefs = [...opf.getElementsByTagNameNS(opfNS, 'itemref')]
            .map((ref) => ref.getAttribute('idref')).filter((id) => !manifest.has(id));
          const danglingFallbacks = manifestItems.flatMap((item) => ['fallback', 'media-overlay']
            .map((name) => item.getAttribute(name)).filter((id) => id && !manifest.has(id)));
          const navItemIds = manifestItems.filter((item) => (item.getAttribute('properties') || '').split(/\s+/).includes('nav'))
            .map((item) => item.id);
          const chapterProps = manifestItems.filter((item) => item.getAttribute('media-type') === 'application/xhtml+xml'
            && item.getAttribute('href') !== 'nav.xhtml').map((item) => item.getAttribute('properties'));
          const fallbacks = Object.fromEntries(manifestItems.filter((item) => item.hasAttribute('fallback'))
            .map((item) => [item.id, item.getAttribute('fallback')]));
          return { allIds, danglingIdrefs, danglingFallbacks, navItemIds, chapterProps, fallbacks, manifestIds: manifestItems.map((item) => item.id),
            progression: opf.getElementsByTagNameNS(opfNS, 'spine')[0].getAttribute('page-progression-direction'),
            spineProperties, dimensions, declaredImages, linkedImages, vipsAttempts, skippedImages, validMimetypeHeader, spine, srcs,
            ncxPaths: srcs.map((src) => resolve(ncxPath, src)), navPaths, navPath, ncxPath, ncxText: await read(ncxPath), ncxMeta, playOrders, opfText, opfDir,
            expectedNcxPath: opfDir + 'toc.ncx', expectedNavPath: opfDir + 'nav.xhtml',
            guideCount: opf.getElementsByTagNameNS(opfNS, 'guide').length,
            files: [...entries.keys()], coverImages, chapterTexts,
            version: opf.documentElement.getAttribute('version'),
            chapterXMLPreserved: chapterTexts.every((text) => text === chapterXML) };
        } finally {
          await reader.close();
        }
      }

      return {
        epub2: await merge([await fixture(2, '', 'First'), await fixture(2, '', 'Second')]),
        mixed: await merge([await fixture(3, '', 'First'), await fixture(2, 'OEBPS/', 'Second')]),
        mixedReverse: await merge([await fixture(2, '', 'First'), await fixture(3, '', 'Second')]),
        broken: await merge([await fixture(2, 'OEBPS/', 'First', true), await fixture(2, '', 'Second')]),
        resized: await merge([await fixture(2, '', 'First', false, true), await fixture(2, '', 'Second', false, true)], true),
        layoutFixedFirst: await merge([await fixture(3, '', 'First', false, false, 'pre-paginated'), await fixture(3, '', 'Second')]),
        layoutReflowableFirst: await merge([await fixture(3, '', 'First'), await fixture(3, '', 'Second', false, false, 'pre-paginated')]),
        layoutSame: await merge([await fixture(3, '', 'First', false, false, 'pre-paginated'), await fixture(3, '', 'Second', false, false, 'pre-paginated')]),
        strict: await merge([
          await fixture(2, 'OPS/', 'One', false, false, null, { ncxHref: 'nav/toc.ncx', cover: true, bodySpan: true }),
          await fixture(2, 'OPS/', 'Two', false, false, null, { ncxHref: 'nav/toc.ncx', cover: true, bodySpan: true }),
        ]),
        navInSpine: await merge([await fixture(3, '', 'First', false, false, null, { navInSpine: true }), await fixture(3, '', 'Second')]),
        svgBase: await merge([await fixture(2, '', 'First', false, false, null, { svg: true }), await fixture(3, '', 'Second')]),
        svgLater: await merge([await fixture(3, '', 'First'), await fixture(2, '', 'Second', false, false, null, { svg: true })]),
        creator: await merge([await fixture(2, '', 'First', false, false, null, { creator: true }), await fixture(3, '', 'Second')]),
        progression: await merge([await fixture(3, '', 'First'), await fixture(3, '', 'Second', false, false, null, { ppd: 'rtl' })]),
        fallback: await merge([await fixture(3, '', 'First', false, false, null, { reserveID: 'bf_book_2_alt' }),
          await fixture(3, '', 'Second', false, false, null, { fallback: true })]),
        drm: await merge([await fixture(3, '', 'First', false, false, null, { encrypted: 'http://www.w3.org/2001/04/xmlenc#aes128-cbc' }),
          await fixture(3, '', 'Second')]).then(() => 'merged', (error) => error.message),
        fontsOnly: await merge([await fixture(3, '', 'First', false, false, null, { encrypted: 'http://www.idpf.org/2008/embedding' }),
          await fixture(3, '', 'Second')]),
        mixedCover: await merge([
          await fixture(2, 'OPS/', 'One', false, false, null, { ncxHref: 'nav/toc.ncx', cover: true, bodySpan: true }),
          await fixture(3, 'OPS/', 'Two', false, false, null, { cover: true }),
        ]),
      };
    });
    // The package takes the first book's layout; the other book's chapters override it.
    assert.deepEqual(result.layoutFixedFirst.spineProperties, [null, 'rendition:layout-reflowable']);
    assert.deepEqual(result.layoutReflowableFirst.spineProperties, [null, 'rendition:layout-pre-paginated']);
    assert.deepEqual(result.layoutSame.spineProperties, [null, null]);
    const extra = ['navInSpine', 'svgBase', 'svgLater', 'creator', 'progression', 'fallback', 'drm', 'fontsOnly'];
    assert.match(result.drm, /DRM-protected/, 'real DRM is refused with a clear message');
    for (const [scenario, value] of Object.entries(result)) {
      if (scenario === 'drm') continue;
      assert.deepEqual(value.danglingIdrefs, [], scenario + ': every itemref resolves');
      assert.deepEqual(value.danglingFallbacks, [], scenario + ': every fallback resolves');
      assert.equal(new Set(value.allIds).size, value.allIds.length, scenario + ': ids are unique');
      if (extra.includes(scenario)) continue;
      const epub3 = scenario.startsWith('mixed') || scenario.startsWith('layout');
      assert.equal(value.version, epub3 ? '3.0' : '2.0');
      assert.ok(value.validMimetypeHeader, scenario);
      assert.equal(value.spine.length, 2);
      assert.equal(new Set(value.spine).size, 2);
      if (scenario === 'resized') {
        assert.deepEqual(value.dimensions, [[80, 80], [80, 80]]);
        assert.deepEqual(value.linkedImages, value.declaredImages);
        assert.equal(value.vipsAttempts, 1);
        assert.equal(value.skippedImages, 0);
      } else if (scenario !== 'strict' && scenario !== 'mixedCover') {
        assert.ok(value.chapterXMLPreserved, scenario);
      }
      assert.deepEqual(value.ncxPaths, value.spine, scenario);
      assert.equal(value.ncxPath, value.expectedNcxPath, scenario);
      if (epub3) {
        assert.deepEqual(value.navPaths, value.spine, scenario);
        assert.equal(value.navPath, value.expectedNavPath, scenario);
      }
      assert.ok(value.srcs.every((src) => src && !src.startsWith('../')), scenario);
      assert.ok(value.srcs[1].endsWith('#start'), scenario);
      assert.equal(value.srcs[0].endsWith('#start'), scenario !== 'broken');
      if (scenario === 'strict' || scenario === 'mixedCover') {
        assert.equal(value.guideCount, 0, scenario);
        assert.ok(!value.opfText.includes('image/jpg'), scenario);
        assert.ok(!value.opfText.includes('../'), scenario);
        assert.equal(value.ncxMeta['dtb:totalPageNumber'], '0', scenario);
        assert.equal(value.ncxMeta['dtb:maxPageNumber'], '0', scenario);
      }
      if (scenario === 'strict') {
        assert.equal(value.ncxMeta['dtb:depth'], '1', scenario);
        assert.deepEqual(value.playOrders, [1, 2], 'playOrder runs on across both books');
        assert.ok(!value.files.includes('OPS/nav/toc.ncx'), 'the source NCX beside no chapter is not left behind');
        for (const chapter of value.chapterTexts) {
          assert.ok(chapter.includes('<div id="c1">'), scenario);
          assert.ok(!chapter.includes('<span id="c1"'), 'the FB2 body wrapper becomes a div');
        }
      }
      if (scenario === 'mixedCover') {
        assert.deepEqual(value.coverImages, ['cover-img'], 'only the first book keeps cover-image');
        assert.ok(value.chapterTexts[0].includes('<title>One</title>'), 'the empty EPUB 3 title is filled from the TOC');
        assert.ok(!value.chapterTexts[0].includes('<title/>'));
      }
    }
    // A navigation document the first book also reads as a chapter stays a chapter.
    assert.equal(result.navInSpine.spine.length, 3);
    assert.equal(result.navInSpine.navItemIds.length, 1);
    assert.notEqual(result.navInSpine.navItemIds[0], 'toc', 'the merged nav gets a fresh id; the old item keeps being a chapter');
    assert.ok(result.navInSpine.manifestIds.includes('toc'));
    assert.deepEqual(result.fontsOnly.spine.length, 2, 'font obfuscation does not block a merge');
    // EPUB 2 sources gain the content properties EPUB 3 requires, whichever side they are on.
    assert.deepEqual(result.svgBase.chapterProps, ['svg', null]);
    assert.deepEqual(result.svgLater.chapterProps, [null, 'svg']);
    // opf:role / opf:file-as become refinements.
    assert.ok(!/opf:(?:role|file-as)=/.test(result.creator.opfText), 'no opf: attributes left in EPUB 3 metadata');
    assert.ok(/property="role"[^>]*>aut</.test(result.creator.opfText) || /scheme="marc:relators"/.test(result.creator.opfText));
    assert.ok(result.creator.opfText.includes('property="file-as"') && result.creator.opfText.includes('refines="#bf_metadata"'));
    assert.equal(result.progression.progression, 'rtl', 'page progression comes from the first book that has one');
    // Forward fallbacks resolve even when the guessed id is already taken.
    const imported = result.fallback.fallbacks;
    assert.equal(Object.keys(imported).length, 1);
    assert.ok(result.fallback.manifestIds.includes(Object.values(imported)[0]));
    assert.notEqual(Object.values(imported)[0], 'bf_book_2_alt', 'the taken id was not reused');
    console.log('EPUB merge passed for root-level EPUB 2, mixed inputs in both orders, broken TOC recovery, per-book layout overrides, Canvas resizing of both books, NCX-beside-OPF strictness, guide pruning, media-type normalization, FB2 body spans, single cover-image, EPUB 3 title filling, a navigation document read as a chapter, content properties for EPUB 2 sources, metadata refinements, page progression, forward fallbacks and DRM refusal.');
  } finally {
    await browser.close();
  }
} finally {
  const closed = server.httpServer?.listening && once(server.httpServer, 'close');
  await server.close();
  await closed;
}
