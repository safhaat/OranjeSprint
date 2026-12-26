import { AnimatePresence, motion } from 'motion/react';
import { Check, X } from 'lucide-react';
import { ChunkyButton } from './ChunkyButton';

export interface FeedbackState {
  kind: 'correct' | 'wrong';
  title: string;
  message?: string;
  correction?: string;
  buttonLabel?: string;
  xp?: number;
}

interface FeedbackDrawerProps {
  feedback: FeedbackState | null;
  onContinue: () => void;
}

export function FeedbackDrawer({ feedback, onContinue }: FeedbackDrawerProps) {
  return (
    <AnimatePresence>
      {feedback && (
        <motion.div
          key="fb"
          initial={{ y: '110%' }}
          animate={{ y: 0 }}
          exit={{ y: '110%' }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className="pointer-events-auto fixed inset-x-0 bottom-0 z-[70]"
        >
          <div className="mx-auto w-full max-w-md px-0 pb-0">
            <div
              className={[
                'rounded-t-3xl border-t-2 px-5 pb-5 pt-4 shadow-[0_-8px_30px_rgba(0,0,0,0.18)]',
                feedback.kind === 'correct'
                  ? 'border-emerald-300 bg-[#D7FFB8] text-[#2E5A12]'
                  : 'border-rose-300 bg-[#FFDFE0] text-[#7A1F22]',
              ].join(' ')}
            >
              <div className="flex items-start gap-3">
                <div
                  className={[
                    'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                    feedback.kind === 'correct' ? 'bg-duolingo text-white' : 'bg-brandRed text-white',
                  ].join(' ')}
                >
                  {feedback.kind === 'correct' ? <Check size={24} strokeWidth={4} /> : <X size={24} strokeWidth={4} />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xl font-black leading-tight">{feedback.title}</p>
                  {feedback.message && <p className="mt-0.5 text-sm font-bold opacity-90">{feedback.message}</p>}
                  {feedback.correction && (
                    <motion.p
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.08, duration: 0.2 }}
                      className="mt-2 inline-block rounded-xl bg-white/80 px-3 py-1.5 text-sm font-extrabold text-[#1f2a2e]"
                    >
                      {feedback.correction}
                    </motion.p>
                  )}
                  {typeof feedback.xp === 'number' && feedback.xp > 0 && (
                    <p className="mt-1 text-xs font-extrabold uppercase tracking-wide opacity-80">+{feedback.xp} XP</p>
                  )}
                </div>
              </div>
              <div className="mt-4">
                <ChunkyButton
                  full
                  size="lg"
                  color={feedback.kind === 'correct' ? 'green' : 'red'}
                  onClick={onContinue}
                  autoFocus
                >
                  {feedback.buttonLabel ?? (feedback.kind === 'correct' ? 'DOORGAAN' : 'BEGREPEN')}
                </ChunkyButton>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
