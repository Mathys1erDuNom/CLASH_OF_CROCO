import { randomBytes } from 'node:crypto';
import { defineConfig } from 'vite';
import obfuscator from 'vite-plugin-javascript-obfuscator';

// Random file names at each build, so the bundle names do not reveal the module structure.
const randomName = () => randomBytes(8).toString('hex');

export default defineConfig({
  server: { proxy: { '/api': 'http://localhost:3000' } },
  build: {
    rollupOptions: {
      output: {
        entryFileNames: () => `assets/${randomName()}.js`,
        chunkFileNames: () => `assets/${randomName()}.js`,
      },
    },
  },
  plugins: [
    // Build only: dev server stays readable. Heavy options (controlFlowFlattening,
    // deadCodeInjection) are off because they slow the render loop.
    obfuscator({
      // Matches module source paths (.ts in src/, .js in node_modules/three).
      include: [/\.[jt]s$/],
      // Override the plugin's default exclusion of node_modules, so three.js is obfuscated too.
      exclude: [],
      apply: 'build',
      options: {
        compact: true,
        renameGlobals: false,
        stringArray: true,
        stringArrayEncoding: ['base64'],
        stringArrayThreshold: 1,
        // Module paths in dynamic import() must stay plain, or Rollup cannot bundle them.
        reservedStrings: ['^\\./', '^\\.\\./', '\\.(ts|js)$'],
        rotateStringArray: true,
        simplify: true,
        identifierNamesGenerator: 'hexadecimal',
      },
    }),
  ],
});
