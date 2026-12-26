import { AnimatePresence, motion } from 'motion/react';
import { Check, Sparkles, X } from 'lucide-react';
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
          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
          className="pointer-events-auto fixed inset-x-0 bottom-0 z-[70]"
        >
          <div className="mx-auto w-full max-w-md px-0 pb-0">
            <div
              className={[
                'relative overflow-hidden rounded-t-3xl border-t-2 px-5 pb-5 pt-4 shadow-[0_-8px_30px_rgba(0,0,0,0.18)]',
                feedback.kind === 'correct'
                  ? 'border-emerald-300 bg-[#D7FFB8] text-[#2E5A12]'
                  : 'border-rose-300 bg-[#FFDFE0] text-[#7A1F22]',
              ].join(' ')}
            >
              {/* soft top highlight */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-white/35 to-transparent" />
              <div className="relative flex items-start gap-3">
                <motion.div
                  initial={{ scale: 0, rotate: feedback.kind === 'correct' ? -35 : 25 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 15, delay: 0.04 }}
                  className={[
                    'relative mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                    feedback.kind === 'correct' ? 'bg-duolingo text-white' : 'bg-brandRed text-white',
                  ].join(' ')}
                >
                  {feedback.kind === 'correct' ? <Check size={24} strokeWidth={4} /> : <X size={24} strokeWidth={4} />}
                  {feedback.kind === 'correct' && (
                    <>
                      <motion.span
                        className="absolute -right-1.5 -top-1.5 text-amber-500"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1, rotate: 20 }}
                        transition={{ delay: 0.16, type: 'spring', stiffness: 420, damping: 14 }}
                      >
                        <Sparkles size={15} />
                      </motion.span>
                      <motion.span
                        className="absolute -left-2 top-4 h-1.5 w-1.5 rounded-full bg-amber-400"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.24 }}
                      />
                      <motion.span
                        className="absolute -top-2 left-3 h-1.5 w-1.5 rounded-full bg-emerald-500"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                      />
                    </>
                  )}
                </motion.div>
                <div className="min-w-0 flex-1">
                  <motion.p
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05, duration: 0.2 }}
                    className="text-xl font-black leading-tight"
                  >
                    {feedback.title}
                  </motion.p>
                  {feedback.message && (
                    <motion.p
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.09, duration: 0.2 }}
                      className="mt-0.5 text-sm font-bold opacity-90"
                    >
                      {feedback.message}
                    </motion.p>
                  )}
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
                    <motion.span
                      key={`xp-${feedback.xp}`}
                      initial={{ scale: 0.4, y: 6, opacity: 0 }}
                      animate={{ scale: 1, y: 0, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 480, damping: 14, delay: 0.12 }}
                      className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-white/70 px-2 py-0.5 text-xs font-black uppercase tracking-wide text-brandOrangeDark"
                    >
                      +{feedback.xp} XP
                    </motion.span>
                  )}
                </div>
              </div>
              <div className="relative mt-4">
                <ChunkyButton
                  full
                  size="lg"
                  color={feedback.kind === 'correct' ? 'green' : 'red'}
                  onClick={onContinue}
                  autoFocus
                >
                  {feedback.buttonLabel ?? (feedback.kind === 'correct' ? 'CONTINUE' : 'GOT IT')}
                </ChunkyButton>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
