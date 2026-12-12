// @ts-check
import { defineConfig } from 'astro/config'

export default defineConfig({
  site: process.env.SITE_URL || 'https://root.pipalai.org',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
})
