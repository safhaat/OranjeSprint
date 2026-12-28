import { describe, expect, it } from 'vitest';
import { advanceDeferredQueue } from './deferredQueue';

describe('advanceDeferredQueue', () => {
  it('moves to the next item in the same queue', () => {
    const queue = ['a', 'b'];
    const pending: string[] = [];
    const res = advanceDeferredQueue(queue, 0, pending);
    expect(res).toEqual({ queue, index: 1, done: false });
    expect(pending).toEqual([]);
  });

  it('puts a missed item at the back instead of the next slot', () => {
    const queue = ['a', 'b'];
    const pending: string[] = [];
    const first = advanceDeferredQueue(queue, 0, pending, 'a');
    expect(first).toEqual({ queue, index: 1, done: false });
    expect(pending).toEqual(['a']);
    const last = advanceDeferredQueue(queue, 1, pending);
    expect(last).toEqual({ queue: ['a', 'b', 'a'], index: 2, done: false });
    expect(pending).toEqual([]);
  });

  it('merges pending items only after the base queue ends', () => {
    const queue = ['a', 'b'];
    const pending = ['b'];
    const res = advanceDeferredQueue(queue, 0, pending, 'a');
    expect(res.queue).toEqual(['a', 'b']);
    expect(res.index).toBe(1);
    const end = advanceDeferredQueue(queue, 1, pending);
    expect(end.queue).toEqual(['a', 'b', 'b', 'a']);
    expect(end.index).toBe(2);
  });

  it('finishes only when the queue and pending list are empty', () => {
    const queue = ['a'];
    const pending: string[] = [];
    const end = advanceDeferredQueue(queue, 0, pending, 'a');
    expect(end.queue).toEqual(['a', 'a']);
    expect(end.index).toBe(1);
    const done = advanceDeferredQueue(end.queue, 1, pending);
    expect(done.done).toBe(true);
  });

  it('returns done after the last item without a miss', () => {
    const res = advanceDeferredQueue(['a'], 0, []);
    expect(res.done).toBe(true);
  });
});
