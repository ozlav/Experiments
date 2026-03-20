import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  timeout: 30000,
  use: {
    baseURL: 'http://localhost:5173',
  },
  webServer: [
    {
      command: 'npm start --prefix ../server',
      port: 3001,
      timeout: 15000,
      reuseExistingServer: true,
    },
    {
      command: 'npm run dev --prefix ../client',
      port: 5173,
      timeout: 30000,
      reuseExistingServer: true,
    },
  ],
});
