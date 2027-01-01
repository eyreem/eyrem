const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  // Written by wrangler.
  { ignores: ['server/worker-configuration.d.ts', 'server/.wrangler/'] },
  expoConfig,
  // These two are inside Cloudflare's runtime, not in node_modules.
  { settings: { 'import/core-modules': ['cloudflare:test', 'cloudflare:workers'] } },
]);
