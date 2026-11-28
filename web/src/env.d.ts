/// <reference types="astro/client" />
declare module '@fontsource/*'

interface ImportMetaEnv {
  readonly CONTENT_SOURCE?: string
  readonly SANITY_PROJECT_ID?: string
  readonly SANITY_DATASET?: string
  readonly SANITY_READ_TOKEN?: string
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string
}
