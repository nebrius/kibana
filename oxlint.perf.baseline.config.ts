import { defineConfig } from 'oxlint';

export default defineConfig({
  categories: { correctness: 'off' },
  rules: {
    'no-debugger': 'error',
  },
  // Keep this list in sync across every perf config. These are the folders
  // and files import-integrity-lint leaves out of its dependency graph by
  // default: `build`, `dist` and `out` (DEFAULT_IGNORE_DIRECTORIES) and any
  // name that starts with a dot. Excluding them everywhere means every tool
  // lints the same files.
  ignorePatterns: ['build', 'dist', 'out', '.*'],
});
