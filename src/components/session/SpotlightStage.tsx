import { useEffect, useRef, useState } from 'react';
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

type QueueItem = { index: number; tries: number };

/** Stage 2: 3-5 atomic visual AST concept screens (<= 180 chars prose + mandatory widget + check). */
export function SpotlightStage({ lesson, day, api, onComplete }: SpotlightStageProps) {
  const concepts = lesson.concepts;
  const [queue, setQueue] = useState<QueueItem[]>(() => concepts.map((_, index) => ({ index, tries: 0 })));
  const extraRef = useRef<QueueItem[]>([]);
  const [idx, setIdx] = useState(0);
  const item = queue[Math.min(idx, Math.max(queue.length - 1, 0))];
  const concept = item ? concepts[item.index] : undefined;

  useEffect(() => {
    const total = Math.max(1, queue.length + extraRef.current.length);
    api.setFraction(total ? Math.min(1, idx / total) : 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, queue.length]);

  const empty = concepts.length === 0;
  useEffect(() => {
    if (empty) onComplete();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empty]);

  if (empty || !item || !concept) return null;

  const advance = (requeue?: QueueItem) => {
    if (requeue) extraRef.current.push(requeue);
    const next = idx + 1;
    if (next < queue.length) {
      setIdx(next);
    } else if (extraRef.current.length) {
      const merged = [...queue, ...extraRef.current];
      extraRef.current = [];
      setQueue(merged);
      setIdx(next);
    } else {
      api.setFraction(1);
      onComplete();
    }
  };

  const lastPlanned = idx + 1 >= queue.length && extraRef.current.length === 0;
  const requeue = item.tries < 2 ? { index: item.index, tries: item.tries + 1 } : undefined;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-black uppercase tracking-wide text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Lightbulb size={14} className="text-brandOrange" /> Visual spotlight
        </span>
        <span>
          {idx + 1} / {Math.max(queue.length, idx + 1)}
        </span>
      </div>
      <div className="flex gap-1.5">
        {queue.map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i < idx ? 'bg-duolingo' : i === idx ? 'scale-y-125 bg-brandPurple' : 'bg-surface2'}`} />
        ))}
      </div>
      <VisualConceptCard
        key={`${idx}-${item.index}`}
        screen={concept}
        day={day}
        index={item.index}
        api={api}
        doneLabel={lastPlanned ? 'Continue to reading & listening' : 'Next concept'}
        onDone={() => advance()}
        onWrong={() => advance(requeue)}
      />
    </div>
  );
}
