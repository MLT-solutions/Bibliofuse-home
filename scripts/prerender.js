// Prerenders every static route with headless Chrome so crawlers that don't run
// JavaScript (Googlebot's first crawl pass, curl, etc.) see the real per-page
// title/description/canonical/hreflang/JSON-LD/content instead of the blank SPA
// shell. See docs/gsc-cloudflare-findings.md for why this exists.
//
// Runs after generate-static-routes.js: that script has already written one
// index.html per route/language (all identical copies of the built shell,
// except the 80 noindex'd sister-app pages). This script overwrites each file
// with what a real browser actually renders for that URL.
import puppeteer from 'puppeteer';
import sirv from 'sirv';
import { createServer } from 'http';
import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const distDir = join(__dirname, '..', 'dist');

const SUPPORTED_LANGUAGES = ['en', 'es', 'fr', 'nl', 'pt', 'ru', 'zh', 'ja', 'ko', 'id', 'ms'];
const ARTICLE_SLUGS = ['kavita-reader-app-progress-bookmark-annotation-sync', 'epub-reader-iphone-no-drm', 'cbz-cbr-rar-zip-which-format-best', 'best-comic-reader-iphone-ipad', 'how-to-read-manga-on-iphone', 'read-cbz-cbr-on-iphone', 'digital-comic-library-management-guide', 'cbz-vs-cbr-vs-epub-formats-explained', 'getting-started-with-bibliofuse', 'bibliofuse-tools-tab-guide'];
const ROUTES = ['/', '/comicreader', '/comicreader/sync', '/smartdecrypt', '/smartdecrypt/changelog', '/smartdecrypt/privacy', '/contentcue', '/contentcue/changelog', '/contentcue/privacy', '/androidrequest', '/about', '/privacy', '/guide', '/nas/synology', '/komga-reader', '/nas/docker', '/kavita-reader', '/calibre-reader', '/opds-reader', '/audiobookshelf-reader', '/direct-cloud/icloud', '/direct-cloud/onedrive', '/direct-cloud/smb', '/tools', '/tools/cbz-reducer', '/tools/epub-reducer', '/tools/pdf-to-cbz', '/tools/pdf-to-jpg', '/tools/qr-generator', '/tools/cbz-cbr-pdf-to-epub', '/blog', '/features', ...ARTICLE_SLUGS.map(s => `/blog/${s}`)];

const CONCURRENCY = 3;
const MAX_RETRIES = 3;
const PAGE_LOAD_TIMEOUT_MS = Number(process.env.PRERENDER_PAGE_LOAD_TIMEOUT_MS || 60000);
const SEO_READY_TIMEOUT_MS = Number(process.env.PRERENDER_SEO_READY_TIMEOUT_MS || 60000);

// Prerender only the pages that are actually asking to be indexed.
//
// Prerendering exists so crawlers that don't run JavaScript see real content instead of
// the blank SPA shell. A page carrying `noindex` has no such crawler to serve: Google is
// told to skip it, and real visitors run JS and get the same rendered result either way.
// generate-static-routes.js already writes the noindex tag directly into those files
// before this step runs, so skipping them loses no signal.
//
// This matters because the split is lopsided. Of 902 route/locale combinations, 616 (68%)
// were noindexed — 7 entire locales plus the tool pages and retired app stubs — so more
// than two thirds of a 13-15 minute build was spent rendering pages nobody would ever
// crawl. Skipping them cuts the build to ~286 pages.
//
// Keep these two sets in sync with generate-static-routes.js.
const INDEXED_LANGUAGES = ['en', 'es', 'fr', 'ja'];
const NOINDEX_NON_EN_ROUTES = new Set([
    '/guide',
    '/tools', '/tools/cbz-reducer', '/tools/epub-reducer', '/tools/pdf-to-cbz',
    '/tools/pdf-to-jpg', '/tools/qr-generator',
    '/smartdecrypt/changelog', '/smartdecrypt/privacy',
    '/contentcue/changelog', '/contentcue/privacy',
]);
const NOINDEX_ALL_LOCALES_ROUTES = new Set(['/androidrequest', '/smartdecrypt', '/contentcue']);

function isIndexed(lang, route) {
    if (!INDEXED_LANGUAGES.includes(lang)) return false;
    if (NOINDEX_ALL_LOCALES_ROUTES.has(route)) return false;
    if (lang !== 'en' && NOINDEX_NON_EN_ROUTES.has(route)) return false;
    return true;
}

