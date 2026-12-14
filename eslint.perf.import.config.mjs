import tsParser from '@typescript-eslint/parser';
import { defineConfig } from 'eslint/config';
import pluginImport from 'eslint-plugin-import';

export default defineConfig([
  // Keep this list in sync across every perf config (see
  // eslint.perf.baseline.config.mjs).
  { ignores: ['**/build/**', '**/dist/**', '**/out/**', '**/.*', '**/.*/**'] },
  {
    files: ['**/*.{cjs,js,mjs,jsx,ts,tsx,cts,mts}'],
    languageOptions: {
      parser: tsParser,
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
    settings: {
      'import/extensions': ['.ts', '.tsx', '.cts', '.mts', '.js', '.jsx', '.cjs', '.mjs'],
      'import/parsers': {
        '@typescript-eslint/parser': ['.ts', '.tsx', '.cts', '.mts'],
      },
      'import/resolver': {
        typescript: true,
        node: true,
      },
    },
    plugins: {
      import: pluginImport,
    },
    rules: {
      // import-integrity-lint never counts a dynamic import as part of a cycle,
      // so this option makes the two rules look for the same thing.
      'import/no-cycle': ['error', { allowUnsafeDynamicCyclicDependency: true }],
    },
  },
]);
