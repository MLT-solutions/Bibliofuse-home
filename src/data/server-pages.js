// The self-hosted server landing pages and NAS setup guides. App routes, the header menu,
// the sync page and the "different server?" links are all built from these lists.
// The three build scripts keep their own route lists — update those too.
// English only for now, so the menu and cross-links show them on /en/ only.
export const SERVER_PAGES = [
    { id: 'komga', path: '/komga-reader/' },
    { id: 'kavita', path: '/kavita-reader/' },
    { id: 'calibre', path: '/calibre-reader/' },
    { id: 'opds', path: '/opds-reader/' },
];

export const NAS_PAGES = [
    { id: 'synology', path: '/nas/synology/' },
    { id: 'docker', path: '/nas/docker/' },
];
