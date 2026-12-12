import { BlobReader, BlobWriter, TextReader, TextWriter, ZipReader, ZipWriter } from '@zip.js/zip.js';

const OPF_NS = 'http://www.idpf.org/2007/opf';
const XHTML_NS = 'http://www.w3.org/1999/xhtml';
const NCX_NS = 'http://www.daisy.org/z3986/2005/ncx/';
const EPUB_OPS_NS = 'http://www.idpf.org/2007/ops';
const CONTAINER_NS = 'urn:oasis:names:tc:opendocument:xmlns:container';
const EPUB3 = '3.0';

const localName = (node) => node?.localName || node?.nodeName?.split(':').pop() || '';
const elements = (node, name) => Array.from(node?.getElementsByTagName('*') || []).filter((item) => localName(item) === name);
const direct = (node, name) => Array.from(node?.children || []).find((item) => localName(item) === name) || null;
const textOf = (node) => (node?.textContent || '').replace(/\s+/g, ' ').trim();

export function normalizeMediaType(type) {
  return (type || '').toLowerCase() === 'image/jpg' ? 'image/jpeg' : type;
}

function packageTitle(root) {
  const metadata = direct(root, 'metadata');
  const title = metadata && elements(metadata, 'title')[0];
  return textOf(title);
}

function chapterTitleMap(nodes) {
  const titles = new Map();
  const walk = (items) => {
    for (const node of items) {
      if (node.target && node.label && !titles.has(node.target)) titles.set(node.target, node.label);
      walk(node.children || []);
    }
  };
  walk(nodes);
  return titles;
}

function fillEmptyTitle(text, title) {
  const match = /<title\s*\/>|<title>\s*<\/title>/i.exec(text);
  if (!match) return text;
  const value = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return text.slice(0, match.index) + `<title>${value}</title>` + text.slice(match.index + match[0].length);
}

function lastMatchIndex(text, pattern) {
  pattern.lastIndex = 0;
  let match;
  let index = -1;
  while ((match = pattern.exec(text))) index = match.index;
  return index;
}

export function unwrapBodySpan(text) {
  const open = /<body\b[^>]*>\s*<span\b[^>]*>/i.exec(text);
  if (!open) return text;
  const openEnd = open.index + open[0].length;
  const bodyEnd = lastMatchIndex(text, /<\/body/gi);
  if (bodyEnd < 0 || openEnd > bodyEnd) return text;
  const end = lastMatchIndex(text.slice(0, bodyEnd), /<\/span/gi);
  if (end < openEnd) return text;
  if (text.slice(end + 6, bodyEnd).trim() !== '>') return text;
  const startInOpen = open[0].toLowerCase().lastIndexOf('<span');
  if (startInOpen < 0) return text;
  const start = open.index + startInOpen;
  const inner = text.slice(openEnd, end);
  if (!/<(?:p|div|h[1-6]|ul|ol|dl|table|blockquote|pre|hr)\b/i.test(inner)) return text;
  let depth = 0;
  const tags = /<(\/?)span\b[^>]*>/gi;
  let tag;
  while ((tag = tags.exec(inner))) {
    if (tag[0].endsWith('/>')) continue;
    depth += tag[1] ? -1 : 1;
    if (depth < 0) return text;
  }
  if (depth !== 0) return text;
  return text.slice(0, start) + '<div' + text.slice(start + 5, end) + '</div' + text.slice(end + 6);
}

function keepOneCoverImage(root, manifest) {
  const items = itemList(manifest);
  const metadata = direct(root, 'metadata');
  const declared = metadata && elements(metadata, 'meta')
    .find((meta) => meta.getAttribute('name') === 'cover')?.getAttribute('content');
  const tokens = (item) => (item.getAttribute('properties') || '').split(/\s+/).filter(Boolean);
  const keeper = items.find((item) => item.getAttribute('id') === declared && (item.getAttribute('media-type') || '').startsWith('image/'))
    || items.find((item) => tokens(item).includes('cover-image'));
  for (const item of items) {
    const values = tokens(item).filter((value) => value !== 'cover-image');
    if (item === keeper) values.push('cover-image');
    if (values.length) item.setAttribute('properties', values.join(' '));
    else item.removeAttribute('properties');
  }
}

function pruneGuide(root, manifest, opfDir) {
  const guide = direct(root, 'guide');
  if (!guide) return;
  const documents = new Set();
  for (const item of itemList(manifest)) {
    if (item.getAttribute('media-type') !== 'application/xhtml+xml') continue;
    const href = item.getAttribute('href');
    if (href) documents.add(resolveArchivePath(opfDir, href));
  }
  for (const reference of Array.from(guide.children || []).filter((child) => localName(child) === 'reference')) {
    const href = reference.getAttribute('href');
    const path = href ? resolveArchivePath(opfDir, href) : '';
    if (!path || !documents.has(path)) guide.removeChild(reference);
  }
  if (!Array.from(guide.children || []).some((child) => localName(child) === 'reference')) root.removeChild(guide);
}

// Only real DRM blocks a merge. Font obfuscation (IDPF, Adobe) leaves the text readable.
const FONT_OBFUSCATION = new Set(['http://www.idpf.org/2008/embedding', 'http://ns.adobe.com/pdf/enc#RC']);

