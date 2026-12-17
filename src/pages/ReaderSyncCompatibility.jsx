import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowDownUp, BookOpen, Cloud, FolderOpen, Headphones, Server, Smartphone, Tablet } from 'lucide-react';
import SEO from '../components/SEO';
import { CLOUD_PAGES, SERVER_PAGES } from '../data/server-pages';

const SOURCES = [
  { id: 'icloud', icon: '☁' },
  { id: 'opds', icon: '▤' },
  { id: 'kavita', icon: 'K' },
  { id: 'komga', icon: '▥' },
  { id: 'calibre', icon: '▤' },
  { id: 'bibliofuse-host', icon: '▦' },
  { id: 'audiobookshelf', icon: '♪' },
];

const EBOOK_FORMATS = ['TXT', 'EPUB', 'PDF', 'CBZ', 'CBR'];
const AUDIO_FORMATS = ['M4B', 'MP3', 'M4A', 'AAC', 'FLAC', 'WAV', 'AIFF', 'CAF', 'Opus', 'OGG', 'MKA', 'AMR'];
const OVERVIEW_IMAGE = '/image/comicreader/sync-compatibility/en/sync-overview.png';

// Long-press management columns and the formats each one applies to (from the iOS
// 2.1.26 and Android 2.0.26 long-press menus). Empty sync arrays render as unsupported
// rows rather than pretending the source syncs.
const DATA = {
  icloud: {
    ebook: {
      formats: EBOOK_FORMATS,
      sync: [
        { id: 'progress', formats: EBOOK_FORMATS },
        { id: 'bookmark', formats: EBOOK_FORMATS },
        { id: 'annotation', formats: EBOOK_FORMATS },
        { id: 'tags', formats: EBOOK_FORMATS },
        { id: 'rating', formats: EBOOK_FORMATS },
      ],
      caps: [
        { id: 'open', formats: EBOOK_FORMATS },
        { id: 'offline', formats: EBOOK_FORMATS },
        { id: 'editMetadata', formats: EBOOK_FORMATS },
        { id: 'rename', formats: EBOOK_FORMATS },
        { id: 'share', formats: EBOOK_FORMATS },
        { id: 'analyze', formats: ['EPUB', 'CBZ', 'CBR'] },
        { id: 'copyToRemote', formats: EBOOK_FORMATS },
        { id: 'delete', formats: EBOOK_FORMATS },
      ],
      noteKey: 'icloudEbook',
    },
    audio: {
      formats: AUDIO_FORMATS,
      sync: [
        { id: 'listeningProgress', formats: AUDIO_FORMATS },
        { id: 'listeningStats', formats: AUDIO_FORMATS },
        { id: 'playlists', formats: AUDIO_FORMATS },
      ],
      caps: [
        { id: 'offline', formats: AUDIO_FORMATS },
        { id: 'details', formats: AUDIO_FORMATS },
        { id: 'playlists', formats: AUDIO_FORMATS },
        { id: 'collections', formats: AUDIO_FORMATS },
        { id: 'createLists', formats: AUDIO_FORMATS },
        { id: 'playFolder', formats: AUDIO_FORMATS },
        { id: 'select', formats: AUDIO_FORMATS },
      ],
      noteKey: 'icloudAudio',
    },
  },
  opds: {
    ebook: {
      formats: EBOOK_FORMATS,
      sync: [
        { id: 'progress', formats: [] },
        { id: 'bookmark', formats: [] },
        { id: 'annotation', formats: [] },
        { id: 'tags', formats: [] },
        { id: 'rating', formats: [] },
      ],
      caps: [
        { id: 'offline', formats: EBOOK_FORMATS },
        { id: 'folderSync', formats: EBOOK_FORMATS },
        { id: 'select', formats: EBOOK_FORMATS },
      ],
      noteKey: 'opdsEbook',
    },
    audio: {
      formats: AUDIO_FORMATS,
      sync: [
        { id: 'listeningProgress', formats: [] },
        { id: 'listeningStats', formats: [] },
        { id: 'playlists', formats: [] },
      ],
      caps: [
        { id: 'offline', formats: [] },
        { id: 'details', formats: [] },
        { id: 'playlists', formats: [] },
        { id: 'collections', formats: [] },
      ],
      noteKey: 'opdsAudio',
    },
  },
  kavita: {
    ebook: {
      formats: EBOOK_FORMATS,
      sync: [
        { id: 'progress', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
        { id: 'bookmark', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
        { id: 'annotation', formats: ['EPUB'] },
        { id: 'tags', formats: [] },
        { id: 'rating', formats: [] },
      ],
      caps: [
        { id: 'offline', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
        { id: 'folderSync', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
        { id: 'markRead', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
        { id: 'collections', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
        { id: 'readingLists', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
        { id: 'wantToRead', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
        { id: 'createLists', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
        { id: 'removeFromList', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
      ],
      noteKey: 'kavita',
    },
    audio: null,
  },
  komga: {
    ebook: {
      formats: EBOOK_FORMATS,
      sync: [
        { id: 'progress', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
        { id: 'bookmark', formats: [] },
        { id: 'annotation', formats: [] },
        { id: 'tags', formats: [] },
        { id: 'rating', formats: [] },
      ],
      caps: [
        { id: 'offline', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
        { id: 'folderSync', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
        { id: 'markRead', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
        { id: 'collections', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
        { id: 'readingLists', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
        { id: 'createLists', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
        { id: 'removeFromList', formats: ['EPUB', 'PDF', 'CBZ', 'CBR'] },
      ],
      noteKey: 'komga',
    },
    audio: null,
  },
  calibre: {
    ebook: {
      formats: EBOOK_FORMATS,
      sync: [
        { id: 'progress', formats: ['TXT', 'EPUB', 'CBZ', 'CBR'] },
        { id: 'bookmark', formats: ['TXT', 'EPUB', 'CBZ', 'CBR'] },
        { id: 'annotation', formats: ['TXT', 'EPUB'] },
        { id: 'tags', formats: [] },
        { id: 'rating', formats: [] },
      ],
      caps: [
        { id: 'offline', formats: ['TXT', 'EPUB', 'CBZ', 'CBR'] },
        { id: 'folderSync', formats: ['TXT', 'EPUB', 'CBZ', 'CBR'] },
        { id: 'select', formats: ['TXT', 'EPUB', 'CBZ', 'CBR'] },
      ],
      noteKey: 'calibre',
    },
    audio: null,
  },
  'bibliofuse-host': {
    ebook: {
      formats: EBOOK_FORMATS,
      sync: [
        { id: 'progress', formats: EBOOK_FORMATS },
        { id: 'bookmark', formats: EBOOK_FORMATS },
        { id: 'annotation', formats: EBOOK_FORMATS },
        { id: 'tags', formats: EBOOK_FORMATS },
        { id: 'rating', formats: EBOOK_FORMATS },
      ],
      caps: [
        { id: 'open', formats: EBOOK_FORMATS },
        { id: 'offline', formats: EBOOK_FORMATS },
        { id: 'saveCopy', formats: EBOOK_FORMATS },
        { id: 'editMetadata', formats: EBOOK_FORMATS },
        { id: 'rename', formats: EBOOK_FORMATS },
        { id: 'analyze', formats: ['EPUB', 'CBZ', 'CBR'] },
        { id: 'delete', formats: EBOOK_FORMATS },
        { id: 'folderSync', formats: EBOOK_FORMATS },
      ],
      noteKey: 'host',
    },
    audio: null,
  },
  audiobookshelf: {
    ebook: null,
    audio: {
      formats: AUDIO_FORMATS,
      sync: [
        { id: 'listeningProgress', formats: AUDIO_FORMATS },
        { id: 'audioBookmarks', formats: AUDIO_FORMATS },
        { id: 'listeningStats', formats: AUDIO_FORMATS },
        { id: 'playlists', formats: AUDIO_FORMATS },
      ],
      caps: [
        { id: 'details', formats: AUDIO_FORMATS },
        { id: 'offline', formats: AUDIO_FORMATS },
        { id: 'playlists', formats: AUDIO_FORMATS },
        { id: 'collections', formats: AUDIO_FORMATS },
        { id: 'createLists', formats: AUDIO_FORMATS },
        { id: 'markFinished', formats: AUDIO_FORMATS },
        { id: 'select', formats: AUDIO_FORMATS },
      ],
      noteKey: 'abs',
    },
  },
};

function SyncOverview({ copy }) {
  const overview = copy.overview;
  return (
    <section aria-labelledby="sync-overview-heading" className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8">
      <h2 id="sync-overview-heading" className="text-2xl font-black tracking-tight">{overview.heading}</h2>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="flex flex-col justify-center rounded-2xl bg-blue-50 p-4 text-center">
          <Cloud className="mx-auto text-blue-700" size={32} aria-hidden="true" />
          <p className="mt-2 font-bold">{overview.remote}</p>
          <ArrowDownUp className="mx-auto my-3 text-teal-700" size={24} aria-hidden="true" />
          <div className="grid grid-cols-2 gap-2">
            {[[Smartphone, overview.direct], [Tablet, overview.download]].map(([Icon, label]) => (
              <div key={label} className="rounded-xl bg-white p-3 text-sm font-bold">
                <Icon className="mx-auto mb-2 text-blue-700" size={24} aria-hidden="true" />
                {label}
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-slate-700">{overview.reconnect}</p>
        </div>
        <div className="space-y-3">
          <div className="rounded-2xl bg-amber-50 p-4">
            <h3 className="flex items-center gap-2 font-bold"><FolderOpen size={20} aria-hidden="true" />{overview.sidecars}</h3>
            <p className="mt-1 text-sm font-semibold">{copy.sources[0]}</p>
            <p className="mt-2 text-sm text-slate-700">{overview.keepTogether}</p>
            <ul className="mt-2 space-y-1 break-all font-mono text-xs text-slate-800">
              {['Book.epub', 'Book.epub.meta', 'Book.epub.annotations.json',
                'Book.epub.annotations.rich-v1.json', 'Book.epub.reading-stats.json', 'Book.epub.annotations-assets-v1/'].map(file => <li key={file}>{file}</li>)}
            </ul>
            <p className="mt-2 text-xs text-slate-700">{overview.optional}</p>
          </div>
          <div className="rounded-2xl bg-teal-50 p-4">
            <h3 className="flex items-center gap-2 font-bold"><Server size={20} aria-hidden="true" />{overview.api}</h3>
            <p className="mt-1 text-sm font-semibold">{copy.sources.slice(2).join(' · ')}</p>
            <p className="mt-2 text-sm text-slate-700">{overview.apiDetail}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function EmptyTable({ tab, sourceName, copy }) {
  const isAudio = tab === 'audiobook';
  const Icon = isAudio ? Headphones : BookOpen;
  const message = (isAudio ? copy.notSupportedAudio : copy.notSupportedEbook).replace('{{source}}', sourceName);
  return (
    <div className="overflow-hidden rounded-2xl border border-dashed border-slate-200 bg-slate-50">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
            <th scope="col" className="px-4 py-3 sm:px-5">{isAudio ? copy.tabs.audiobook : copy.tabs.ebook}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="px-4 py-10 text-center sm:px-5">
              <Icon className="mx-auto text-slate-300" size={28} aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-slate-600">{message}</p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function MatrixTable({ formats, columns, labels, copy, caption }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-max border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
            <th scope="col" className="sticky left-0 z-10 bg-slate-50 px-4 py-3 pr-5 text-left sm:px-5">{copy.formatHeader}</th>
            {columns.map((column) => (
              <th key={column.id} scope="col" className="px-3 py-3 text-center align-bottom font-bold sm:px-4">
                {labels[column.id]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {formats.map((format) => (
            <tr key={format} className="border-b border-slate-100 last:border-0">
              <th scope="row" className="sticky left-0 z-10 bg-white px-4 py-3 pr-5 text-left text-sm font-bold text-slate-900 sm:px-5">{format}</th>
              {columns.map((column) => {
                const supported = column.formats.includes(format);
                return (
                  <td key={column.id} className={`px-3 py-3 text-center sm:px-4 ${supported ? 'text-emerald-600' : 'text-slate-300'}`}>
                    <span aria-hidden="true" className="text-base font-black leading-none">{supported ? '✓' : '—'}</span>
                    <span className="sr-only">{supported ? copy.supported : copy.notSupported}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TabPanels({ config, copy }) {
  if (!config) return null;
  return (
    <div className="space-y-7">
      <div>
        <h3 className="text-sm font-black uppercase tracking-[0.12em] text-slate-500">{copy.syncHeading}</h3>
        <div className="mt-3">
          <MatrixTable
            formats={config.formats}
            columns={config.sync}
            labels={copy.syncActions}
            copy={copy}
            caption={`${copy.syncHeading} — ${config.formats.join(', ')}`}
          />
        </div>
      </div>
      <div>
        <h3 className="text-sm font-black uppercase tracking-[0.12em] text-slate-500">{copy.managementHeading}</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">{copy.managementCaption}</p>
        <div className="mt-3">
          <MatrixTable
            formats={config.formats}
            columns={config.caps}
            labels={copy.capabilities}
            copy={copy}
            caption={`${copy.managementHeading} — ${config.formats.join(', ')}`}
          />
        </div>
      </div>
      {config.noteKey && copy.sourceNotes?.[config.noteKey] && (
        <p className="rounded-2xl bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
          {copy.sourceNotes[config.noteKey]}
        </p>
      )}
    </div>
  );
}

function SourceCard({ source, copy, t, lang }) {
  const data = DATA[source.id];
  const sourceName = copy.sources[SOURCES.findIndex((item) => item.id === source.id)];
  const hasEbook = Boolean(data?.ebook);
  const hasAudio = Boolean(data?.audio);
  const [tab, setTab] = useState(hasEbook ? 'ebook' : 'audiobook');
  const config = (data?.[tab === 'audiobook' ? 'audio' : 'ebook']) ?? null;
  const links = source.id === 'icloud'
    ? CLOUD_PAGES
    : SERVER_PAGES.filter((page) => page.id === source.id);

  return (
    <article id={source.id} className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:p-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 flex-shrink-0 place-items-center rounded-xl bg-blue-50 text-xl font-black text-blue-800" aria-hidden="true">{source.icon}</span>
          <h2 className="text-xl font-black tracking-tight sm:text-2xl">{sourceName}</h2>
        </div>
        <div role="tablist" aria-label={sourceName} className="inline-flex rounded-xl bg-slate-100 p-1">
          {[
            { id: 'ebook', label: copy.tabs.ebook, Icon: BookOpen },
            { id: 'audiobook', label: copy.tabs.audiobook, Icon: Headphones },
          ].map(({ id, label, Icon }) => {
            const selected = tab === id;
            return (
              <button
                key={id}
                id={`${source.id}-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${source.id}-panel-${id}`}
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 ${selected ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
              >
                <Icon size={15} aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div id={`${source.id}-panel-${tab}`} role="tabpanel" aria-labelledby={`${source.id}-tab-${tab}`}>
        {config ? (
          <TabPanels config={config} copy={copy} />
        ) : (
          <EmptyTable tab={tab} sourceName={sourceName} copy={copy} />
        )}
      </div>

      {links.length > 0 && (
        <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
          {links.map((page) => (
            <Link key={page.id} to={`/${lang}${page.path}`} className="text-blue-700 underline">
              {t(`redesign.serverNav.${page.id}`)}: {t('redesign.serverNav.setupAndFeatures')} →
            </Link>
          ))}
        </p>
      )}
    </article>
  );
}

export default function ReaderSyncCompatibility() {
  const { t } = useTranslation();
  const { lang = 'en' } = useParams();
  const copy = t('redesign.comicReaderPage.syncCompatibility', { returnObjects: true, lng: lang });
  const imagePath = (sourceIndex) => `/image/comicreader/sync-compatibility/${lang}/${sourceIndex + 1}-${SOURCES[sourceIndex].id}.png`;

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: copy.title,
    itemListElement: SOURCES.map((source, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: copy.sources[index],
      url: `https://bibliofuse.com/${lang}/comicreader/sync/#${source.id}`,
    })),
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <SEO
        title={copy.title}
        description={copy.description}
        canonical="/comicreader/sync"
        schemaType="website"
        schemaName="BiblioFuse Reader Sync Compatibility"
        faqItems={copy.faqs}
        additionalSchemas={[itemListSchema]}
        image={lang === 'en' ? imagePath(0) : imagePath(1)}
        imageWidth={1600}
        imageHeight={1000}
        breadcrumbs={[
          { name: 'BiblioFuse', url: `https://bibliofuse.com/${lang}/` },
          { name: 'BiblioFuse Reader', url: `https://bibliofuse.com/${lang}/comicreader/` },
          { name: copy.title, url: `https://bibliofuse.com/${lang}/comicreader/sync/` },
        ]}
      />

      <section className="bg-gradient-to-br from-blue-50 via-white to-teal-50 px-4 pb-12 pt-28 sm:px-6 sm:pb-16 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <nav aria-label={copy.breadcrumbLabel} className="mb-6 text-sm text-slate-600">
            <Link to={`/${lang}/comicreader/`} className="font-semibold text-blue-700 hover:text-blue-900">BiblioFuse Reader</Link>
            <span className="px-2" aria-hidden="true">/</span>
            <span aria-current="page">{copy.breadcrumbCurrent}</span>
          </nav>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-700">{copy.eyebrow}</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-black leading-tight tracking-tight sm:text-5xl">{copy.title}</h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-slate-700">{copy.intro}</p>
          <div className="mt-6 max-w-4xl rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <h2 className="text-lg font-bold text-slate-950">{copy.platformHeading}</h2>
            <dl className="mt-3 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {copy.platforms.map(({ devices, sources }) => (
                <div key={devices}>
                  <dt className="text-sm font-bold text-slate-900">{devices}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-slate-700">{sources}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600">{copy.note}</p>
          <div className="mt-5 space-y-1.5 text-sm font-semibold text-slate-600">
            <p>{copy.formatList}</p>
            <p>{copy.audioFormatList}</p>
          </div>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8" aria-labelledby="sync-sources-heading">
        <div className="mx-auto max-w-7xl">
          <h2 id="sync-sources-heading" className="sr-only">{copy.sourcesHeading}</h2>
          <div className="space-y-10 sm:space-y-14">
            {lang === 'en' ? (
              <figure>
                <a href={OVERVIEW_IMAGE} target="_blank" rel="noreferrer" aria-label={copy.openOverview}
                  className="block overflow-hidden rounded-2xl border border-slate-200 bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
                  <img src={OVERVIEW_IMAGE} alt={copy.overviewAlt} width="1672" height="941"
                    decoding="async" className="block h-auto w-full" />
                </a>
                <figcaption className="mt-3 text-sm text-slate-700">{copy.overviewCaption}</figcaption>
              </figure>
            ) : <SyncOverview copy={copy} />}
            {SOURCES.map((source) => (
              <SourceCard key={source.id} source={source} copy={copy} t={t} lang={lang} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-12 sm:px-6 sm:py-16 lg:px-8" aria-labelledby="sync-faq-heading">
        <div className="mx-auto max-w-4xl">
          <h2 id="sync-faq-heading" className="text-3xl font-black tracking-tight">{copy.faqHeading}</h2>
          <div className="mt-6 space-y-3">
            {copy.faqs.map((faq) => (
              <details key={faq.q} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <summary className="cursor-pointer font-bold text-slate-900">{faq.q}</summary>
                <p className="mt-3 max-w-3xl leading-relaxed text-slate-700">{faq.a}</p>
              </details>
            ))}
          </div>
          <Link to={`/${lang}/comicreader/`} className="mt-8 inline-flex min-h-11 items-center rounded-xl border border-blue-700 px-5 py-3 text-sm font-bold text-blue-800 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
            {copy.backToReader}
          </Link>
        </div>
      </section>
    </div>
  );
}
