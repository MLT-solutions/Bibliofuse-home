// App Store and Google Play row for the pages people reach from search: the browser tools
// and the blog. The footer carries the same links, but only after the whole page.
import React from 'react';
import { useTranslation } from 'react-i18next';

const APP_STORE_URL = 'https://apps.apple.com/app/bibliofuse-reader-compress/id6758330093';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.MLOGICTECH.bibliofusereader';

export default function StoreBadges({ className = '' }) {
    const { t } = useTranslation();

    return (
        <div className={`flex flex-wrap items-center gap-2 ${className}`}>
            <span className="w-full text-xs font-semibold text-slate-500 sm:mr-1 sm:w-auto">BiblioFuse Reader</span>
            <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex">
                <img src="/image/Download_on_the_App_Store_Badge.svg.png" alt={t('redesign.altTexts.appStore')} className="h-9 w-auto" />
            </a>
            <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="inline-flex">
                <img src="/image/Playstore.png" alt={t('redesign.altTexts.googlePlay')} className="h-9 w-auto" />
            </a>
        </div>
    );
}
