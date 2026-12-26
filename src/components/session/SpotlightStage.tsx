import { useEffect, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import type { LessonAst } from '../../types';
import type { SessionApi } from './types';
import { VisualConceptCard } from '../ast/VisualConceptCard';

interface SpotlightStageProps {
  lesson: LessonAst;
  day: number;
  api: SessionApi;
  onComplete: () => void;
}

/** Stage 2: 3-5 atomic visual AST concept screens (<= 180 chars prose + mandatory widget + check). */
export function SpotlightStage({ lesson, day, api, onComplete }: SpotlightStageProps) {
  const [idx, setIdx] = useState(0);
  const concepts = lesson.concepts;

  useEffect(() => {
    api.setFraction(concepts.length ? idx / concepts.length : 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, concepts.length]);

  const empty = concepts.length === 0;
  useEffect(() => {
    if (empty) onComplete();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empty]);

  if (empty) return null;
  const concept = concepts[Math.min(idx, concepts.length - 1)];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-black uppercase tracking-wide text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Lightbulb size={14} className="text-brandOrange" /> Visual spotlight
        </span>
        <span>
          {idx + 1} / {concepts.length}
        </span>
      </div>
      <div className="flex gap-1.5">
        {concepts.map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i < idx ? 'bg-duolingo' : i === idx ? 'scale-y-125 bg-brandPurple' : 'bg-surface2'}`} />
        ))}
      </div>
      <VisualConceptCard
        key={idx}
        screen={concept}
        day={day}
        index={idx}
        api={api}
        doneLabel={idx + 1 >= concepts.length ? 'Continue to reading & listening' : 'Next concept'}
        onDone={() => {
          if (idx + 1 >= concepts.length) {
            api.setFraction(1);
            onComplete();
          } else {
            setIdx(idx + 1);
          }
        }}
      />
    </div>
  );
}
