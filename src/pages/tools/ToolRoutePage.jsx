// One page component for every /tools/<slug>/ route. The tool itself is lazy-loaded so
// that a visitor landing on, say, /tools/pdf-to-jpg/ never downloads the vips-backed
// bundles for the other tools, and so the prerender step captures the page shell without
// pulling 13 MB of WASM into the build.
import React, { Suspense, lazy } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ToolPageLayout from '../../components/ToolPageLayout';
import { TOOLS } from '../../data/tools';

const APP_STORE_URL = 'https://apps.apple.com/app/bibliofuse-reader-compress/id6758330093';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.MLOGICTECH.bibliofusereader';

const TOOL_COMPONENTS = {
    'cbz-reducer': lazy(() => import('../../tools/CBZReducer.jsx')),
    'epub-reducer': lazy(() => import('../../tools/EPUBReducer.jsx')),
    'pdf-to-cbz': lazy(() => import('../../tools/PDFToCBZ.jsx')),
    'pdf-to-jpg': lazy(() => import('../../tools/PDFToJPG.jsx')),
    'qr-generator': lazy(() => import('../../tools/QrCodeGenerator.jsx')),
};

function ToolFallback() {
    return <div className="py-16 text-center text-sm text-slate-400">Loading tool…</div>;
}

function ConvertEpubPanel() {
    const { t } = useTranslation();
    const { lang = 'en' } = useParams();
    const p = t('redesign.toolsPages.cbz-cbr-pdf-to-epub.panel', { returnObjects: true });
    return (
        <div className="py-2">
            <div className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">{p.eyebrow}</div>
            <h2 className="mt-2 text-xl font-black tracking-tight text-slate-950">{p.title}</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">{p.body}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="flex flex-col items-start gap-2 rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-400">{p.iosNote}</span>
                    <img src="/image/Download_on_the_App_Store_Badge.svg.png" alt={t('redesign.altTexts.appStore')} className="h-11 w-auto object-contain" />
                    <span className="text-xs font-semibold text-blue-700">App Store →</span>
                </a>
                <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="flex flex-col items-start gap-2 rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-400">{p.androidNote}</span>
                    <img src="/image/Playstore.png" alt={t('redesign.altTexts.googlePlay')} className="h-11 w-auto object-contain" />
                    <span className="text-xs font-semibold text-blue-700">Google Play →</span>
                </a>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">{p.footnote}</p>
            <p className="mt-4 text-sm font-semibold text-blue-700">
                <Link to={`/${lang}/tools/cbz-reducer/`} className="underline">{t('redesign.toolsPages.cbz-reducer.h1')}</Link>
                <span className="mx-2 text-slate-300">·</span>
                <Link to={`/${lang}/tools/epub-reducer/`} className="underline">{t('redesign.toolsPages.epub-reducer.h1')}</Link>
                <span className="mx-2 text-slate-300">·</span>
                <Link to={`/${lang}/tools/pdf-to-cbz/`} className="underline">{t('redesign.toolsPages.pdf-to-cbz.h1')}</Link>
            </p>
        </div>
    );
}

export default function ToolRoutePage({ slug }) {
    const Tool = TOOL_COMPONENTS[slug];
    const tool = TOOLS.find((item) => item.slug === slug);
    const content = Tool ? (
        <Suspense fallback={<ToolFallback />}>
            <Tool />
        </Suspense>
    ) : slug === 'cbz-cbr-pdf-to-epub' ? (
        <ConvertEpubPanel />
    ) : null;
    return (
        <ToolPageLayout slug={slug} localized={Boolean(tool?.localized)}>
            {content}
        </ToolPageLayout>
    );
}
