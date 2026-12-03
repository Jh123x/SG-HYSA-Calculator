/// <reference types="vite/client" />

interface ImportMetaEnv {
    /** AdSense publisher id, if it needs to differ from the default. */
    readonly VITE_ADSENSE_CLIENT?: string;
}
