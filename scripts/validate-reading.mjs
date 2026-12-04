import fs from 'node:fs';
import path from 'node:path';

const readingDir = path.join(process.cwd(), 'data', 'reading');
const LEVELS = ['B1', 'B2', 'C1', 'C2'];
const VALID_TYPES = new Set(['main-idea', 'detail', 'vocab', 'inference', 'reference', 'true-false', 'tone']);

const indexData = JSON.parse(fs.readFileSync(path.join(readingDir, 'reading_index.json'), 'utf8'));
const errors = [];
const seenIds = new Set();
let totalPassages = 0;
let totalQuestions = 0;

for (const level of LEVELS) {
  const filePath = path.join(readingDir, `reading_${level.toLowerCase()}.json`);
  const list = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  if (list.length !== 25) errors.push(`${level}: expected 25 passages, got ${list.length}`);
  totalPassages += list.length;

  for (const p of list) {
    if (seenIds.has(p.id)) errors.push(`Duplicate id: ${p.id}`);
    seenIds.add(p.id);
    if (p.questions.length < 7 || p.questions.length > 10) {
      errors.push(`${p.id}: question count ${p.questions.length} out of range 7..10`);
    }
    totalQuestions += p.questions.length;
    for (const q of p.questions) {
      if (!VALID_TYPES.has(q.type)) errors.push(`${p.id}/${q.id}: invalid type ${q.type}`);
      if (!Array.isArray(q.options) || q.options.length !== 4) errors.push(`${p.id}/${q.id}: must have 4 options`);
      if (q.answerIndex < 0 || q.answerIndex > 3) errors.push(`${p.id}/${q.id}: invalid answerIndex`);
      const para = p.paragraphs[q.evidenceParagraph];
      if (!para || !para.includes(q.evidenceQuote)) {
        errors.push(`${p.id}/${q.id}: evidenceQuote mismatch`);
      }
    }
  }
}

if (indexData.length !== totalPassages) {
  errors.push(`reading_index.json has ${indexData.length} items, expected ${totalPassages}`);
}

console.log(`Validated ${totalPassages} passages (B1-C2) and ${totalQuestions} questions.`);
if (errors.length > 0) {
  console.error('Errors:', errors);
  process.exit(1);
}
console.log('OK: 0 errors.');
