// A tiny event bus so any part of the site can make Kubo react.
export type Mood = 'idle' | 'wink' | 'smug' | 'wow' | 'focus' | 'sleep' | 'dizzy';
type Ev =
  | { type: 'say'; text: string; mood?: Mood; ms?: number }
  | { type: 'mood'; mood: Mood }
  | { type: 'hop' }
  | { type: 'flip' };

const subs = new Set<(e: Ev) => void>();
export const kubo = {
  on(fn: (e: Ev) => void) { subs.add(fn); return () => { subs.delete(fn); }; },
  emit(e: Ev) { subs.forEach(f => f(e)); },
  say(text: string, mood: Mood = 'idle', ms = 3200) { this.emit({ type: 'say', text, mood, ms }); },
  mood(mood: Mood) { this.emit({ type: 'mood', mood }); },
  hop() { this.emit({ type: 'hop' }); },
  flip() { this.emit({ type: 'flip' }); },
};
