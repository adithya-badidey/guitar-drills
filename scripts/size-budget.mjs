// Fails the build if the app grows past its budget (QR-4): 200 KB gzipped.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGET = 200 * 1024;
const files = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });

const shipped = files('dist').filter((f) => !f.endsWith('.map'));
const total = shipped.reduce((sum, f) => sum + gzipSync(readFileSync(f)).length, 0);
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
console.log(`App size: ${kb(total)} gzipped (budget ${kb(BUDGET)})`);
if (total > BUDGET) {
  console.error('Over budget.');
  process.exit(1);
}
