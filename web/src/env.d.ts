/// <reference types="astro/client" />
declare module '@fontsource/*'

interface ImportMetaEnv {
  readonly SANITY_PROJECT_ID?: string
  readonly SANITY_DATASET?: string
  readonly SANITY_READ_TOKEN?: string
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string
}
