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

      async function fixture(version, folder, title, broken = false, withImage = false, layout = null) {
        const opfPath = folder + 'content.opf';
        const nav = version === 2 ? 'toc.ncx' : 'nav.xhtml';
        const navHref = broken ? '' : href + '#start';
        const writer = new ZipWriter(new BlobWriter('application/epub+zip'));
        const entries = {
          mimetype: 'application/epub+zip',
          'META-INF/container.xml': '<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles>' +
            '<rootfile full-path="' + opfPath + '" media-type="application/oebps-package+xml"/></rootfiles></container>',
          [opfPath]: '<package xmlns="' + opfNS + '" version="' + version + '.0" unique-identifier="pub"><metadata>' +
            '<dc:identifier xmlns:dc="http://purl.org/dc/elements/1.1/" id="pub">urn:fixture</dc:identifier>' +
            (layout ? '<meta property="rendition:layout">' + layout + '</meta>' : '') + '</metadata><manifest>' +
            '<item id="toc" href="' + nav + '"' + (version === 2 ? ' media-type="application/x-dtbncx+xml"' :
              ' media-type="application/xhtml+xml" properties="nav"') + '/>' +
            '<item id="c" href="' + href + '" media-type="application/xhtml+xml"/>' +
            (withImage ? '<item id="image" href="image.png" media-type="image/png"/>' : '') + '</manifest><spine' +
            (version === 2 ? ' toc="toc"' : '') + '><itemref idref="c"/></spine></package>',
          [folder + chapter]: withImage
            ? chapterXML.replace('</body>', '<p><img src="../image.png" alt="Orange square"/></p></body>')
            : chapterXML,
          [folder + nav]: version === 2
            ? '<ncx xmlns="' + ncxNS + '"><navMap><navPoint><navLabel><text>' + title +
              '</text></navLabel><content src="' + navHref + '"/></navPoint></navMap></ncx>'
            : '<html xmlns="' + htmlNS + '" xmlns:epub="http://www.idpf.org/2007/ops"><body><nav epub:type="toc"><ol><li>' +
              '<a href="' + navHref + '">' + title + '</a></li></ol></nav></body></html>',
        };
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
          const opf = parseXML(await read(opfPath));
          const manifest = new Map([...opf.getElementsByTagNameNS(opfNS, 'item')].map((item) => [item.id, item]));
          const spineProperties = [...opf.getElementsByTagNameNS(opfNS, 'itemref')].map((ref) => ref.getAttribute('properties'));
          const spine = [...opf.getElementsByTagNameNS(opfNS, 'itemref')].map((ref) =>
            resolve(opfPath, manifest.get(ref.getAttribute('idref')).getAttribute('href')));
          const tocID = opf.getElementsByTagNameNS(opfNS, 'spine')[0].getAttribute('toc');
          const ncxPath = resolve(opfPath, manifest.get(tocID).getAttribute('href'));
          const ncx = parseXML(await read(ncxPath));
          const srcs = [...ncx.getElementsByTagNameNS(ncxNS, 'content')].map((node) => node.getAttribute('src'));
          const nav = [...manifest.values()].find((item) => item.getAttribute('properties') === 'nav');
          let navPaths;
          if (nav) {
            const navPath = resolve(opfPath, nav.getAttribute('href'));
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
          return { spineProperties, dimensions, declaredImages, linkedImages, vipsAttempts, skippedImages, validMimetypeHeader, spine, srcs, ncxPaths: srcs.map((src) => resolve(ncxPath, src)), navPaths,
            version: opf.documentElement.getAttribute('version'),
            chapterXMLPreserved: (await Promise.all(spine.map(read))).every((text) => text === chapterXML) };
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
      };
    });
    // The package takes the first book's layout; the other book's chapters override it.
    assert.deepEqual(result.layoutFixedFirst.spineProperties, [null, 'rendition:layout-reflowable']);
    assert.deepEqual(result.layoutReflowableFirst.spineProperties, [null, 'rendition:layout-pre-paginated']);
    assert.deepEqual(result.layoutSame.spineProperties, [null, null]);
    for (const [scenario, value] of Object.entries(result)) {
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
      } else {
        assert.ok(value.chapterXMLPreserved, scenario);
      }
      assert.deepEqual(value.ncxPaths, value.spine, scenario);
      if (epub3) assert.deepEqual(value.navPaths, value.spine, scenario);
      assert.ok(value.srcs.every((src) => src && !src.startsWith('../')), scenario);
      assert.ok(value.srcs[1].endsWith('#start'), scenario);
      assert.equal(value.srcs[0].endsWith('#start'), scenario !== 'broken');
    }
    console.log('EPUB merge passed for root-level EPUB 2, mixed inputs in both orders, broken TOC recovery, per-book layout overrides, and Canvas resizing of both books.');
  } finally {
    await browser.close();
  }
} finally {
  const closed = server.httpServer?.listening && once(server.httpServer, 'close');
  await server.close();
  await closed;
}
