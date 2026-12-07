export type AppView = 'home' | 'path' | 'reading' | 'review' | 'history' | 'admin';
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type ReadingLevel = 'B1' | 'B2' | 'C1' | 'C2';

export type ReadingQuestionType =
  | 'main-idea'
  | 'detail'
  | 'vocab'
  | 'inference'
  | 'reference'
  | 'true-false'
  | 'tone';

export interface ReadingQuestion {
  id: string;
  type: ReadingQuestionType;
  prompt: string;
  options: [string, string, string, string] | string[];
  answerIndex: number; // 0..3
  explanationVi: string;
  evidenceParagraph: number; // 0-based paragraph index
  evidenceQuote: string; // exact substring inside paragraphs[evidenceParagraph]
}

export interface ReadingKeyVocab {
  term: string;
  pos: string;
  meaningVi: string;
  example: string;
}

export interface ReadingPassage {
  id: string;
  slug: string;
  level: ReadingLevel;
  category: string;
  title: string;
  titleVi: string;
  subtitle: string;
  wordCount: number;
  estimatedMinutes: number;
  paragraphs: string[];
  keyVocab: ReadingKeyVocab[];
  questions: ReadingQuestion[];
}

export interface ReadingIndexItem {
  id: string;
  slug: string;
  level: ReadingLevel;
  category: string;
  title: string;
  titleVi: string;
  subtitle: string;
  wordCount: number;
  estimatedMinutes: number;
  questionCount: number;
}

export interface GrammarUseCase {
  title: string;
  detail: string;
  example: string;
}

export interface GrammarForm {
  label: string;
  pattern: string;
  example: string;
}

export interface GrammarFormationStep {
  step: string;
  detail: string;
  example: string;
}

export interface GrammarRichExample {
  label: string;
  sentence: string;
  translation: string;
  note?: string;
}

export interface GrammarErrorItem {
  wrong: string;
  correct: string;
  note?: string;
}

export interface GrammarContrastItem {
  form: string;
  meaning: string;
  example: string;
}

export interface GrammarContrast {
  title: string;
  items: GrammarContrastItem[];
}

export interface GrammarQuestion {
  id?: string;
  type?: 'choice' | 'fill' | 'spot';
  prompt: string;
  sentence?: string;
  options?: string[];
  answer: string;
  cue?: string;
  hint?: string;
  hintVi?: string;
  explain?: string;
}

export interface GrammarLesson {
  id: string;
  title: string;
  titleVi: string;
  group: string;
  summary: string;
  formula: string;
  example: string;
  mistake: string;
  lesson: {
    purpose: string;
    useCases: GrammarUseCase[];
    forms?: GrammarForm[];
    formation?: GrammarFormationStep[];
    examples?: GrammarRichExample[];
    errors?: GrammarErrorItem[];
    contrast?: GrammarContrast;
    checklist?: string[];
  };
  questions?: GrammarQuestion[] | {
    easy?: GrammarQuestion[];
    medium?: GrammarQuestion[];
    hard?: GrammarQuestion[];
  };
  mediumQuestions?: GrammarQuestion[];
  hardQuestions?: GrammarQuestion[];
}

export interface VocabWord {
  term: string;
  pos: string;
  meaningVi: string;
  notes?: string;
  examples: string[];
  phonetic?: string;
}

export interface VocabDeck {
  id: string;
  eyebrow?: string;
  title: string;
  accent: 'mint' | 'coral' | 'yellow' | 'blue' | string;
  description: string;
  items: [string, string, string, string, string[]][]; // [term, pos, meaningVi, notes, examples]
}

export interface TreeStage {
  stage: number; // 1 to 6
  name: string;
  nameVi: string;
  thresholdXp: number;
  description: string;
  descriptionEn?: string;
}

export interface QuizAttempt {
  id: string;
  lessonId: string;
  lessonTitle: string;
  trackId: 'grammar' | 'topics' | 'cefr' | 'reading';
  level: 'easy' | 'medium' | 'hard' | ReadingLevel;
  correctCount: number;
  totalQuestions: number;
  scorePercent: number;
  rating: number; // 0..3 stars
  completedAt: string;
}

export interface BookmarkedWord {
  word: string;
  deckId: string;
  pos: string;
  meaningVi: string;
  memoryStatus: 'learning' | 'review' | 'mastered';
  addedAt: string;
}

export interface UserPreferences {
  textSize: 'S' | 'M' | 'L';
  theme: 'light' | 'dark' | 'system';
  language: 'vi' | 'en';
  reviewDir: 'en-vi' | 'vi-en';
  cardFront: 'term' | 'meaning';
  autoSpeak: boolean;
  sound: boolean;
}

export interface DeckProgress {
  lastIndex: number;
  exploredCount: number;
  totalCards: number;
  lastStudiedAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  birthDate?: string | null;
  role: 'user' | 'admin';
  accountStatus: 'active' | 'disabled' | 'pending';
  registrationCompleted?: boolean;
  createdAt: string;
  updatedAt?: string;
  // Augmented stats for Admin Dashboard
  totalXp?: number;
  treeStage?: number;
  streak?: number;
  completedLessonsCount?: number;
  attemptCount?: number;
}

export interface PasswordResetRequest {
  id: string;
  userId?: string | null;
  email: string;
  displayName?: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
  resolvedAt?: string | null;
}

export interface LearningState {
  totalXp: number;
  treeStage: number;
  streak: number;
  lastActiveDate: string;
  dailyDate: string;
  dailyXp: number;
  dailyLevels: number;
  dailyCorrect: number;
  completedLessons: Record<string, { rating: number; bestScore: number; attempts: number }>;
  notebook: Record<string, BookmarkedWord>;
  deckProgress?: Record<string, DeckProgress>;
  history: QuizAttempt[];
  preferences: UserPreferences;
}