const jobs = [];
let skipped = 0;
for (const lang of SUPPORTED_LANGUAGES) {
    for (const route of ROUTES) {
        if (!isIndexed(lang, route)) { skipped += 1; continue; }
        const urlPath = route === '/' ? `/${lang}/` : `/${lang}${route}/`;
        const file = route === '/' ? join(distDir, lang, 'index.html') : join(distDir, lang, route.slice(1), 'index.html');
        jobs.push({ urlPath, file, lang });
    }
}

// Every SEO-managed title is `${title} | BiblioFuse` (see src/components/SEO.jsx
// fullTitle) while the unrendered shell's static title has no " | " separator at
// all — so waiting for that substring is a reliable, app-data-driven proxy for
// "Helmet has committed its updates for this specific page," regardless of how
// long a heavier page (Home, blog posts with data fetches) takes to settle.
// (networkidle0 alone isn't enough: it can fire before Helmet's effect commits
// on pages with more component/effect depth.)
async function renderJob(browser, baseUrl, { urlPath, file, lang }) {
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        // Each page gets its own browser context so cookies and localStorage are NOT
        // shared between concurrently-rendering tabs. i18n.js detects language in the
        // order queryString -> cookie -> localStorage -> navigator -> htmlTag -> path,
        // and caches the result to localStorage+cookie — so on a shared context a tab
        // that just rendered /zh/ leaves i18nextLng=zh behind, and the next tab picks
        // that up before App.jsx's changeLanguage(lang) effect corrects it. Helmet can
        // commit the wrong-language <title> in that window, and we snapshot it.
        // Observed live: /ja/ captured Chinese copy, /ko/ captured Japanese.
        const context = await browser.createBrowserContext();
        const page = await context.newPage();
        const closeAll = async () => { await page.close().catch(() => {}); await context.close().catch(() => {}); };
        try {
            await page.goto(`${baseUrl}${urlPath}`, { waitUntil: 'networkidle0', timeout: PAGE_LOAD_TIMEOUT_MS });
            // Wait for Helmet AND for the document language to match this URL's locale,
            // so a wrong-language render can never satisfy the readiness check.
            await page.waitForFunction(
                (expected) => document.title.includes(' | BiblioFuse') && document.documentElement.lang === expected,
                { timeout: SEO_READY_TIMEOUT_MS },
                lang,
            );
            // Small buffer so any Helmet tags that commit alongside title (canonical,
            // hreflang, JSON-LD) are flushed too.
            await new Promise((resolve) => setTimeout(resolve, 150));

            const html = await page.content();
            const langOk = new RegExp(`<html[^>]*\\blang="${lang}"`).test(html);
            const rendered = html.includes(' | BiblioFuse</title>') && !/<div id="root">\s*<\/div>/.test(html) && langOk;
            if (!rendered && attempt < MAX_RETRIES) {
                await closeAll();
                continue; // retry: Helmet never committed, root never mounted, or wrong locale
            }
            if (!rendered) {
                await closeAll();
                return { urlPath, ok: false, error: langOk ? 'SEO title/root readiness check failed' : `locale mismatch (expected ${lang})` };
            }
            writeFileSync(file, html, 'utf-8');
            await closeAll();
            return { urlPath, ok: rendered };
        } catch (err) {
            await closeAll();
            if (attempt === MAX_RETRIES) {
                return { urlPath, ok: false, error: err.message };
            }
        }
    }
    return { urlPath, ok: false };
}

async function runPool(browser, baseUrl, allJobs) {
    const results = [];
    let index = 0;
    let completed = 0;
    async function worker() {
        while (index < allJobs.length) {
            const job = allJobs[index++];
            results.push(await renderJob(browser, baseUrl, job));
            completed += 1;
            if (completed % 50 === 0 || completed === allJobs.length) {
                console.log(`   ${completed}/${allJobs.length} pages processed`);
            }
        }
    }
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    return results;
}

async function main() {
    const serve = sirv(distDir, { single: false, etag: true });
    const server = createServer(serve);
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();
    const baseUrl = `http://localhost:${port}`;

    const browser = await puppeteer.launch({ headless: true });

    console.log(`🖨  Prerendering ${jobs.length} indexable pages (concurrency ${CONCURRENCY}); skipped ${skipped} noindexed`);
    const results = await runPool(browser, baseUrl, jobs);

    await browser.close();
    server.close();

    const failed = results.filter((r) => !r.ok);
    console.log(`✅ Prerendered ${results.length - failed.length}/${results.length} pages`);
    if (failed.length > 0) {
        console.error(`❌ ${failed.length} pages failed prerender; refusing to publish incomplete SEO HTML:`);
        failed.slice(0, 20).forEach((f) => console.log(`   ${f.urlPath}${f.error ? ` — ${f.error}` : ''}`));
        process.exit(1);
    }
}

main().catch((err) => {
    console.error('Prerender failed:', err);
    process.exit(1);
});
