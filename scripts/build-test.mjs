import { build } from 'esbuild';

await build({
  entryPoints: ['test/expose.ts'],
  outfile: 'test/lib.bundle.js',
  bundle: true,
  platform: 'node',
  target: 'node18',
  format: 'cjs',
  logLevel: 'warning',
});
