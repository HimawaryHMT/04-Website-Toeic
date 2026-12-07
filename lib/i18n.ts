'use client';

import { VocabDeck } from './types';
import { useLearning } from './store';

export type AppLanguage = 'vi' | 'en';

const GRAMMAR_GROUP_EN: Record<string, string> = {
  'Từ loại': 'Parts of Speech',
  'Mạo từ': 'Articles',
  'Lượng từ': 'Quantifiers',
  'Giới từ': 'Prepositions',
  'Thì': 'Tenses',
  'Dạng thức động từ': 'Verb Forms',
  'Cấu trúc câu': 'Sentence Structure',
  'Động từ khuyết thiếu': 'Modal Verbs',
  'So sánh': 'Comparisons',
  'Liên từ': 'Conjunctions',
  'Mệnh đề': 'Clauses',
  'Thói quen': 'Habits & Past States',
  'Bị động': 'Passive Voice',
  'Cấu trúc bổ trợ': 'Auxiliary Structures',
  'Tường thuật': 'Reported Speech',
  'Nhấn mạnh': 'Emphasis & Inversion',
  'Thì nâng cao': 'Advanced Tenses',
  'Điều kiện': 'Conditionals',
  'Rút gọn mệnh đề': 'Reduced Clauses',
  'Giả định cách': 'Subjunctive Mood',
  'Ngữ pháp học thuật': 'Academic Grammar',
  'Liên kết văn bản': 'Cohesion & Discourse',
  'Tinh chỉnh': 'Style & Nuance',
};

const VOCAB_DECK_EN: Record<
  string,
  { eyebrow?: string; title: string; description: string }
> = {
  'oxford-a1': {
    eyebrow: 'CEFR · Level A1',
    title: 'Essential Vocabulary A1',
    description:
      'Complete foundational CEFR A1 word list covering the most frequent everyday English words from A to Z.',
  },
  'oxford-a2': {
    eyebrow: 'CEFR · Level A2',
    title: 'Elementary Vocabulary A2',
    description:
      'Core CEFR A2 vocabulary building on A1 with practical words for work, study, and daily routines.',
  },
  'oxford-b1': {
    eyebrow: 'CEFR · Level B1',
    title: 'Intermediate Vocabulary B1',
    description:
      'CEFR B1 vocabulary expanding into opinions, emotions, education, travel, and social topics.',
  },
  'oxford-b2': {
    eyebrow: 'CEFR · Level B2',
    title: 'Upper-Intermediate Vocabulary B2',
    description:
      'Academic and abstract CEFR B2 words essential for analysis, debate, and professional fluency.',
  },
  'oxford-c1': {
    eyebrow: 'CEFR · Level C1',
    title: 'Advanced Vocabulary C1',
    description:
      'Oxford 5000 C1 advanced vocabulary featuring nuanced academic, formal, and specialized expressions.',
  },
  'oxford-c2': {
    eyebrow: 'CEFR · Level C2',
    title: 'Proficiency Vocabulary C2',
    description:
      'Curated C2 mastery list of sophisticated literary, abstract, and domain-specific near-native terms.',
  },
  education: {
    eyebrow: 'IELTS TOPIC 01',
    title: 'Education & Learning',
    description: 'Vocabulary on education systems, learning opportunities, and skill development.',
  },
  environment: {
    eyebrow: 'IELTS TOPIC 02',
    title: 'Environment & Climate',
    description: 'Vocabulary on climate change, resource conservation, and environmental policy.',
  },
  technology: {
    eyebrow: 'IELTS TOPIC 03',
    title: 'Technology & Digital Life',
    description: 'Vocabulary on digital innovation, data privacy, and the impact of automation.',
  },
  health: {
    eyebrow: 'IELTS TOPIC 04',
    title: 'Health & Well-being',
    description: 'Vocabulary on preventive healthcare, mental well-being, and medical access.',
  },
  work: {
    eyebrow: 'IELTS TOPIC 05',
    title: 'Work & Employment',
    description: 'Vocabulary on labor markets, working conditions, and career progression.',
  },
  economy: {
    eyebrow: 'IELTS TOPIC 06',
    title: 'Economy & Consumerism',
    description: 'Vocabulary on economic growth, personal finance, and responsible consumption.',
  },
  cities: {
    eyebrow: 'IELTS TOPIC 07',
    title: 'Cities & Urban Life',
    description: 'Vocabulary on urban planning, infrastructure, and quality of life in cities.',
  },
  transport: {
    eyebrow: 'IELTS TOPIC 08',
    title: 'Transport & Mobility',
    description: 'Vocabulary on public transit, road safety, and sustainable urban mobility.',
  },
  crime: {
    eyebrow: 'IELTS TOPIC 09',
    title: 'Crime & Justice',
    description: 'Vocabulary on crime prevention, legal systems, and community rehabilitation.',
  },
  government: {
    eyebrow: 'IELTS TOPIC 10',
    title: 'Government & Policy',
    description: 'Vocabulary on public governance, accountability, and policy-making processes.',
  },
  media: {
    eyebrow: 'IELTS TOPIC 11',
    title: 'Media & Advertising',
    description: 'Vocabulary on journalism, advertising, misinformation, and media literacy.',
  },
  culture: {
    eyebrow: 'IELTS TOPIC 12',
    title: 'Culture & Heritage',
    description: 'Vocabulary on cultural heritage, local identity, and intercultural exchange.',
  },
  globalisation: {
    eyebrow: 'IELTS TOPIC 13',
    title: 'Globalisation & Trade',
    description: 'Vocabulary on international trade, labor mobility, and cross-border cooperation.',
  },
  science: {
    eyebrow: 'IELTS TOPIC 14',
    title: 'Science & Research',
    description: 'Vocabulary on scientific inquiry, empirical evidence, and research ethics.',
  },
  family: {
    eyebrow: 'IELTS TOPIC 15',
    title: 'Family & Children',
    description: 'Vocabulary on childcare, family dynamics, and intergenerational support.',
  },
  food: {
    eyebrow: 'IELTS TOPIC 16',
    title: 'Food & Agriculture',
    description: 'Vocabulary on food production, sustainable farming, and human nutrition.',
  },
  tourism: {
    eyebrow: 'IELTS TOPIC 17',
    title: 'Tourism & Travel',
    description: 'Vocabulary on sustainable tourism, destination management, and local communities.',
  },
  housing: {
    eyebrow: 'IELTS TOPIC 18',
    title: 'Housing & Communities',
    description: 'Vocabulary on housing affordability, tenant rights, and neighborhood quality.',
  },
  energy: {
    eyebrow: 'IELTS TOPIC 19',
    title: 'Energy & Resources',
    description: 'Vocabulary on renewable power, energy efficiency, and resource security.',
  },
  equality: {
    eyebrow: 'IELTS TOPIC 20',
    title: 'Equality & Social Change',
    description: 'Vocabulary on equal opportunity, social inclusion, and fair access to services.',
  },
  communication: {
    eyebrow: 'IELTS TOPIC 21',
    title: 'Language & Communication',
    description: 'Vocabulary on effective communication, language access, and critical literacy.',
  },
  population: {
    eyebrow: 'IELTS TOPIC 22',
    title: 'Population & Migration',
    description: 'Vocabulary on demographic shifts, migration, and services across age groups.',
  },
  'active-life': {
    eyebrow: 'IELTS TOPIC 23',
    title: 'Sport & Active Lifestyles',
    description: 'Vocabulary on physical activity, fitness, and community sports infrastructure.',
  },
  oceans: {
    eyebrow: 'IELTS TOPIC 24',
    title: 'Oceans & Water',
    description: 'Vocabulary on water resources, marine ecosystems, and coastal conservation.',
  },
  'personal-finance': {
    eyebrow: 'IELTS TOPIC 25',
    title: 'Personal Finance & Household Life',
    description: 'Vocabulary on household budgeting, income, housing costs, and essential services.',
  },
};

