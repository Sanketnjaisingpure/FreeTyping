import { Injectable, computed, signal } from '@angular/core';
import { COMMON_WORDS } from '../data/words';
import { TestResult } from '../models/test-result';

export type TestMode = 'time' | 'words';

@Injectable({ providedIn: 'root' })
export class TypingService {
  readonly mode = signal<TestMode>('time');
  readonly modeValue = signal(60);
  readonly words = signal<string[]>([]);
  readonly input = signal('');
  readonly started = signal(false);
  readonly finished = signal(false);
  readonly currentWordIndex = signal(0);
  readonly currentCharIndex = signal(0);
  readonly correctKeystrokes = signal(0);
  readonly incorrectKeystrokes = signal(0);
  readonly wpmHistory = signal<number[]>([]);
  readonly checkpointLabels = signal<string[]>([]);
  readonly lastResult = signal<TestResult | null>(null);

  readonly totalKeystrokes = computed(() => this.correctKeystrokes() + this.incorrectKeystrokes());
  readonly accuracy = computed(() => {
    const total = this.totalKeystrokes();
    return total ? (this.correctKeystrokes() / total) * 100 : 0;
  });

  configure(mode: TestMode, modeValue: number): void {
    this.mode.set(mode);
    this.modeValue.set(modeValue);
  }

  startNewTest(randomize = true): void {
    const source = randomize ? this.shuffle([...COMMON_WORDS]) : [...COMMON_WORDS];
    const words = this.mode() === 'time' ? source.slice(0, 220) : source.slice(0, this.modeValue());

    this.words.set(words);
    this.input.set('');
    this.started.set(false);
    this.finished.set(false);
    this.currentWordIndex.set(0);
    this.currentCharIndex.set(0);
    this.correctKeystrokes.set(0);
    this.incorrectKeystrokes.set(0);
    this.wpmHistory.set([]);
    this.checkpointLabels.set([]);
  }

  handleInput(value: string): void {
    this.input.set(value);
    this.recalculateIndexes(value);
    this.recalculateKeystrokes(value);
  }

  sampleWpm(elapsedSeconds: number): void {
    if (elapsedSeconds <= 0) return;

    const wpm = (this.correctKeystrokes() / 5) / (elapsedSeconds / 60);
    this.wpmHistory.update((history) => [...history, Number(wpm.toFixed(1))]);
    this.checkpointLabels.update((labels) => {
      const label = this.mode() === 'time' ? `${elapsedSeconds}s` : `${this.currentWordIndex() + 1}w`;
      return [...labels, label];
    });
  }

  finalize(elapsedSeconds: number): TestResult {
    const wpm = elapsedSeconds > 0 ? (this.correctKeystrokes() / 5) / (elapsedSeconds / 60) : 0;

    const result: TestResult = {
      wpm: Number(wpm.toFixed(1)),
      accuracy: Number(this.accuracy().toFixed(1)),
      mode: this.mode(),
      modeValue: this.modeValue(),
      timestamp: new Date(),
      wpmHistory: this.wpmHistory(),
      correctKeystrokes: this.correctKeystrokes(),
      incorrectKeystrokes: this.incorrectKeystrokes()
    };

    this.finished.set(true);
    this.lastResult.set(result);
    return result;
  }

  private recalculateIndexes(value: string): void {
    const parts = value.split(' ');
    const wordIndex = Math.max(0, parts.length - 1);
    const charIndex = parts[parts.length - 1]?.length ?? 0;

    this.currentWordIndex.set(Math.min(wordIndex, this.words().length - 1));
    this.currentCharIndex.set(charIndex);
  }

  private recalculateKeystrokes(value: string): void {
    const expected = this.words().join(' ');
    let correct = 0;

    for (let i = 0; i < value.length; i += 1) {
      if (value[i] === expected[i]) {
        correct += 1;
      }
    }

    this.correctKeystrokes.set(correct);
    this.incorrectKeystrokes.set(Math.max(0, value.length - correct));
  }

  private shuffle(words: string[]): string[] {
    for (let i = words.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [words[i], words[j]] = [words[j], words[i]];
    }
    return words;
  }
}
