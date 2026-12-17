// /nas/synology/ and /nas/docker/ — consumer setup guides for BiblioFuse NAS. The copy
// (`redesign.<id>Page`) drives the whole layout.
//
// The GitHub guides stay the technical reference; these are the short version. Menu paths,
// button names and file contents must match the NAS web UI (bibliofuse-nas internal/webui)
// and bibliofuse-nas-distribution — re-check them when either changes.
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SEO from '../components/SEO';
import { COMPOSE_YAML, ENV_FILE } from '../data/docker-files';

const APP_STORE_URL = 'https://apps.apple.com/app/bibliofuse-reader-compress/id6758330093';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.MLOGICTECH.bibliofusereader';
const GITHUB_DOCS = 'https://github.com/MLT-solutions/bibliofuse-nas-distribution/blob/main/docs/';

const PAGES = {
    synology: { path: '/nas/synology/', guide: 'synology-package' },
    docker: { path: '/nas/docker/', guide: 'docker-install' },
};

const FILES = { compose: COMPOSE_YAML, env: ENV_FILE };

// Copy in the locale file carries <strong>, <code> and the occasional <a>.
function Rich({ text }) {
    return <span dangerouslySetInnerHTML={{ __html: text }} />;
}

function stripTags(value) {
    return String(value || '').replace(/<[^>]*>/g, '');
}

function CopyLine({ value, copyLabel, copiedLabel }) {
    const [copied, setCopied] = useState(false);
    const copy = () => {
        navigator.clipboard?.writeText(value).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        });
    };
    return (
        <div className="mt-3 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <code className="min-w-0 flex-1 overflow-x-auto whitespace-pre-wrap break-words text-xs text-slate-800">{value}</code>
            <button
                type="button"
                onClick={copy}
                className="flex-shrink-0 rounded-lg bg-[#0b1220] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#152033]"
            >
                {copied ? copiedLabel : copyLabel}
            </button>
        </div>
    );
}

function Shot({ src, alt, caption, width, height }) {
    return (
        <figure>
            <img
                src={src}
                alt={alt}
                width={width}
                height={height}
                loading="lazy"
                className="w-full rounded-xl border border-slate-200 shadow-sm"
            />
            <figcaption className="mt-2 text-center text-xs text-slate-500">{caption}</figcaption>
        </figure>
    );
}

