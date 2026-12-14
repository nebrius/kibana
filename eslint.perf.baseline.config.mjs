import { defineConfig } from 'eslint/config';
import tsParser from '@typescript-eslint/parser';

export default defineConfig([
  // Keep this list in sync across every perf config. These are the folders
  // and files import-integrity-lint leaves out of its dependency graph by
  // default: `build`, `dist` and `out` (DEFAULT_IGNORE_DIRECTORIES) and any
  // name that starts with a dot. Excluding them everywhere means every tool
  // lints the same files.
  { ignores: ['**/build/**', '**/dist/**', '**/out/**', '**/.*', '**/.*/**'] },
  {
    files: ['**/*.{cjs,js,mjs,jsx,ts,tsx,cts,mts}'],
    languageOptions: {
      parser: tsParser,
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
    rules: {
      'no-debugger': 'error',
    },
  },
]);
