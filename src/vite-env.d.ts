/// <reference types="vite/client" />

interface ImportMetaEnv {
    /** "false" turns Google Ads off for the build; anything else keeps them on. */
    readonly VITE_ADS_ENABLED?: string;
    /** AdSense publisher id, if it needs to differ from the default. */
    readonly VITE_ADSENSE_CLIENT?: string;
}
