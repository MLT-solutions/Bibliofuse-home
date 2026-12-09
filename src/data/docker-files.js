// COMPOSE_YAML is docker/compose.yaml from MLT-solutions/bibliofuse-nas-distribution,
// verbatim. Re-copy it when that file changes. ENV_FILE overrides its pinned image tag
// with `latest` so `docker compose pull` picks up new releases.
export const COMPOSE_YAML = [
    "services:",
    "  bibliofuse:",
    "    image: \"${BIBLIOFUSE_IMAGE:-ghcr.io/mlt-solutions/bibliofuse-nas:0.1.18}\"",
    "    container_name: bibliofuse-nas",
    "    user: \"${PUID:-1000}:${PGID:-1000}\"",
    "    read_only: true",
    "    init: true",
    "    restart: unless-stopped",
    "    network_mode: host",
    "    environment:",
    "      BF_CONFIG_DIR: /config",
    "      BF_CACHE_DIR: /cache",
    "      BF_LIBRARY_DIR: /library",
    "      BF_LIBRARY_BROWSE_ROOTS: \"${BF_LIBRARY_BROWSE_ROOTS:-}\"",
    "      BF_SERVER_PIN: \"${BF_SERVER_PIN:-}\"",
    "      BF_DISCOVERY_MODE: bonjour",
    "      BF_SERVICE_NAME: \"${BF_SERVICE_NAME:-BiblioFuse NAS}\"",
    "      BF_LAN_HOST: auto",
    "      BF_TRUSTED_PROXIES: \"${BF_TRUSTED_PROXIES:-}\"",
    "      BF_TIME_ZONE: \"${BF_TIME_ZONE:-UTC}\"",
    "    volumes:",
    "      - \"${CONFIG_PATH:-./config}:/config\"",
    "      - \"${CACHE_PATH:-./cache}:/cache\"",
    "      - \"${LIBRARY_PATH:?Set LIBRARY_PATH to your book library}:/library:ro\"",
    "    tmpfs:",
    "      - /tmp:size=64m,mode=1777",
    "    security_opt:",
    "      - no-new-privileges:true",
    "    cap_drop:",
    "      - ALL",
].join('\n');

export const ENV_FILE = `BIBLIOFUSE_IMAGE=ghcr.io/mlt-solutions/bibliofuse-nas:latest
CONFIG_PATH=/srv/bibliofuse/config
CACHE_PATH=/srv/bibliofuse/cache
LIBRARY_PATH=/srv/books
PUID=1000
PGID=1000
BF_TIME_ZONE=UTC
BF_SERVER_PIN=`;
