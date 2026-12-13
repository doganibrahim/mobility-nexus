#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const webRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(webRoot, '..', '..');
const tmpDir = path.join(webRoot, '.tmp-web-test');
const testDir = path.join(webRoot, 'lib', '__tests__');

const testFiles = fs
  .readdirSync(testDir)
  .filter((f) => f.endsWith('.test.ts'))
  .sort()
  .map((f) => path.join(testDir, f));

if (testFiles.length === 0) {
  console.log('[web:test] No test files found.');
  process.exit(0);
}

const tscBin = path.join(
  webRoot,
  'node_modules',
  '.bin',
  process.platform === 'win32' ? 'tsc.cmd' : 'tsc',
);

fs.rmSync(tmpDir, { recursive: true, force: true });

let exitCode = 1;
try {
  const compileArgs = [
    '--target',
    'ES2020',
    '--module',
    'commonjs',
    '--moduleResolution',
    'node',
    '--jsx',
    'react-jsx',
    '--esModuleInterop',
    '--resolveJsonModule',
    '--skipLibCheck',
    '--outDir',
    tmpDir,
    ...testFiles,
  ];

  const compileRes = spawnSync(tscBin, compileArgs, {
    cwd: webRoot,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  if (compileRes.status !== 0) {
    exitCode = compileRes.status || 1;
  } else {
    const compiledTests = [];
    function walk(dir) {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name.endsWith('.test.js')) compiledTests.push(full);
      }
    }
    walk(tmpDir);
    compiledTests.sort();

    const runRes = spawnSync(process.execPath, ['--test', ...compiledTests], {
      cwd: repoRoot,
      stdio: 'inherit',
    });

    exitCode = runRes.status ?? 1;
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

process.exit(exitCode);
