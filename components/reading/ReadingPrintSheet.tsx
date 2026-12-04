'use client';

import React from 'react';
import { ReadingPassage } from '@/lib/types';

interface ReadingPrintSheetProps {
  passage: ReadingPassage;
  includeAnswers: boolean;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function ReadingPrintSheet({ passage, includeAnswers }: ReadingPrintSheetProps) {
  return (
    <div className="reading-print-sheet hidden print:block text-black bg-white p-6">
      {/* Print Header */}
      <div className="flex items-center justify-between border-b-2 border-black pb-3 mb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-600">
            HMT Flash Study · Reading Comprehension Worksheet
          </p>
          <h1 className="text-2xl font-black mt-1">{passage.title}</h1>
          <p className="text-sm text-slate-700">{passage.titleVi}</p>
        </div>
        <div className="text-right text-xs">
          <div className="inline-block px-2.5 py-1 border border-black font-black rounded">
            CEFR {passage.level}
          </div>
          <p className="mt-1">{passage.category}</p>
          <p>{passage.wordCount} words · {passage.questions.length} questions</p>
        </div>
      </div>

      {/* Passage Paragraphs */}
      <div className="space-y-3 mb-6 text-[13px] leading-relaxed">
        {passage.paragraphs.map((para, idx) => (
          <p key={idx}>
            <span className="font-bold mr-1.5">[{idx + 1}]</span>
            {para}
          </p>
        ))}
      </div>

      {/* Key Vocabulary */}
      {passage.keyVocab && passage.keyVocab.length > 0 && (
        <div className="mb-6 p-3 border border-slate-300 rounded">
          <h2 className="text-xs font-black uppercase tracking-wider mb-2">
            Key Vocabulary
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
            {passage.keyVocab.map((v, i) => (
              <div key={i}>
                <span className="font-bold">{v.term}</span>{' '}
                <span className="italic text-slate-600">({v.pos})</span>: {v.meaningVi}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Comprehension Questions */}
      <div className="border-t border-slate-300 pt-4">
        <h2 className="text-base font-black mb-3">
          Reading Comprehension Questions ({passage.questions.length})
        </h2>
        <div className="space-y-4 text-xs">
          {passage.questions.map((q, idx) => (
            <div key={q.id} className="break-inside-avoid">
              <p className="font-bold mb-1">
                {idx + 1}. {q.prompt}
              </p>
              <div className="grid grid-cols-1 gap-1 pl-4">
                {q.options.map((opt, oIdx) => (
                  <p key={oIdx}>
                    <span className="font-bold">{OPTION_LETTERS[oIdx]}.</span> {opt}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Optional Answer Key */}
      {includeAnswers && (
        <div className="mt-8 pt-4 border-t-2 border-black break-before-page">
          <h2 className="text-base font-black mb-3">Answer Key & Explanations</h2>
          <div className="space-y-2 text-xs">
            {passage.questions.map((q, idx) => (
              <div key={q.id} className="break-inside-avoid">
                <p>
                  <span className="font-bold">Q{idx + 1}:</span>{' '}
                  <span className="font-black">
                    {OPTION_LETTERS[q.answerIndex]} — {q.options[q.answerIndex]}
                  </span>{' '}
                  <span className="text-slate-600">(Paragraph {q.evidenceParagraph + 1})</span>
                </p>
                <p className="text-slate-700 pl-3">{q.explanationVi}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
