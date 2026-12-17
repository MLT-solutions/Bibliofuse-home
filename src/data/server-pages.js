// The self-hosted server landing pages, direct cloud sources and NAS setup guides. App
// routes, the header menu, the sync page and the "different server?" links are all built
// from these lists.
// The three build scripts keep their own route lists — update those too.
export const SERVER_PAGES = [
    { id: 'komga', path: '/komga-reader/' },
    { id: 'kavita', path: '/kavita-reader/' },
    { id: 'calibre', path: '/calibre-reader/' },
    { id: 'opds', path: '/opds-reader/' },
    { id: 'audiobookshelf', path: '/audiobookshelf-reader/' },
];

export const CLOUD_PAGES = [
    { id: 'icloud', path: '/direct-cloud/icloud/' },
    { id: 'onedrive', path: '/direct-cloud/onedrive/' },
    { id: 'smb', path: '/direct-cloud/smb/' },
];

export const NAS_PAGES = [
    { id: 'synology', path: '/nas/synology/' },
    { id: 'docker', path: '/nas/docker/' },
];
