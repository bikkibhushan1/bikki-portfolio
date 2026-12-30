import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4189'

export default defineConfig({
  testDir: 'tests',
  workers: 1,
  timeout: 75000,
  expect: { timeout: 10000 },
  use: {
    baseURL,
    viewport: { width: 1152, height: 720 },
    reducedMotion: 'reduce',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4189 --strictPort',
    url: baseURL,
  },
})
