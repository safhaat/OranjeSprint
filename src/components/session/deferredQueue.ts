/**
 * Queue helper for deferred mistakes.
 * A missed item is pushed to `pending` (the back of the current round). When the
 * current queue ends, pending items are merged and played before the stage ends.
 */
export interface QueueStep<T> {
  queue: T[];
  index: number;
  done: boolean;
}

export function advanceDeferredQueue<T>(queue: T[], index: number, pending: T[], requeue?: T): QueueStep<T> {
  if (requeue) pending.push(requeue);
  const next = index + 1;
  if (next < queue.length) {
    return { queue, index: next, done: false };
  }
  if (pending.length > 0) {
    const merged = [...queue, ...pending.splice(0)];
    return { queue: merged, index: next, done: false };
  }
  return { queue, index: next, done: true };
}