async function rejectDRM(file, byPath) {
  const entry = byPath.get('META-INF/encryption.xml');
  if (!entry) return;
  let algorithms;
  try {
    algorithms = elements(parseXML(await entry.getData(new TextWriter()), 'encryption.xml'), 'EncryptionMethod')
      .map((method) => method.getAttribute('Algorithm'));
  } catch {
    algorithms = ['unreadable'];
  }
  if (algorithms.some((algorithm) => !FONT_OBFUSCATION.has(algorithm))) {
    throw new Error(`${file.name} is DRM-protected, so it can't be merged.`);
  }
}

// EPUB 3 wants svg / mathml / scripted declared on every content document that uses them, and
// an EPUB 2 book never declared them. `nav` belongs only to the merged navigation document.
const CONTENT_PROPERTIES = [['svg', 'svg'], ['math', 'mathml'], ['script', 'scripted']];

async function packageItemProperties(book, item, outputVersion) {
  const tokens = (item.element.getAttribute('properties') || '').split(/\s+/).filter((token) => token && token !== 'nav');
  if (outputVersion === 3 && book.version === 2 && item.mediaType === 'application/xhtml+xml') {
    const entry = book.byPath.get(item.archivePath);
    if (entry) {
      const text = await entry.getData(new TextWriter());
      for (const [tag, property] of CONTENT_PROPERTIES) {
        if (new RegExp(`<(?:[\\w.-]+:)?${tag}\\b`, 'i').test(text) && !tokens.includes(property)) tokens.push(property);
      }
    }
  }
  return tokens.join(' ');
}

// EPUB 2 metadata carries opf:file-as / opf:role as attributes; EPUB 3 rejects them and wants
// <meta refines> instead. opf:scheme and opf:event have no EPUB 3 equivalent and are dropped.
function upgradeMetadata(doc, metadata) {
  const used = new Set(Array.from(doc.getElementsByTagName('*')).map((node) => node.getAttribute('id')).filter(Boolean));
  const uniqueId = (preferred) => {
    let candidate = preferred;
    while (used.has(candidate)) candidate += '_merge';
    used.add(candidate);
    return candidate;
  };
  for (const element of Array.from(metadata.children)) {
    if (localName(element) === 'meta') continue;
    for (const attribute of Array.from(element.attributes)) {
      const property = attribute.localName;
      if (!attribute.name.includes(':') || !['file-as', 'role', 'scheme', 'event'].includes(property)) continue;
      element.removeAttributeNode(attribute);
      if (property !== 'file-as' && property !== 'role') continue;
      const id = element.getAttribute('id') || uniqueId('bf_metadata');
      element.setAttribute('id', id);
      const refinement = doc.createElementNS(OPF_NS, 'meta');
      refinement.setAttribute('property', property);
      refinement.setAttribute('refines', `#${id}`);
      if (property === 'role' && attribute.value.length === 3) refinement.setAttribute('scheme', 'marc:relators');
      refinement.textContent = attribute.value;
      metadata.appendChild(refinement);
    }
  }
}

// A merged package takes the first book's layout, so a chapter of a book with another layout
// carries its own as a spine override (EPUB 3.3). A chapter that already overrides keeps that.
export function packageLayout(root) {
  const meta = elements(direct(root, 'metadata'), 'meta').find((node) => node.getAttribute('property') === 'rendition:layout');
  return textOf(meta) === 'pre-paginated' ? 'pre-paginated' : 'reflowable';
}

export function spineProperties(properties, bookLayout, outputLayout) {
  const values = (properties || '').split(/\s+/).filter(Boolean);
  if (bookLayout !== outputLayout && !values.some((value) => value.startsWith('rendition:layout-'))) {
    values.push(`rendition:layout-${bookLayout}`);
  }
  return values.length ? values.join(' ') : null;
}

function parseXML(text, label) {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  if (elements(doc, 'parsererror').length) throw new Error(`Could not read ${label}.`);
  return doc;
}

function decodePath(path) {
  try { return decodeURIComponent(path); } catch { return path; }
}

