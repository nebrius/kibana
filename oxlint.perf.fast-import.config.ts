import { defineConfig } from 'oxlint';

const debugLogging = process.env.DEBUG_LOGGING === '1';

export default defineConfig({
  jsPlugins: [{ name: 'import-integrity', specifier: 'import-integrity-lint' }],
  categories: { correctness: 'off' },
  rules: {
    'import-integrity/no-cycle': 'error',
  },
  settings: {
    'import-integrity': {
      // The whole repo is analyzed as one package, so cycles that cross
      // `@kbn/*` packages are found the same way the other tools find them.
      // The `@kbn/*` names resolve through the `paths` in tsconfig.base.json.
      packageRootDir: import.meta.dirname,
      debugLogging,
    },
  },
  // Keep this list in sync across every perf config (see
  // oxlint.perf.baseline.config.ts). import-integrity-lint already leaves
  // these out of its dependency graph, so here they only keep the file walk
  // the same as the baseline's.
  ignorePatterns: ['build', 'dist', 'out', '.*'],
});
