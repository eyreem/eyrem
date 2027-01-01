import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    // The tests run inside Cloudflare's own runtime, on this computer. No test reaches the real AI.
    cloudflareTest(async () => ({
      wrangler: { configPath: './wrangler.jsonc' },
      remoteBindings: false,
      miniflare: {
        bindings: {
          ACCESS_TOKEN_HASH: 'replaced by each test',
          MIGRATIONS: await readD1Migrations('./migrations'),
        },
      },
    })),
  ],
});
