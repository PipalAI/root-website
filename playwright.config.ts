import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4359'

export default defineConfig({
  testDir: './tests',
  // Bursts from more browsers can reset CSS and font requests on the local Python server.
  workers: 2,
  use: { baseURL, colorScheme: 'light' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: 'python3 -m http.server 4359 --bind 127.0.0.1 --directory dist',
    url: baseURL,
    reuseExistingServer: false,
  },
})
