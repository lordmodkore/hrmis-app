import { defineConfig, devices } from '@playwright/test'

// The tests run against the real Laravel API, on their own ports and their own
// SQLite file, so they never touch the servers or database used for development.
const WEB_URL = 'http://localhost:5273'
const API_URL = 'http://127.0.0.1:8110'

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: WEB_URL,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: [
    {
      command:
        'php artisan migrate --force --seed --seeder=RolePermissionSeeder && ' +
        'php artisan serve --no-reload --host=127.0.0.1 --port=8110',
      cwd: '../backend',
      url: `${API_URL}/up`,
      env: {
        APP_ENV: 'testing',
        DB_CONNECTION: 'sqlite',
        DB_DATABASE: new URL('../backend/database/e2e.sqlite', import.meta.url).pathname,
        CACHE_STORE: 'database',
        SESSION_DRIVER: 'array',
        FRONTEND_URL: WEB_URL,
      },
    },
    {
      command: 'npm run dev -- --port 5273 --strictPort',
      url: WEB_URL,
      env: { VITE_API_URL: `${API_URL}/api` },
    },
  ],
})
