// @ts-check
import { defineConfig } from 'astro/config'

export default defineConfig({
  site: process.env.SITE_URL || 'https://root.pipalai.org',
  trailingSlash: 'always',
  // Preserve word breaks where prose wraps across inline links and code.
  compressHTML: true,
  devToolbar: { enabled: false },
})
