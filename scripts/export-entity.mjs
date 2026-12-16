// Writes the piece's own description to dist/ as JSON: what the platform reads when it installs
// the package, with no code and no connection values. Generated from the built bundle, so the
// export cannot drift from what is published.
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
const piece = require('../src/index.js').whats360;
const metadata = piece.metadata();

const describeProps = (props) =>
  Object.entries(props ?? {}).map(([name, property]) => ({
    name,
    type: property.type,
    displayName: property.displayName,
    required: property.required === true,
    description: property.description ?? '',
  }));

const entity = {
  generated_from: 'src/index.js',
  generated_at: new Date().toISOString(),
  package: '@whats360/piece-whats360',
  platform: 'Activepieces',
  piece: {
    displayName: metadata.displayName,
    description: metadata.description,
    logoUrl: metadata.logoUrl,
    categories: metadata.categories,
    minimumSupportedRelease: metadata.minimumSupportedRelease,
    authors: metadata.authors,
    auth: metadata.auth
      ? {
          type: metadata.auth.type,
          displayName: metadata.auth.displayName,
          description: metadata.auth.description ?? '',
          props: describeProps(metadata.auth.props),
        }
      : null,
  },
  actions: Object.values(piece.actions()).map((action) => ({
    name: action.name,
    displayName: action.displayName,
    description: action.description,
    props: describeProps(action.props),
  })),
  triggers: Object.values(piece.triggers()).map((trigger) => ({
    name: trigger.name,
    displayName: trigger.displayName,
    description: trigger.description,
    type: trigger.type,
    props: describeProps(trigger.props),
    sampleData: trigger.sampleData,
  })),
};

mkdirSync('dist', { recursive: true });
writeFileSync('dist/whats360-activepieces-piece.json', `${JSON.stringify(entity, null, 2)}\n`);
console.log(`wrote dist/whats360-activepieces-piece.json: ${entity.actions.length} actions, ${entity.triggers.length} triggers`);