const GRAMMAR_FORMULA_EN: Record<string, string> = {
  'a1-be-pronouns': 'S + am/is/are + complement',
  'a1-object-pronouns': 'V / preposition + me/you/him/her/it/us/them',
  'a1-demonstratives': 'this/that + singular noun · these/those + plural noun',
  'a1-articles': 'a + consonant sound · an + vowel sound · the + specific noun',
  'a1-quantifiers': 'some (+) / any (-/?) · many + plural countable noun · much + uncountable noun',
  'a1-adjectives': 'adj + noun · be + adj · V (+ O) + adv',
  'a1-frequency': 'S + frequency adverb + V · S + be + frequency adverb',
  'a1-word-order': 'S + V + O + place adverbial + time adverbial',
  'a1-wh-questions': 'Wh- + aux + S + V? · Wh- + be + S? · Who/What + V?',
  'a1-there-is': 'There is + singular / uncountable noun · There are + plural noun',
  'a1-can-imperatives': "S + can/could + base V · (Don't) + base V + …!",
  'a2-prepositions-movement': 'motion verb + into/out of/across/through/along/up/down',
  'a2-future': 'S + will + base V · S + am/is/are going to + base V',
  'a2-obligation': 'S + must/should + base V · S + have/has to + base V',
  'a2-ed-ing-adjectives': 'cause / quality → -ing · feeling experienced → -ed',
  'a2-adjective-order': 'opinion + size + age + shape + color + origin + material + noun',
  'a2-too-enough': 'too + adj/adv (+ to-V) · adj/adv + enough (+ to-V) · enough + noun',
  'a2-so-such': 'so + adj/adv (+ that + clause) · such + (a/an) + adj + noun (+ that + clause)',
  'a2-linkers': 'clause + conjunction + clause',
  'a2-quantifiers': 'a few + plural countable noun · a little + uncountable noun · a lot of + both',
  'b1-determiners': 'both + plural noun · either/neither + singular noun · all/most/none of + the + noun',
  'b1-past-continuous': 'S + was/were + V-ing · when + S + past simple',
  'b1-perfect-vs-past': 'have/has + V3 · V2/V-ed + finished past time',
  'b1-perfect-markers': 'for + duration · since + starting point',
  'b1-time-clauses': 'when/as soon as/until + S + present simple, S + will + V',
  'b1-used-to': 'S + used to / would + base V · S + be/get used to + V-ing / noun',
  'b1-deduction': "S + must/may/might/can't + base V",
  'b1-purpose-clauses': 'to-V / in order (not) to + V · so that + S + modal + V · for + noun / V-ing',
  'b1-conditionals': 'If + S + present simple, S + present simple · If + S + present simple, S + will + V',
  'b1-second-conditional': 'If + S + past simple, S + would + base V',
  'b1-passive': 'S + be + V3 (+ by + agent)',
  'b1-noun-clauses': 'S + V + that + clause · S + V + wh- + clause',
  'b1-relative': 'noun + who/which/that + clause',
  'b1-agreement-tags': 'positive clause, negative aux + pronoun? · negative clause, positive aux + pronoun?',
  'b2-articles-advanced': 'plural noun without article (general) · the + noun (specific)',
  'b2-condition-linkers': 'unless + affirmative clause · in case + present clause',
  'b2-concession': 'although + clause · despite + noun/V-ing',
  'b2-wishes': 'wish / if only + S + past simple (present) · wish / if only + S + had + V3 (past)',
  'b2-causative': 'have/get + object + V3',
  'b2-passive-advanced': 'S + be + V3 + remaining object · to be + V3 · being + V3',
  'b2-reported': 'said (that) + backshifted clause',
  'b2-reported-questions': 'asked (+ O) + wh-/if/whether + S + V (statement order) · told/asked + O + (not) to-V',
  'b2-relative-advanced': 'noun, who/which/whose …, …',
  'b2-emphasis-do': 'S + do/does/did + base V',
  'b2-whatever': 'whatever/whoever + clause · however + adj/adv + S + V · no matter wh- + ...',
  'b2-comparisons': 'The + comparative (+ S + V), the + comparative (+ S + V) · twice as + adj/adv + as',
  'c1-mixed-conditionals': 'If + S + had + V3, S + would + V (present result)',
  'c1-condition-alternatives': 'provided that + clause · but for + noun',
  'c1-verb-complementation': 'V + that + clause · V + O + as + noun · V + O + wh- + clause',
  'c1-negative-inversion': 'Never/Seldom/Rarely + auxiliary + S + V',
  'c1-cleft': 'It is/was + X + that/who + … · What + S + V + is/was + …',
  'c1-subjunctive': 'insist/suggest/essential + that + S + (not) base V',
  'c1-high-time': "It's (high) time + S + past simple · would rather + base V (same S) / + S + past simple (different S)",
  'c1-complex-noun-phrase': 'determiner + pre-modifier + head noun + post-modifier',
  'c1-punctuation': 'clause; clause · clause: explanation · sentence — parenthetical — sentence',
  'c1-linkers': 'clause; nevertheless, clause',
  'c2-tense-stance': 'present simple (established facts) · past simple (specific results) · present perfect (body of research)',
  'c2-register': 'phrasal verbs + contractions (informal) ↔ Latinate verbs + nominalization (formal)',
  'c2-information-flow': 'given information → new information',
  'c2-cohesion': 'theme repetition + summary phrase + paragraph-initial linker',
  'c2-qualification': 'may well + V · appear/seem to + V · albeit + adjective or phrase',
  'c2-parallelism': 'A, B, and C (same form) · not only A but also B (same form)',
  'c2-synthesis': 'source A + claim, whereas + source B + reduced clause',
  'c2-rhetorical': 'concession + counterargument + evidence + qualification',
};

export function translateGrammarGroup(group: string, lang: AppLanguage): string {
  if (lang === 'vi') return group;
  return GRAMMAR_GROUP_EN[group] || group;
}

export function localizeGrammarFormula(
  lessonId: string,
  formula: string,
  lang: AppLanguage
): string {
  if (lang === 'vi') return formula;
  return GRAMMAR_FORMULA_EN[lessonId] || formula;
}

export function localizeDeckMeta(deck: VocabDeck, lang: AppLanguage) {
  if (lang === 'vi') {
    return {
      eyebrow: deck.eyebrow,
      title: deck.title,
      description: deck.description,
    };
  }
  const en = VOCAB_DECK_EN[deck.id];
  if (!en) {
    return {
      eyebrow: deck.eyebrow,
      title: deck.title,
      description: deck.description,
    };
  }
  return {
    eyebrow: en.eyebrow || deck.eyebrow,
    title: en.title,
    description: en.description,
  };
}

export function useI18n() {
  const { state } = useLearning();
  const lang: AppLanguage = state.preferences.language;
  const isEn = lang === 'en';
  const t = (vi: string, en: string) => (isEn ? en : vi);
  return { lang, isEn, t };
}
