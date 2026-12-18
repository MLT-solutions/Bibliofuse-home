import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const GROUPS = [
  {
    key: 'direct',
    links: [
      ['onedrive', '/direct-cloud/onedrive/'],
      ['smb', '/direct-cloud/smb/'],
      ['icloud', '/direct-cloud/icloud/'],
    ],
  },
  {
    key: 'servers',
    links: [
      ['opds', '/opds-reader/'],
      ['kavita', '/kavita-reader/'],
      ['komga', '/komga-reader/'],
      ['calibre', '/calibre-reader/'],
      ['host', '/comicreader/#setup-guide'],
    ],
  },
  {
    key: 'audio',
    links: [['audiobookshelf', '/audiobookshelf-reader/']],
  },
];

export default function StorageQuickLinks({ lang = 'en' }) {
  const { t } = useTranslation();
  const s = t('redesign.storageQuickLinks', { returnObjects: true });

  return (
    <section aria-label={s.ariaLabel} className="border-y border-slate-200/70 bg-gradient-to-r from-slate-50 via-white to-blue-50/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:gap-8 lg:px-8">
        <div className="lg:w-56 lg:flex-shrink-0">
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-blue-700">{s.eyebrow}</p>
          <h2 className="mt-1 text-base font-black leading-tight tracking-tight text-slate-950">{s.title}</h2>
          <p className="mt-0.5 text-xs leading-snug text-slate-500">{s.desc}</p>
        </div>
        <div className="grid flex-1 gap-x-6 gap-y-3 md:grid-cols-3">
          {GROUPS.map((group) => (
            <div key={group.key}>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{s.groups[group.key]}</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {group.links.map(([labelKey, to]) => (
                  <Link
                    key={labelKey}
                    to={`/${lang}${to}`}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold leading-tight text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700"
                  >
                    {s.links[labelKey]}
                    <span aria-hidden="true">→</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
