import { defineConfig } from 'eslint/config';
import tsParser from '@typescript-eslint/parser';

import plugin from 'import-integrity-lint';

const debugLogging = process.env.DEBUG_LOGGING === '1';

export default defineConfig([
  // Keep this list in sync across every perf config (see
  // eslint.perf.baseline.config.mjs). import-integrity-lint already leaves
  // these out of its dependency graph, so here they only keep the file walk
  // the same as the baseline's.
  { ignores: ['**/build/**', '**/dist/**', '**/out/**', '**/.*', '**/.*/**'] },
  {
    files: ['**/*.{cjs,js,mjs,jsx,ts,tsx,cts,mts}'],
    languageOptions: {
      parser: tsParser,
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
    plugins: {
      'import-integrity': plugin,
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
    rules: {
      'import-integrity/no-cycle': 'error',
    },
  },
]);