function normalizePath(path) {
  const parts = [];
  for (const part of path.replace(/^\//, '').split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') parts.pop();
    else parts.push(part);
  }
  return parts.join('/');
}

function archiveDir(path) {
  const slash = path.lastIndexOf('/');
  return slash < 0 ? '' : path.slice(0, slash);
}

function resolveArchivePath(baseDir, href) {
  const cleanHref = decodePath((href || '').split(/[?#]/, 1)[0]);
  return normalizePath(cleanHref.startsWith('/') ? cleanHref : `${baseDir ? `${baseDir}/` : ''}${cleanHref}`);
}

function relativePath(fromDir, targetPath) {
  const from = normalizePath(fromDir).split('/').filter(Boolean);
  const target = normalizePath(targetPath).split('/').filter(Boolean);
  let common = 0;
  while (common < from.length && common < target.length && from[common] === target[common]) common++;
  return [...Array(from.length - common).fill('..'), ...target.slice(common)].join('/') || '.';
}

function encodeHref(path) {
  return path.split('/').map((part) => encodeURIComponent(part)).join('/');
}

function parseHref(href) {
  const hashAt = href.indexOf('#');
  const queryAt = href.indexOf('?');
  const cutAt = [hashAt, queryAt].filter((i) => i >= 0).reduce((a, b) => Math.min(a, b), href.length);
  return { path: href.slice(0, cutAt), suffix: href.slice(cutAt) };
}

function isExternalHref(href) {
  return /^(?:[a-z][a-z\d+.-]*:|\/\/|data:|mailto:|#)/i.test(href || '');
}

function packageElements(doc) {
  const root = elements(doc, 'package')[0];
  const manifest = direct(root, 'manifest');
  const spine = direct(root, 'spine');
  if (!root || !manifest || !spine) throw new Error('An EPUB package document is missing its manifest or reading order.');
  return { root, manifest, spine };
}

function itemList(manifest) {
  return Array.from(manifest.children || []).filter((item) => localName(item) === 'item');
}

function findNavigationItem(manifest) {
  return itemList(manifest).find((item) => (item.getAttribute('properties') || '').split(/\s+/).includes('nav')) || null;
}

function findNCXItem(manifest, spine) {
  const tocId = spine.getAttribute('toc');
  return (tocId && itemList(manifest).find((item) => item.getAttribute('id') === tocId))
    || itemList(manifest).find((item) => item.getAttribute('media-type') === 'application/x-dtbncx+xml')
    || null;
}

function packageVersion(root) {
  const value = root.getAttribute('version') || '2.0';
  const major = Number.parseInt(value.split('.')[0], 10);
  if (major !== 2 && major !== 3) throw new Error(`EPUB ${value} is not supported. Choose an EPUB 2 or EPUB 3 file.`);
  return major;
}

async function readPackage(file) {
  const reader = new ZipReader(new BlobReader(file));
  const entries = await reader.getEntries();
  const byPath = new Map(entries.filter((entry) => !entry.directory).map((entry) => [entry.filename, entry]));
  await rejectDRM(file, byPath);
  let opfPath = '';
  const container = byPath.get('META-INF/container.xml');
  if (container) {
    const doc = parseXML(await container.getData(new TextWriter()), 'the EPUB container file');
    opfPath = elements(doc, 'rootfile')[0]?.getAttribute('full-path') || '';
  }
  if (!opfPath || !byPath.has(opfPath)) opfPath = entries.find((entry) => entry.filename.toLowerCase().endsWith('.opf'))?.filename || '';
  if (!opfPath || !byPath.has(opfPath)) throw new Error(`${file.name} is missing its OPF package document.`);
  const opfDoc = parseXML(await byPath.get(opfPath).getData(new TextWriter()), `${file.name}'s OPF package document`);
  const { root, manifest, spine } = packageElements(opfDoc);
  const version = packageVersion(root);
  const opfDir = archiveDir(opfPath);
  const items = itemList(manifest).map((item) => ({
    element: item,
    id: item.getAttribute('id') || '',
    href: item.getAttribute('href') || '',
    mediaType: item.getAttribute('media-type') || '',
    archivePath: resolveArchivePath(opfDir, item.getAttribute('href') || ''),
  }));
  const itemById = new Map(items.map((item) => [item.id, item]));
  const spineItems = Array.from(spine.children || []).filter((item) => localName(item) === 'itemref')
    .map((ref) => ({ ref, item: itemById.get(ref.getAttribute('idref')) }))
    .filter((pair) => pair.item);
  for (const { item } of spineItems) {
    if (!byPath.has(item.archivePath)) throw new Error(`${file.name} is missing the chapter ${item.href}.`);
  }
  if (!spineItems.length) throw new Error(`${file.name} has no readable chapters in its spine.`);
  return { file, reader, entries, byPath, opfDoc, opfPath, opfDir, root, manifest, spine, version, items, itemById, spineItems };
}

async function extractTOC(book) {
  if (book.version === 3) {
    const navItem = findNavigationItem(book.manifest);
    const navPath = navItem ? resolveArchivePath(book.opfDir, navItem.getAttribute('href')) : '';
    const navEntry = book.byPath.get(navPath);
    if (navEntry) {
      const doc = parseXML(await navEntry.getData(new TextWriter()), `${book.file.name}'s EPUB 3 navigation document`);
      const tocNav = elements(doc, 'nav').find((nav) => (nav.getAttributeNS(EPUB_OPS_NS, 'type') || nav.getAttribute('epub:type') || '').split(/\s+/).includes('toc'));
      const list = tocNav && elements(tocNav, 'ol')[0];
      if (list) return { tree: readNavList(list, navPath), navPath };
    }
  }

  const ncxItem = findNCXItem(book.manifest, book.spine);
  const ncxPath = ncxItem ? resolveArchivePath(book.opfDir, ncxItem.getAttribute('href')) : '';
  const ncxEntry = book.byPath.get(ncxPath);
  if (ncxEntry) {
    const doc = parseXML(await ncxEntry.getData(new TextWriter()), `${book.file.name}'s EPUB 2 NCX`);
    const navMap = elements(doc, 'navMap')[0];
    if (navMap) return { tree: readNCXList(navMap, ncxPath), ncxPath };
  }

  return { tree: [], navPath: null, ncxPath: null };
}

async function tocFromSpine(book) {
  const tree = [];
  for (const { item } of book.spineItems) {
    const entry = book.byPath.get(item.archivePath);
    let label = item.href.split('/').pop() || 'Chapter';
    if (entry && /(?:xhtml|html|htm)$/i.test(item.href)) {
      try {
        const doc = parseXML(await entry.getData(new TextWriter()), 'a chapter');
        const heading = elements(doc, 'h1')[0] || elements(doc, 'h2')[0] || elements(doc, 'title')[0];
        if (textOf(heading)) label = textOf(heading);
      } catch { /* Use the manifest filename for malformed chapter markup. */ }
    }
    tree.push({ label, target: item.archivePath, suffix: '', children: [] });
  }
  return tree;
}

function tocTarget(documentPath, href) {
  if (!href || !parseHref(href).path || isExternalHref(href)) return null;
  return resolveArchivePath(archiveDir(documentPath), href);
}

function readNavList(list, sourceFilePath) {
  return Array.from(list.children || []).filter((li) => localName(li) === 'li').map((li) => {
    const link = Array.from(li.children || []).find((child) => ['a', 'span'].includes(localName(child)));
    const anchor = link && localName(link) === 'a' ? link.getAttribute('href') : '';
    const nested = Array.from(li.children || []).find((child) => localName(child) === 'ol');
    return {
      label: textOf(link),
      target: tocTarget(sourceFilePath, anchor),
      suffix: anchor ? parseHref(anchor).suffix : '',
      children: nested ? readNavList(nested, sourceFilePath) : [],
    };
  }).filter((node) => node.label || node.children.length);
}

function readNCXList(parent, sourceFilePath) {
  return Array.from(parent.children || []).filter((node) => localName(node) === 'navPoint').map((point) => {
    const label = elements(point, 'navLabel')[0];
    const text = label && elements(label, 'text')[0];
    const content = Array.from(point.children || []).find((child) => localName(child) === 'content');
    const src = content?.getAttribute('src') || '';
    const childPoints = Array.from(point.children || []).filter((child) => localName(child) === 'navPoint');
    const children = childPoints.length ? readNCXList({ children: childPoints }, sourceFilePath) : [];
    return {
      label: textOf(text),
      target: tocTarget(sourceFilePath, src),
      suffix: src ? parseHref(src).suffix : '',
      children,
    };
  }).filter((node) => node.label || node.children.length);
}

function mappedTarget(node, pathMap, baseNCXPath) {
  const targetPath = node.target && pathMap.get(node.target);
  if (!targetPath) return null;
  const relative = relativePath(archiveDir(baseNCXPath), targetPath);
  if (relative.split('/').includes('..')) {
    throw new Error('A merged table-of-contents link would climb out of the EPUB package directory.');
  }
  return encodeHref(relative) + node.suffix;
}

function remapTOC(nodes, pathMap) {
  return nodes.map((node) => ({
    ...node,
    target: node.target ? (pathMap.get(node.target) || null) : null,
    children: remapTOC(node.children || [], pathMap),
  })).filter((node) => node.target || node.children.length);
}

async function tocForOutput(book, sourceToc, pathMap) {
  const readingPaths = new Set(book.spineItems.map(({ item }) => item.archivePath));
  const chapterMap = new Map([...pathMap].filter(([path]) => readingPaths.has(path)));
  const mapped = remapTOC(sourceToc.tree, chapterMap);
  return mapped.length ? mapped : remapTOC(await tocFromSpine(book), chapterMap);
}

function firstTarget(node, pathMap, baseNCXPath) {
  return mappedTarget(node, pathMap, baseNCXPath)
    || (node.children || []).map((child) => firstTarget(child, pathMap, baseNCXPath)).find(Boolean)
    || '';
}

function appendNavNodes(list, nodes, pathMap, baseNCXPath, doc, ids) {
  for (const node of nodes) {
    const li = doc.createElementNS(XHTML_NS, 'li');
    const href = mappedTarget(node, pathMap, baseNCXPath);
    const label = node.label || 'Section';
    const link = href ? doc.createElementNS(XHTML_NS, 'a') : doc.createElementNS(XHTML_NS, 'span');
    if (href) link.setAttribute('href', href);
    link.textContent = label;
    link.setAttribute('id', `bf-nav-${ids.value++}`);
    li.appendChild(link);
    if (node.children.length) {
      const childList = doc.createElementNS(XHTML_NS, 'ol');
      appendNavNodes(childList, node.children, pathMap, baseNCXPath, doc, ids);
      li.appendChild(childList);
    }
    list.appendChild(li);
  }
}

function appendNCXNodes(navMap, nodes, pathMap, baseNCXPath, doc, counter) {
  for (const node of nodes) {
    const href = firstTarget(node, pathMap, baseNCXPath);
    if (!href) continue;
    const point = doc.createElementNS(NCX_NS, 'navPoint');
    point.setAttribute('id', `bf-navpoint-${counter.value}`);
    point.setAttribute('playOrder', String(counter.value++));
    const label = doc.createElementNS(NCX_NS, 'navLabel');
    const text = doc.createElementNS(NCX_NS, 'text');
    text.textContent = node.label || 'Section';
    label.appendChild(text);
    point.appendChild(label);
    const content = doc.createElementNS(NCX_NS, 'content');
    content.setAttribute('src', href);
    point.appendChild(content);
    navMap.appendChild(point);
    if (node.children.length) appendNCXNodes(point, node.children, pathMap, baseNCXPath, doc, counter);
  }
}

function makeNavDocument(nodes, pathMap, navPath) {
  const doc = document.implementation.createDocument(XHTML_NS, 'html');
  const root = doc.documentElement;
  root.setAttribute('xmlns:epub', EPUB_OPS_NS);
  const head = doc.createElementNS(XHTML_NS, 'head');
  const title = doc.createElementNS(XHTML_NS, 'title');
  title.textContent = 'Contents';
  head.appendChild(title);
  const body = doc.createElementNS(XHTML_NS, 'body');
  const nav = doc.createElementNS(XHTML_NS, 'nav');
  nav.setAttributeNS(EPUB_OPS_NS, 'epub:type', 'toc');
  nav.setAttribute('id', 'toc');
  const heading = doc.createElementNS(XHTML_NS, 'h1');
  heading.textContent = 'Contents';
  nav.appendChild(heading);
  const list = doc.createElementNS(XHTML_NS, 'ol');
  appendNavNodes(list, nodes, pathMap, navPath, doc, { value: 1 });
  nav.appendChild(list);
  body.appendChild(nav);
  root.appendChild(head);
  root.appendChild(body);
  return new XMLSerializer().serializeToString(doc);
}

function ncxDepth(nodes, pathMap, ncxPath, level = 1) {
  let depth = 1;
  for (const node of nodes) {
    if (!firstTarget(node, pathMap, ncxPath)) continue;
    depth = Math.max(depth, level);
    depth = Math.max(depth, ncxDepth(node.children || [], pathMap, ncxPath, level + 1));
  }
  return depth;
}

function ncxMeta(doc, head, name, content) {
  const meta = doc.createElementNS(NCX_NS, 'meta');
  meta.setAttribute('name', name);
  meta.setAttribute('content', content);
  head.appendChild(meta);
}

function makeNCX(nodes, pathMap, ncxPath, publicationId) {
  const doc = document.implementation.createDocument(NCX_NS, 'ncx');
  const root = doc.documentElement;
  root.setAttribute('version', '2005-1');
  const head = doc.createElementNS(NCX_NS, 'head');
  ncxMeta(doc, head, 'dtb:uid', publicationId || 'bibliofuse-merged');
  ncxMeta(doc, head, 'dtb:depth', String(ncxDepth(nodes, pathMap, ncxPath)));
  ncxMeta(doc, head, 'dtb:totalPageNumber', '0');
  ncxMeta(doc, head, 'dtb:maxPageNumber', '0');
  const docTitle = doc.createElementNS(NCX_NS, 'docTitle');
  const docTitleText = doc.createElementNS(NCX_NS, 'text');
  docTitleText.textContent = 'Merged contents';
  docTitle.appendChild(docTitleText);
  const navMap = doc.createElementNS(NCX_NS, 'navMap');
  appendNCXNodes(navMap, nodes, pathMap, ncxPath, doc, { value: 1 });
  root.appendChild(head);
  root.appendChild(docTitle);
  root.appendChild(navMap);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE ncx PUBLIC "-//NISO//DTD ncx 2005-1//EN" "http://www.daisy.org/z3986/2005/ncx-2005-1.dtd">\n${new XMLSerializer().serializeToString(doc)}`;
}

function fixReferences(text, sourcePath, pathMap) {
  const sourceOutputPath = pathMap.get(sourcePath) || sourcePath;
  const sourceDir = archiveDir(sourcePath);
  const outputDir = archiveDir(sourceOutputPath);
  const replaceHref = (href) => {
    if (isExternalHref(href)) return href;
    const { path, suffix } = parseHref(href);
    if (!path) return href;
    const target = pathMap.get(resolveArchivePath(sourceDir, path));
    if (!target) return href;
    return encodeHref(relativePath(outputDir, target)) + suffix;
  };
  let output = text.replace(/\b(href|src|poster)=(['"])([^'"]+)\2/gi, (full, attr, quote, href) => `${attr}=${quote}${replaceHref(href)}${quote}`);
  output = output.replace(/url\(\s*(['"]?)([^)'"\s]+)\1\s*\)/gi, (full, quote, href) => `url(${quote}${replaceHref(href)}${quote})`);
  output = output.replace(/(@import\s+)(['"])([^'"]+)\2/gi, (full, prefix, quote, href) => `${prefix}${quote}${replaceHref(href)}${quote}`);
  return output;
}

async function compressWithCanvas(blob, ext, settings) {
  const bitmap = await createImageBitmap(blob);
  try {
    const shortest = Math.min(bitmap.width, bitmap.height);
    const scale = Math.min(1, Number(settings.maxSize) / shortest);
    if (scale === 1 && !settings.grayscale && ext !== 'png') return null;

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas image processing is unavailable.');
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    if (settings.grayscale) {
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      for (let offset = 0; offset < pixels.data.length; offset += 4) {
        const gray = 0.2126 * pixels.data[offset] + 0.7152 * pixels.data[offset + 1] + 0.0722 * pixels.data[offset + 2];
        pixels.data.fill(gray, offset, offset + 3);
      }
      context.putImageData(pixels, 0, 0);
    }
    const jpeg = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8));
    if (jpeg?.type !== 'image/jpeg') throw new Error('Canvas could not encode a JPEG.');
    return jpeg;
  } finally {
    bitmap.close();
  }
}

async function compressWithVips(blob, ext, vips, settings) {
  let image;
  try {
    image = vips.Image.newFromBuffer(await blob.arrayBuffer());
    const shortest = Math.min(image.width, image.height);
    const needsResize = shortest > Number(settings.maxSize);
    if (!needsResize && !settings.grayscale && ext !== 'png') return null;
    if (needsResize) {
      const previous = image;
      image = image.resize(Number(settings.maxSize) / shortest, { kernel: vips.Kernel.lanczos3 });
      previous.delete();
    }
    if (settings.grayscale) {
      const previous = image;
      image = image.colourspace('b-w');
      previous.delete();
    }
    return new Blob([image.writeToBuffer('.jpg', { Q: 80 })], { type: 'image/jpeg' });
  } finally {
    image?.delete();
  }
}

const rasterTypes = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

async function optimizeBookImages(book, pathMap, settings, getVips, onImageSkipped) {
  const optimized = new Map();
  if (!(Number(settings.maxSize) > 0)) return optimized;
  const occupied = new Set(pathMap.values());
  for (const item of book.items) {
    const ext = item.archivePath.split('.').pop().toLowerCase();
    const type = rasterTypes[ext];
    const destination = pathMap.get(item.archivePath);
    if (!type || !item.mediaType.startsWith('image/') || !destination || optimized.has(item.archivePath)) continue;

    const jpegPath = /\.jpe?g$/i.test(destination) ? destination : destination.replace(/\.[^/.]+$/, '.jpg');
    if (jpegPath !== destination && occupied.has(jpegPath)) continue;
    const source = await book.byPath.get(item.archivePath).getData(new BlobWriter());
    const vips = await getVips();
    let jpeg;
    try {
      jpeg = vips ? await compressWithVips(source, ext, vips, settings)
        : await compressWithCanvas(source.slice(0, source.size, type), ext, settings);
    } catch (error) {
      onImageSkipped(error);
    }
    if (!jpeg) continue;
    occupied.delete(destination);
    occupied.add(jpegPath);
    pathMap.set(item.archivePath, jpegPath);
    optimized.set(item.archivePath, jpeg);
  }
  return optimized;
}

async function copyBookEntry(entry, writer, pathMap, images, rewriteLinks, fillTitle = null) {
  const destination = pathMap.get(entry.filename);
  const image = images.get(entry.filename);
  if (image) {
    await writer.add(destination, new BlobReader(image));
  } else if (/\.(?:xhtml|html|htm)$/i.test(entry.filename)) {
    let text = await entry.getData(new TextWriter());
    if (rewriteLinks) text = fixReferences(text, entry.filename, pathMap);
    text = unwrapBodySpan(text);
    if (fillTitle) text = fillEmptyTitle(text, fillTitle);
    await writer.add(destination, new TextReader(text));
  } else if (rewriteLinks && /\.(?:css|svg)$/i.test(entry.filename)) {
    const source = await entry.getData(new TextWriter());
    await writer.add(destination, new TextReader(fixReferences(source, entry.filename, pathMap)));
  } else {
    await writer.add(destination, new BlobReader(await entry.getData(new BlobWriter())));
  }
}

export async function processMergeEPUB(files, settings, loadVips, onProgress, onImageSkipped = () => {}) {
  if (files.length < 2) throw new Error('Choose at least two EPUB files to merge.');
  const books = [];
  let lastProgress = 0;
  const reportProgress = (value) => {
    lastProgress = Math.max(lastProgress, Math.min(100, value));
    onProgress(lastProgress);
  };
  reportProgress(1);
  for (const file of files) {
    books.push(await readPackage(file));
    reportProgress(Math.min(4, books.length));
  }

  const outputVersion = books.some((book) => book.version === 3) ? 3 : 2;
  const base = books[0];
  const { root, manifest: baseManifest, spine: baseSpine } = packageElements(base.opfDoc);
  const outputLayout = packageLayout(root);
  const baseToc = await extractTOC(base);
  const baseNavItem = findNavigationItem(baseManifest);
  // A book can also read its navigation document as a chapter. It then stays a resource and
  // only gives up the `nav` property; removing it would leave an itemref pointing nowhere.
  const baseNavInSpine = Boolean(baseNavItem) && base.spineItems.some(({ item }) => item.element === baseNavItem);
  const baseNCXItem = findNCXItem(baseManifest, baseSpine);
  const defaultDir = base.opfDir ? `${base.opfDir}/` : '';
  const sourceBaseNavPath = baseNavInSpine ? null : baseNavItem
    ? resolveArchivePath(base.opfDir, baseNavItem.getAttribute('href'))
    : baseToc.navPath;
  const sourceBaseNCXPath = baseNCXItem
    ? resolveArchivePath(base.opfDir, baseNCXItem.getAttribute('href'))
    : baseToc.ncxPath;
  const supersededTocPaths = new Set([sourceBaseNavPath, sourceBaseNCXPath].filter(Boolean));
  const occupiedPaths = new Set(base.entries
    .filter((entry) => !entry.directory && entry.filename !== base.opfPath
      && !supersededTocPaths.has(entry.filename))
    .map((entry) => entry.filename));
  const baseNavPath = uniqueArchivePath(`${defaultDir}nav.xhtml`, occupiedPaths);
  occupiedPaths.add(baseNavPath);
  const baseNCXPath = uniqueArchivePath(`${defaultDir}toc.ncx`, occupiedPaths);
  occupiedPaths.add(baseNCXPath);
  const outputToc = [];
  if (baseNavItem && !baseNavInSpine) baseManifest.removeChild(baseNavItem);
  if (baseNCXItem) baseManifest.removeChild(baseNCXItem);

  const writer = new ZipWriter(new BlobWriter('application/epub+zip'));
  await writer.add('mimetype', new TextReader('application/epub+zip'), {
    level: 0, extendedTimestamp: false, dataDescriptor: false,
  });

  const totalResources = books.reduce((sum, book) => sum + book.items.length, 0);
  let completed = 0;
  let vipsStartup;
  const getVips = () => {
    vipsStartup ??= Promise.resolve().then(loadVips).catch((error) => {
      console.warn('EPUB merge will use Canvas for image processing.', error);
      return null;
    });
    return vipsStartup;
  };

  // Keep the first book's archive layout while applying the same image settings to every input.
  const firstTocPaths = new Set([sourceBaseNavPath, sourceBaseNCXPath].filter(Boolean));
  const basePathMap = new Map(base.entries.filter((entry) => !entry.directory)
    .map((entry) => [entry.filename, entry.filename]));
  const baseImages = await optimizeBookImages(base, basePathMap, settings, getVips, onImageSkipped);
  for (const item of base.items) {
    if (!baseImages.has(item.archivePath)) continue;
    item.element.setAttribute('media-type', 'image/jpeg');
    if (basePathMap.get(item.archivePath) !== item.archivePath) {
      item.element.setAttribute('href', encodeHref(relativePath(base.opfDir, basePathMap.get(item.archivePath))));
    }
  }
  if (outputVersion === 3) {
    for (const item of base.items) {
      if (item.element.parentNode !== baseManifest) continue;
      const properties = await packageItemProperties(base, item, outputVersion);
      if (properties) item.element.setAttribute('properties', properties);
      else item.element.removeAttribute('properties');
    }
  }
  for (const reference of elements(direct(root, 'guide'), 'reference')) {
    const href = reference.getAttribute('href');
    if (!href || isExternalHref(href)) continue;
    const source = resolveArchivePath(base.opfDir, href);
    const target = basePathMap.get(source);
    if (target && target !== source) {
      reference.setAttribute('href', encodeHref(relativePath(base.opfDir, target)) + parseHref(href).suffix);
    }
  }
  const fillChapterTitles = outputVersion === 3;
  const baseChapterTitles = chapterTitleMap(baseToc.tree);
  const baseBookTitle = packageTitle(root);
  for (const entry of base.entries) {
    if (entry.directory || entry.filename === 'mimetype' || entry.filename === base.opfPath || firstTocPaths.has(entry.filename)) continue;
    const fillTitle = fillChapterTitles && /\.(?:xhtml|html|htm)$/i.test(entry.filename)
      ? (baseChapterTitles.get(entry.filename) || baseBookTitle || entry.filename.split('/').pop())
      : null;
    await copyBookEntry(entry, writer, basePathMap, baseImages, baseImages.size > 0, fillTitle);
  }

  const mergedResourcePaths = [...basePathMap.values()];
  outputToc.push(...await tocForOutput(base, baseToc, basePathMap));
  completed += base.items.length;
  reportProgress(4 + completed / Math.max(totalResources, 1) * 90);

  for (let bookIndex = 1; bookIndex < books.length; bookIndex++) {
    const book = books[bookIndex];
    const sourceToc = await extractTOC(book);
    const bookChapterTitles = fillChapterTitles ? chapterTitleMap(sourceToc.tree) : new Map();
    const bookTitle = fillChapterTitles ? packageTitle(book.root) : '';
    const folderBase = `${base.opfDir ? `${base.opfDir}/` : ''}BiblioFuseBooks/book-${bookIndex + 1}`;
    let folder = folderBase;
    let folderSuffix = 2;
    while (mergedResourcePaths.some((path) => path.startsWith(`${folder}/`))) {
      folder = `${folderBase}-${folderSuffix++}`;
    }
    const pathMap = new Map();
    const navItem = findNavigationItem(book.manifest);
    const ncxItem = findNCXItem(book.manifest, book.spine);
    const excludedPaths = new Set([book.opfPath]);
    if (navItem && !book.spineItems.some(({ item }) => item.element === navItem)) {
      excludedPaths.add(resolveArchivePath(book.opfDir, navItem.getAttribute('href')));
    }
    if (ncxItem) excludedPaths.add(resolveArchivePath(book.opfDir, ncxItem.getAttribute('href')));

    // Keep the full source path under a per-book directory. This avoids filename
    // collisions and leaves relative links between XHTML, stylesheets, fonts, and
    // images intact. Image-extension changes are rebased after the destination map exists.
    for (const entry of book.entries) {
      if (entry.directory || entry.filename === 'mimetype' || entry.filename === 'META-INF/container.xml' || excludedPaths.has(entry.filename)) continue;
      if (entry.filename.toLowerCase().endsWith('.opf')) continue;
      pathMap.set(entry.filename, `${folder}/${entry.filename}`);
    }

    const imageTargets = await optimizeBookImages(book, pathMap, settings, getVips, onImageSkipped);
    mergedResourcePaths.push(...pathMap.values());

    for (const entry of book.entries) {
      if (!pathMap.has(entry.filename)) continue;
      const fillTitle = fillChapterTitles && /\.(?:xhtml|html|htm)$/i.test(entry.filename)
        ? (bookChapterTitles.get(entry.filename) || bookTitle || entry.filename.split('/').pop())
        : null;
      await copyBookEntry(entry, writer, pathMap, imageTargets, true, fillTitle);
    }

    const idMap = new Map();
    const reservedIds = new Set();
    const imported = book.items.filter((item) => item.element !== ncxItem
      && item.mediaType !== 'application/x-dtbncx+xml' && pathMap.has(item.archivePath));
    // Every id is assigned before any item is written, so a fallback or media overlay that
    // points forward in the manifest still resolves.
    for (const item of imported) {
      idMap.set(item.id, uniqueManifestId(baseManifest, `bf_book_${bookIndex + 1}_${item.id || 'item'}`, reservedIds));
    }
    for (const item of imported) {
      const target = pathMap.get(item.archivePath);
      const manifestItem = base.opfDoc.createElementNS(OPF_NS, 'item');
      manifestItem.setAttribute('id', idMap.get(item.id));
      manifestItem.setAttribute('href', encodeHref(relativePath(base.opfDir, target)));
      const convertedImage = imageTargets.has(item.archivePath);
      manifestItem.setAttribute('media-type', convertedImage ? 'image/jpeg' : normalizeMediaType(item.mediaType));
      const resourceProperties = await packageItemProperties(book, item, outputVersion);
      if (resourceProperties) manifestItem.setAttribute('properties', resourceProperties);
      for (const attr of ['fallback', 'media-overlay']) {
        const mapped = idMap.get(item.element.getAttribute(attr));
        if (mapped) manifestItem.setAttribute(attr, mapped);
      }
      baseManifest.appendChild(manifestItem);
    }

    const bookLayout = packageLayout(book.root);
    for (const { ref, item } of book.spineItems) {
      const newId = idMap.get(item.id);
      if (!newId) continue;
      const newRef = base.opfDoc.createElementNS(OPF_NS, 'itemref');
      newRef.setAttribute('idref', newId);
      if (ref.hasAttribute('linear')) newRef.setAttribute('linear', ref.getAttribute('linear'));
      const properties = outputVersion === 3
        ? spineProperties(ref.getAttribute('properties'), bookLayout, outputLayout)
        : ref.getAttribute('properties');
      if (properties) newRef.setAttribute('properties', properties);
      baseSpine.appendChild(newRef);
    }

    outputToc.push(...await tocForOutput(book, sourceToc, pathMap));
    completed += book.items.length;
    reportProgress(4 + (completed / Math.max(totalResources, 1)) * 90);
  }

  // TOC targets are now output archive paths, so no source book can shadow another
  // book's chapter even when both use filenames such as Text/chapter-1.xhtml.
  const combinedPathMap = new Map(mergedResourcePaths.map((path) => [path, path]));

  if (outputVersion === 3) {
    const nav = base.opfDoc.createElementNS(OPF_NS, 'item');
    nav.setAttribute('id', (!baseNavInSpine && baseNavItem?.getAttribute('id')) || uniqueManifestId(baseManifest, 'bf_merged_nav'));
    nav.setAttribute('href', encodeHref(relativePath(base.opfDir, baseNavPath)));
    nav.setAttribute('media-type', 'application/xhtml+xml');
    nav.setAttribute('properties', 'nav');
    baseManifest.appendChild(nav);
    await writer.add(baseNavPath, new TextReader(makeNavDocument(outputToc, combinedPathMap, baseNavPath)));
  }

  if (!outputToc.length) throw new Error('No chapter targets could be included in the merged table of contents.');

  const ncx = base.opfDoc.createElementNS(OPF_NS, 'item');
  const ncxId = uniqueManifestId(baseManifest, 'bf_merged_ncx');
  ncx.setAttribute('id', ncxId);
  ncx.setAttribute('href', encodeHref(relativePath(base.opfDir, baseNCXPath)));
  ncx.setAttribute('media-type', 'application/x-dtbncx+xml');
  baseManifest.appendChild(ncx);
  baseSpine.setAttribute('toc', ncxId);
  const metadata = direct(root, 'metadata');
  const uniqueIdentifierId = root.getAttribute('unique-identifier');
  const publicationIdentifier = metadata && elements(metadata, 'identifier')
    .find((identifier) => identifier.getAttribute('id') === uniqueIdentifierId);
  await writer.add(baseNCXPath, new TextReader(makeNCX(
    outputToc, combinedPathMap, baseNCXPath, textOf(publicationIdentifier)
  )));

  root.setAttribute('version', outputVersion === 3 ? EPUB3 : '2.0');
  if (outputVersion === 3) {
    if (metadata && !elements(metadata, 'meta').some((meta) => meta.getAttribute('property') === 'dcterms:modified')) {
      const modified = base.opfDoc.createElementNS(OPF_NS, 'meta');
      modified.setAttribute('property', 'dcterms:modified');
      modified.textContent = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
      metadata.appendChild(modified);
    }
    if (!baseSpine.getAttribute('page-progression-direction')) {
      const direction = books.map((book) => book.spine.getAttribute('page-progression-direction')).find(Boolean);
      if (direction) baseSpine.setAttribute('page-progression-direction', direction);
    }
    if (base.version === 2 && metadata) upgradeMetadata(base.opfDoc, metadata);
  }

  for (const item of itemList(baseManifest)) {
    const type = item.getAttribute('media-type');
    if (type) item.setAttribute('media-type', normalizeMediaType(type));
  }
  if (outputVersion === 3) keepOneCoverImage(root, baseManifest);
  pruneGuide(root, baseManifest, base.opfDir);

  await writer.add(base.opfPath, new TextReader(new XMLSerializer().serializeToString(base.opfDoc)));
  reportProgress(100);
  return writer.close();
}

function uniqueManifestId(manifest, baseId, reserved = new Set()) {
  const used = new Set(itemList(manifest).map((item) => item.getAttribute('id')));
  let candidate = baseId;
  let suffix = 2;
  while (used.has(candidate) || reserved.has(candidate)) candidate = `${baseId}_${suffix++}`;
  reserved.add(candidate);
  return candidate;
}

function uniqueArchivePath(preferredPath, occupiedPaths) {
  const normalized = normalizePath(preferredPath);
  if (!occupiedPaths.has(normalized)) return normalized;
  const slashAt = normalized.lastIndexOf('/');
  const directory = slashAt >= 0 ? normalized.slice(0, slashAt + 1) : '';
  const filename = slashAt >= 0 ? normalized.slice(slashAt + 1) : normalized;
  const dotAt = filename.lastIndexOf('.');
  const stem = dotAt > 0 ? filename.slice(0, dotAt) : filename;
  const extension = dotAt > 0 ? filename.slice(dotAt) : '';
  let suffix = 2;
  let candidate;
  do {
    candidate = `${directory}${stem}-${suffix++}${extension}`;
  } while (occupiedPaths.has(candidate));
  return candidate;
}
