// Ported verbatim from lokaltools (src/lib/vips.ts). Loads wasm-vips lazily — nothing
// is fetched until a user actually processes a file, which is what keeps these pages
// prerenderable and cheap to open.
//
// wasm-vips spawns pthreads and therefore wants SharedArrayBuffer, which requires
// cross-origin isolation. `public/_headers` sets COOP/COEP on `/*/tools/*` for exactly
// this reason. Without isolation vips.js's __pthread_create_js returns error code 6
// rather than aborting, so it degrades to single-threaded instead of failing outright.
let vipsInstance = null;
let vipsLoadingPromise = null;
const VIPS_STARTUP_TIMEOUT_MS = 45_000;

function withTimeout(promise, timeoutMs) {
    let timeout;
    const deadline = new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Error('The image processor did not start within 45 seconds. Reload the tool page and try again.')), timeoutMs);
    });
    return Promise.race([promise, deadline]).finally(() => clearTimeout(timeout));
}

function loadVipsScript() {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        const timeout = setTimeout(() => {
            script.remove();
            reject(new Error('The image processor script could not be loaded. Check your connection and reload the tool page.'));
        }, 20_000);
        script.src = '/wasm/vips.js';
        script.onload = () => {
            clearTimeout(timeout);
            resolve();
        };
        script.onerror = () => {
            clearTimeout(timeout);
            script.remove();
            reject(new Error('The image processor script could not be loaded. Check your connection and reload the tool page.'));
        };
        document.body.appendChild(script);
    });
}

export async function getVips() {
    if (vipsInstance) return vipsInstance;

    if (!vipsLoadingPromise) {
        vipsLoadingPromise = (async () => {
            if (!window.crossOriginIsolated) {
                console.warn('Not cross-origin isolated — vips will run single-threaded.');
            }

            if (typeof window.Vips === 'undefined') {
                await loadVipsScript();
            }

            return withTimeout(window.Vips({
                locateFile: (fileName) =>
                    fileName.endsWith('.wasm') || fileName.endsWith('.worker.js')
                        ? '/wasm/' + fileName
                        : fileName,
                print: () => { },
                printErr: (msg) => console.warn('[vips]', msg),
            }), VIPS_STARTUP_TIMEOUT_MS);
        })();
    }

    try {
        vipsInstance = await vipsLoadingPromise;
        return vipsInstance;
    } catch (err) {
        vipsLoadingPromise = null;
        throw err;
    }
}
