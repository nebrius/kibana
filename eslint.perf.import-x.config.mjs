import tsParser from '@typescript-eslint/parser';
import { defineConfig } from 'eslint/config';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import pluginImportX from 'eslint-plugin-import-x';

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
      'import-x/extensions': ['.ts', '.tsx', '.cts', '.mts', '.js', '.jsx', '.cjs', '.mjs'],
      'import-x/parsers': {
        '@typescript-eslint/parser': ['.ts', '.tsx', '.cts', '.mts'],
      },
      'import-x/resolver-next': [
        createTypeScriptImportResolver({
          extensions: ['.ts', '.tsx', '.cts', '.mts', '.js', '.jsx', '.cjs', '.mjs'],
          extensionAlias: {
            '.js': ['.ts', '.js'],
          },
          // The root tsconfig extends tsconfig.base.json, which maps every
          // `@kbn/*` package name to its folder.
          project: 'tsconfig.json',
        }),
      ],
    },
    plugins: {
      'import-x': pluginImportX,
    },
    rules: {
      // import-integrity-lint never counts a dynamic import as part of a cycle,
      // so this option makes the two rules look for the same thing.
      'import-x/no-cycle': ['error', { allowUnsafeDynamicCyclicDependency: true }],
    },
  },
]);
