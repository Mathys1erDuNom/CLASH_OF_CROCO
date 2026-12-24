import { defineConfig } from 'vite';
import obfuscator from 'vite-plugin-javascript-obfuscator';

export default defineConfig({
  server: { proxy: { '/api': 'http://localhost:3000' } },
  plugins: [
    // Build only: dev server stays readable. Heavy options (controlFlowFlattening,
    // deadCodeInjection) are off because they slow the render loop.
    obfuscator({
      // Matches module source paths (.ts in src/, .js in node_modules/three).
      include: [/\.[jt]s$/],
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
