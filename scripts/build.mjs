// Bundles the piece into one self-contained file.
//
// The Activepieces registry installs a package and runs it as a single bundle: every
// @activepieces/* library and every third-party dependency is inlined, and none of them is
// declared as a runtime dependency. Keeping the build here means the published tarball is
// produced by a command, not by hand.
import { build } from 'esbuild';

await build({
  entryPoints: ['src/index.ts'],
  outfile: 'src/index.js',
  bundle: true,
  platform: 'node',
  target: 'node18',
  format: 'cjs',
  minify: true,
  legalComments: 'none',
  logLevel: 'info',
});
