import { defineConfig } from 'vite';
import obfuscator from 'vite-plugin-javascript-obfuscator';

export default defineConfig({
  server: { proxy: { '/api': 'http://localhost:3000' } },
  plugins: [
    // Build only: dev server stays readable. Heavy options (controlFlowFlattening,
    // deadCodeInjection) are off because they slow the render loop.
    obfuscator({
      include: [/\.js$/],
      apply: 'build',
      options: {
        compact: true,
        renameGlobals: false,
        stringArray: true,
        stringArrayEncoding: ['base64'],
        stringArrayThreshold: 0.75,
        rotateStringArray: true,
        simplify: true,
        identifierNamesGenerator: 'hexadecimal',
      },
    }),
  ],
});
