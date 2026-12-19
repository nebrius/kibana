/* eslint-disable header/header */
// Runs only eslint-plugin-import-x's no-cycle, which ran out of memory in
// compare.ts with a 12,000 MB heap. Each run's peak memory is printed, so a
// result can say how much the rule needed, or how much it ran out at.
//
// Usage: node --experimental-strip-types compare-import-x.ts
// RUNS (default 5) and HEAP_MB (default 96000) can be set in the environment.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';

const ROOT_DIR = import.meta.dirname;
const RUNS = Number(process.env.RUNS) || 5;
const HEAP_MB = Number(process.env.HEAP_MB) || 96_000;

// The median of compare.ts's five ESLint baseline runs (no-debugger), and the
// largest distance from it of any run after the first. A rerun of the baseline
// would move it by a few seconds, which is noise next to a rule that takes
// hours.
const ESLINT_BASELINE_MS = 290_257.1;
const ESLINT_BASELINE_DEVIATION_MS = 5_232.1;

function formatDuration(duration: number) {
  return `${(Math.round(duration * 10) / 10).toLocaleString()}ms`;
}

function formatMemory(megabytes: number) {
  return `${(megabytes / 1024).toFixed(1)} GB`;
}

// The process's peak resident memory so far, or undefined once it has exited.
function readPeakMegabytes(pid: number) {
  try {
    const match = /^VmHWM:\s+(\d+) kB$/m.exec(readFileSync(`/proc/${pid}/status`, 'utf8'));
    return match ? Number(match[1]) / 1024 : undefined;
  } catch {
    return undefined;
  }
}

type RunResult = {
  duration: number;
  count: number;
  peakMegabytes: number;
};

function runOnce(): Promise<RunResult> {
  return new Promise((resolve, reject) => {
    const start = performance.now();
    // Node is spawned directly, not through node_modules/.bin/eslint, so that
    // the pid is the process whose memory is being read.
    const proc = spawn(
      process.execPath,
      [
        join(ROOT_DIR, 'node_modules/eslint/bin/eslint.js'),
        '-c',
        'eslint.perf.import-x.config.mjs',
        '--format',
        'json',
        '.',
      ],
      {
        cwd: ROOT_DIR,
        env: {
          ...process.env,
          NODE_OPTIONS: `--max-old-space-size=${HEAP_MB}`,
        },
      }
    );

    let peakMegabytes = 0;
    const memoryTimer = setInterval(() => {
      peakMegabytes = Math.max(peakMegabytes, readPeakMegabytes(proc.pid!) ?? 0);
    }, 1000);

    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString();
    });
    proc.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    proc.on('error', (err) => {
      clearInterval(memoryTimer);
      reject(err);
    });

    proc.on('close', (code, signal) => {
      clearInterval(memoryTimer);
      const duration = performance.now() - start;
      // eslint returns exit code 1 when diagnostics are reported, which is expected.
      if (code !== 0 && code !== 1) {
        return reject(
          new Error(
            `eslint exited with code ${code} (signal ${signal}) after ${formatDuration(duration)}, peak memory ${formatMemory(peakMegabytes)}\nstderr (last 2kb):\n${stderr.slice(-2000)}`
          )
        );
      }

      let parsed: Array<{ messages: Array<{ ruleId?: string }> }>;
      try {
        parsed = JSON.parse(stdout);
      } catch (err) {
        return reject(
          new Error(
            `Failed to parse eslint JSON output: ${(err as Error).message}\nFirst 2kb:\n${stdout.slice(0, 2000)}`
          )
        );
      }

      let count = 0;
      for (const result of parsed) {
        for (const message of result.messages) {
          if (message.ruleId === 'import-x/no-cycle') {
            count++;
          }
        }
      }
      resolve({ duration, count, peakMegabytes });
    });
  });
}

console.log(`Running Import X (ESLint) with a ${HEAP_MB.toLocaleString()} MB heap`);
const durations: number[] = [];
const counts: number[] = [];
for (let i = 0; i < RUNS; i++) {
  const { duration, count, peakMegabytes } = await runOnce();
  durations.push(duration);
  counts.push(count);
  console.log(
    `  (${new Date().toLocaleTimeString()}) Import X run ${i + 1}/${RUNS}: ${formatDuration(duration)} (${count} errors, peak memory ${formatMemory(peakMegabytes)})`
  );
}

if (Math.min(...counts) !== Math.max(...counts)) {
  console.warn(`  Non-deterministic error count across runs (${counts.join(', ')})`);
}
const median = durations.toSorted((a, b) => a - b)[Math.floor(durations.length / 2)];
// The first run fills the file cache and Node's compile cache, so it is often
// slower than the rest, and the spread leaves it out.
const deviation = Math.max(0, ...durations.slice(1).map((duration) => Math.abs(duration - median)));
if (durations.length > 1) {
  console.log(
    `  Import X spread (runs 2-${durations.length}): ±${((deviation / median) * 100).toFixed(1)}% of the median, ±${formatDuration(deviation)}`
  );
}
// The ± is the worst case for a median minus the baseline's: the two spreads
// added together.
console.log(
  `\nImport X (ESLint): ${counts[0]} errors, median ${formatDuration(median)}, minus the ESLint baseline ${formatDuration(median - ESLINT_BASELINE_MS)} ±${formatDuration(deviation + ESLINT_BASELINE_DEVIATION_MS)}`
);