export default function NasSetupPage({ id }) {
    const { t } = useTranslation();
    const { lang = 'en' } = useParams();
    const p = t(`redesign.${id}Page`, { returnObjects: true });
    const { path, guide } = PAGES[id];

    return (
        <div className="min-h-screen bg-white text-slate-950">
            <SEO
                title={p.seoTitle}
                description={p.seoDesc}
                canonical={path}
                schemaType="website"
                image={`/image/nas/og-${id}${lang === 'en' ? '' : `.${lang}`}.jpg`}
                imageWidth={1200}
                imageHeight={630}
                faqItems={p.faq.map(({ q, a }) => ({ q, a: stripTags(a) }))}
                breadcrumbs={[
                    { name: 'BiblioFuse', url: `https://bibliofuse.com/${lang}/` },
                    { name: p.breadcrumb, url: `https://bibliofuse.com/${lang}${path}` },
                ]}
            />

            <section className="mx-auto max-w-3xl px-4 pb-10 pt-28 sm:px-6 lg:px-8">
                <h1 className="text-[clamp(1.9rem,4.2vw,2.8rem)] font-black leading-[1.06] tracking-tight">{p.h1}</h1>
                <p className="mt-4 text-base leading-relaxed text-slate-600">{p.intro}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                    {p.pills.map((pill) => (
                        <li key={pill} className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700">
                            {pill}
                        </li>
                    ))}
                </ul>

                <h2 className="mt-10 text-lg font-black tracking-tight">{p.before.title}</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 [&_a]:text-blue-700 [&_a]:underline">
                    {p.before.items.map((item) => (
                        <li key={item}><Rich text={item} /></li>
                    ))}
                </ul>
            </section>

            <section className="border-t border-slate-100 bg-[#f8fafc] py-12">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                    <h2 className="text-lg font-black tracking-tight">{p.stepsTitle}</h2>
                    <ol className="mt-5 space-y-4">
                        {p.steps.map((step, index) => (
                            <li key={step.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                                <h3 className="flex items-start gap-3 text-base font-bold">
                                    <span className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-full bg-[#0b1220] text-xs font-bold text-white">
                                        {index + 1}
                                    </span>
                                    <span className="pt-0.5">{step.title}</span>
                                </h3>
                                <div className="mt-3 text-sm leading-relaxed text-slate-600 [&_code]:break-words [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1 [&_strong]:font-semibold [&_strong]:text-slate-900">
                                    {step.intro && <p className="mb-2">{step.intro}</p>}
                                    <ul className="list-disc space-y-1.5 pl-5">
                                        {step.list.map((item) => (
                                            <li key={item}><Rich text={item} /></li>
                                        ))}
                                    </ul>
                                    {step.code && <CopyLine value={step.code} copyLabel={p.copy} copiedLabel={p.copied} />}
                                    {step.file && <CopyLine value={FILES[step.file]} copyLabel={p.copy} copiedLabel={p.copied} />}
                                    {step.after && <p className="mt-3"><Rich text={step.after} /></p>}
                                    {step.warning && (
                                        <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-amber-900">
                                            {step.warning}
                                        </p>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <section className="border-t border-slate-100 py-12">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                    <h2 className="text-lg font-black tracking-tight">{p.screens.title}</h2>
                    <div className="mt-5 space-y-6">
                        <Shot src="/image/nas/synology-web-library.jpg" alt={p.screens.libraryAlt} caption={p.screens.libraryCaption} width={1190} height={575} />
                        <Shot src="/image/nas/synology-web-reader.jpg" alt={p.screens.readerAlt} caption={p.screens.readerCaption} width={1400} height={849} />
                    </div>
                </div>
            </section>

            {Array.isArray(p.features) && (
                <section className="border-t border-slate-100 bg-white py-12">
                    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                        <h2 className="text-lg font-black tracking-tight">{p.featuresTitle}</h2>
                        <div className="mt-5 grid gap-6 sm:grid-cols-2">
                            {p.features.map((group) => (
                                <div key={group.title}>
                                    <h3 className="text-base font-bold">{group.title}</h3>
                                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600">
                                        {group.items.map((item) => (
                                            <li key={item}>{item}</li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <section className="border-t border-slate-100 bg-[#f8fafc] py-12">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                    <h2 className="text-lg font-black tracking-tight">{p.faqTitle}</h2>
                    <div className="mt-5 space-y-3">
                        {p.faq.map((item) => (
                            <details key={item.q} className="rounded-xl border border-slate-200 bg-white p-4">
                                <summary className="cursor-pointer text-sm font-semibold text-slate-900">{item.q}</summary>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            <section className="border-t border-slate-100 py-12">
                <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
                    <h2 className="text-lg font-black tracking-tight">{p.getApp}</h2>
                    <p className="mt-2 text-sm text-slate-600">{p.getAppNote}</p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                        <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">
                            <img src="/image/Download_on_the_App_Store_Badge.svg.png" alt={t('redesign.altTexts.appStore')} className="h-11 w-auto object-contain" />
                        </a>
                        <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">
                            <img src="/image/Playstore.png" alt={t('redesign.altTexts.googlePlay')} className="h-11 w-auto object-contain" />
                        </a>
                    </div>
                    <p className="mt-6">
                        <a href={`${GITHUB_DOCS}${guide}${lang === 'en' ? '' : `.${lang === 'zh' ? 'zh-CN' : lang}`}.md`} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-blue-700 underline">
                            {p.advanced}
                        </a>
                    </p>
                    <p className="mt-6 text-xs text-slate-500">{p.disclaimer}</p>
                </div>
            </section>
        </div>
    );
}
