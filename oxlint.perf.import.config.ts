import { defineConfig } from 'oxlint';

export default defineConfig({
  plugins: ['import'],
  categories: { correctness: 'off' },
  rules: {
    'import/no-cycle': 'error',
  },
  // Keep this list in sync across every perf config (see
  // oxlint.perf.baseline.config.ts).
  ignorePatterns: ['build', 'dist', 'out', '.*'],
});
