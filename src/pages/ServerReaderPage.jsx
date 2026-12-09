// A "<server> reader" landing page, for people searching for an app that opens their
// self-hosted library. Everything specific to the server lives in `redesign.<id>Page`, so
// another server is a new strings block, two images and an entry in data/server-pages.js.
//
// Menu paths, field names and sync claims must match the apps (bibliofuse_iosv2 and
// bibliofuse-android-native, docs/features/remote-catalog.md) — re-check when they change.
//
// Images are per language: add-server-ios.<lang>.jpg and og.<lang>.jpg, the bare name
// being English.
import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SEO from '../components/SEO';
import { SERVER_PAGES } from '../data/server-pages';

const APP_STORE_URL = 'https://apps.apple.com/app/bibliofuse-reader-compress/id6758330093';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.MLOGICTECH.bibliofusereader';

// Copy in the locale file carries <strong> and <code>.
function Rich({ text }) {
    return <span dangerouslySetInnerHTML={{ __html: text }} />;
}

function StoreBadges({ t }) {
    return (
        <div className="flex flex-wrap items-center gap-3">
            <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">
                <img src="/image/Download_on_the_App_Store_Badge.svg.png" alt={t('redesign.altTexts.appStore')} className="h-11 w-auto object-contain" />
            </a>
            <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">
                <img src="/image/Playstore.png" alt={t('redesign.altTexts.googlePlay')} className="h-11 w-auto object-contain" />
            </a>
        </div>
    );
}

export default function ServerReaderPage({ id }) {
    const { t } = useTranslation();
    const { lang = 'en' } = useParams();
    const p = t(`redesign.${id}Page`, { returnObjects: true });
    const { path } = SERVER_PAGES.find((page) => page.id === id);
    const suffix = lang === 'en' ? '' : `.${lang}`;
    // The app has no translations for its Calibre strings yet, so a localized capture would
    // show raw keys. Use the per-language shot once iOS Localizable.xcstrings has them.
    const shotSuffix = id === 'calibre' ? '' : suffix;

    return (
        <div className="min-h-screen bg-white text-slate-950">
            <SEO
                title={p.seoTitle}
                description={p.seoDesc}
                canonical={path}
                schemaType="website"
                image={`/image/${id}/og${suffix}.jpg`}
                imageWidth={1200}
                imageHeight={630}
                faqItems={p.faq}
                breadcrumbs={[
                    { name: 'BiblioFuse', url: `https://bibliofuse.com/${lang}/` },
                    { name: p.breadcrumb, url: `https://bibliofuse.com/${lang}${path}` },
                ]}
            />

            <section className="mx-auto max-w-4xl px-4 pb-10 pt-28 sm:px-6 lg:px-8">
                <h1 className="text-[clamp(1.9rem,4.2vw,2.8rem)] font-black leading-[1.06] tracking-tight">{p.h1}</h1>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">{p.intro}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                    {p.pills.map((pill) => (
                        <li key={pill} className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700">
                            {pill}
                        </li>
                    ))}
                </ul>
                <div className="mt-6">
                    <StoreBadges t={t} />
                </div>
            </section>

            <section className="border-t border-slate-100 bg-[#f8fafc] py-12">
                <div className="mx-auto grid max-w-4xl gap-8 px-4 sm:px-6 md:grid-cols-[1fr_260px] lg:px-8">
                    <div>
                        <h2 className="text-lg font-black tracking-tight">{p.setupTitle}</h2>
                        <div className="mt-5 space-y-4 [&_code]:break-words [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1 [&_strong]:font-semibold [&_strong]:text-slate-900">
                            {p.setup.map((platform) => (
                                <div key={platform.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                                    <h3 className="text-base font-bold">{platform.title}</h3>
                                    <ol className={`mt-3 space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600 ${platform.list.length > 1 ? 'list-decimal' : 'list-disc'}`}>
                                        {platform.list.map((item) => (
                                            <li key={item}><Rich text={item} /></li>
                                        ))}
                                    </ol>
                                </div>
                            ))}
                        </div>
                        {p.qrLink && (
                            <p className="mt-4 text-sm leading-relaxed text-slate-600">
                                {p.qrBefore}
                                <Link to={`/${lang}/tools/qr-generator/`} className="font-semibold text-blue-700 underline">{p.qrLink}</Link>
                                {p.qrAfter}
                            </p>
                        )}
                    </div>
                    <figure className="mx-auto w-full max-w-[260px]">
                        <img
                            src={`/image/${id}/add-server-ios${shotSuffix}.jpg`}
                            alt={p.shotAlt}
                            width={600}
                            height={1109}
                            className="w-full rounded-3xl border border-slate-200 shadow-lg"
                        />
                        <figcaption className="mt-2 text-center text-xs text-slate-500">{p.shotCaption}</figcaption>
                    </figure>
                </div>
            </section>

            <section className="border-t border-slate-100 py-12">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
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
                    <h2 className="mt-10 text-lg font-black tracking-tight">{p.limitsTitle}</h2>
                    <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600">
                        {p.limits.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                </div>
            </section>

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
                <div className="mx-auto flex max-w-3xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
                    <h2 className="text-lg font-black tracking-tight">{p.getApp}</h2>
                    <p className="mt-2 text-sm text-slate-600">{p.getAppNote}</p>
                    <div className="mt-5">
                        <StoreBadges t={t} />
                    </div>
                    <p className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-semibold text-blue-700">
                        {p.article && <Link to={`/${lang}${p.article.to}`} className="underline">{p.article.label}</Link>}
                        <Link to={`/${lang}/comicreader/sync/`} className="underline">{p.syncLink}</Link>
                        <Link to={`/${lang}/features/`} className="underline">{p.featuresLink}</Link>
                    </p>
                    <h2 className="mt-10 text-sm font-bold text-slate-900">{t('redesign.serverNav.otherServers')}</h2>
                    <p className="mt-3 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-semibold text-blue-700">
                        {SERVER_PAGES.filter((page) => page.id !== id).map((page) => (
                            <Link key={page.id} to={`/${lang}${page.path}`} className="underline">{t(`redesign.serverNav.${page.id}`)}</Link>
                        ))}
                    </p>
                    <p className="mt-6 text-xs text-slate-500">{p.disclaimer}</p>
                </div>
            </section>
        </div>
    );
}
