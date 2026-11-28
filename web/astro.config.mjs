// @ts-check
import {defineConfig} from 'astro/config'
import sitemap from '@astrojs/sitemap'

// Until the domain is bought, the site lives on its Cloudflare Pages address.
const site = process.env.SITE_URL || 'https://barakart.pages.dev'

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never',
  build: {format: 'file'},
  prefetch: {prefetchAll: true, defaultStrategy: 'hover'},
  integrations: [sitemap()],
  image: {
    domains: ['cdn.sanity.io'],
  },
})
