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
      // Our code only: three.js in the render loop is what made the game lag.
      include: [/\.[jt]s$/],
      exclude: [/node_modules/],
      apply: 'build',
      options: {
        compact: true,
        renameGlobals: false,
        stringArray: true,
        // No base64: decoding every string access at runtime is slow in the render loop.
        stringArrayEncoding: [],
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
