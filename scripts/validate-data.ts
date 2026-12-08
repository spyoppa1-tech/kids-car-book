// Checks every file in data/brands and prints a kid-mode report.
// Run: npm run validate
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { validateBrandFiles, type BrandFile } from './validate-core';

const dir = join(import.meta.dirname, '..', 'data', 'brands');
const files: BrandFile[] = [];
const parseErrors: string[] = [];

// The folder may be missing while no brand has been added yet.
const names = existsSync(dir) ? readdirSync(dir) : [];
for (const file of names.filter((f) => f.endsWith('.json')).sort()) {
  try {
    files.push({ file, data: JSON.parse(readFileSync(join(dir, file), 'utf8')) });
  } catch (e) {
    parseErrors.push(`${file}: JSON 형식이 잘못됐어요 (${(e as Error).message})`);
  }
}

const { errors, report } = validateBrandFiles(files);
const all = [...parseErrors, ...errors];

console.log(`브랜드 ${report.brands}개, 사양 ${report.variants}개`);
console.log(`아이 모드에 나오는 사양: ${report.kidReady}개 / 부모 모드에만 나오는 사양: ${report.hidden.length}개`);
for (const h of report.hidden) console.log(`  - ${h.id}: ${h.problems.join(', ')}`);

if (all.length) {
  console.error(`\n데이터 오류 ${all.length}개:`);
  for (const e of all) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log('\n데이터 검사 통과 ✓');
