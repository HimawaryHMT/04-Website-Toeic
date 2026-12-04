import { ReadingIndexItem, ReadingLevel, ReadingPassage, ReadingQuestionType } from './types';
import readingIndexRaw from '../data/reading/reading_index.json';

export const READING_LEVELS: {
  id: ReadingLevel;
  titleVi: string;
  titleEn: string;
  subtitleVi: string;
  subtitleEn: string;
  badgeClass: string;
  activeBorderClass: string;
}[] = [
  {
    id: 'B1',
    titleVi: 'Trung cấp (B1)',
    titleEn: 'Intermediate (B1)',
    subtitleVi: '220–300 từ · 7–8 câu hỏi',
    subtitleEn: '220–300 words · 7–8 questions',
    badgeClass: 'bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300',
    activeBorderClass: 'border-sky-500 bg-sky-50/80 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300',
  },
  {
    id: 'B2',
    titleVi: 'Trung cao cấp (B2)',
    titleEn: 'Upper-Intermediate (B2)',
    subtitleVi: '300–400 từ · 8–9 câu hỏi',
    subtitleEn: '300–400 words · 8–9 questions',
    badgeClass: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300',
    activeBorderClass: 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300',
  },
  {
    id: 'C1',
    titleVi: 'Cao cấp (C1)',
    titleEn: 'Advanced (C1)',
    subtitleVi: '380–500 từ · 9–10 câu hỏi',
    subtitleEn: '380–500 words · 9–10 questions',
    badgeClass: 'bg-violet-100 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300',
    activeBorderClass: 'border-violet-500 bg-violet-50/80 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300',
  },
  {
    id: 'C2',
    titleVi: 'Thành thạo (C2)',
    titleEn: 'Proficiency (C2)',
    subtitleVi: '450–600 từ · 10 câu hỏi',
    subtitleEn: '450–600 words · 10 questions',
    badgeClass: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950/70 dark:text-fuchsia-300',
    activeBorderClass: 'border-fuchsia-500 bg-fuchsia-50/80 dark:bg-fuchsia-950/50 text-fuchsia-700 dark:text-fuchsia-300',
  },
];

export const QUESTION_TYPE_LABELS: Record<ReadingQuestionType, { vi: string; en: string }> = {
  'main-idea': { vi: 'Ý chính', en: 'Main Idea' },
  detail: { vi: 'Chi tiết', en: 'Detail' },
  vocab: { vi: 'Từ vựng', en: 'Vocabulary' },
  inference: { vi: 'Suy luận', en: 'Inference' },
  reference: { vi: 'Quy chiếu', en: 'Reference' },
  'true-false': { vi: 'Đúng / Sai', en: 'True / False' },
  tone: { vi: 'Thái độ / Mục đích', en: 'Tone & Purpose' },
};

export const CATEGORY_LABELS_VI: Record<string, string> = {
  'Travel & Culture': 'Du lịch & Văn hóa',
  'Work & Business': 'Công việc & Kinh doanh',
  Technology: 'Công nghệ',
  Environment: 'Môi trường',
  'Health & Lifestyle': 'Sức khỏe & Lối sống',
  Science: 'Khoa học',
  Education: 'Giáo dục',
  Society: 'Xã hội',
  Economy: 'Kinh tế',
  'Arts & Media': 'Nghệ thuật & Truyền thông',
};

export const readingIndex: ReadingIndexItem[] = readingIndexRaw as unknown as ReadingIndexItem[];

export const readingCategories: string[] = Array.from(
  new Set(readingIndex.map((item) => item.category))
).sort();

const levelCache = new Map<ReadingLevel, ReadingPassage[]>();

export async function loadReadingByLevel(level: ReadingLevel): Promise<ReadingPassage[]> {
  const cached = levelCache.get(level);
  if (cached) return cached;

  let mod: { default: unknown };
  switch (level) {
    case 'B1':
      mod = await import('../data/reading/reading_b1.json');
      break;
    case 'B2':
      mod = await import('../data/reading/reading_b2.json');
      break;
    case 'C1':
      mod = await import('../data/reading/reading_c1.json');
      break;
    case 'C2':
      mod = await import('../data/reading/reading_c2.json');
      break;
  }

  const passages = mod.default as ReadingPassage[];
  levelCache.set(level, passages);
  return passages;
}

export async function loadReadingPassage(
  id: string,
  level?: ReadingLevel
): Promise<ReadingPassage | null> {
  const inferredLevel: ReadingLevel =
    level ||
    (readingIndex.find((item) => item.id === id)?.level ??
      (id.slice(0, 2).toUpperCase() as ReadingLevel));

  const list = await loadReadingByLevel(inferredLevel);
  return list.find((p) => p.id === id) || null;
}

export function getNextReadingIndexItem(currentId: string): ReadingIndexItem | null {
  const idx = readingIndex.findIndex((item) => item.id === currentId);
  if (idx === -1 || idx + 1 >= readingIndex.length) return null;
  return readingIndex[idx + 1];
}

export function getLevelMeta(level: ReadingLevel) {
  return READING_LEVELS.find((l) => l.id === level) || READING_LEVELS[0];
}

export function getReadingLessonKey(passageId: string): string {
  return `reading:${passageId}`;
}
