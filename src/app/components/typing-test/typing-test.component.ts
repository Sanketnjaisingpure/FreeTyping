import { Component, computed, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TypingService } from '../../services/typing.service';
import { TimerService } from '../../services/timer.service';

@Component({
  selector: 'app-typing-test',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './typing-test.component.html',
  styleUrl: './typing-test.component.scss'
})
export class TypingTestComponent {
  private readonly typingService = inject(TypingService);
  private readonly timerService = inject(TimerService);
  private readonly router = inject(Router);

  readonly words = this.typingService.words;
  readonly input = this.typingService.input;
  readonly mode = this.typingService.mode;
  readonly modeValue = this.typingService.modeValue;
  readonly currentWordIndex = this.typingService.currentWordIndex;
  readonly currentCharIndex = this.typingService.currentCharIndex;
  readonly remainingSeconds = this.timerService.remainingSeconds;
  readonly elapsedSeconds = this.timerService.elapsedSeconds;

  readonly timerLabel = computed(() => this.mode() === 'time' ? this.remainingSeconds() : this.elapsedSeconds());

  private lastSample = 0;

  constructor() {
    effect(() => {
      const elapsed = this.elapsedSeconds();
      if (elapsed > 0 && this.mode() === 'time' && elapsed % 5 === 0 && elapsed !== this.lastSample) {
        this.typingService.sampleWpm(elapsed);
        this.lastSample = elapsed;
      }
      if (this.mode() === 'words' && this.currentWordIndex() > 0 && this.currentWordIndex() % 10 === 0 && this.currentWordIndex() !== this.lastSample) {
        this.typingService.sampleWpm(Math.max(1, elapsed));
        this.lastSample = this.currentWordIndex();
      }
    });
  }

  onInput(value: string): void {
    if (!this.typingService.started()) {
      this.typingService.started.set(true);
      if (this.mode() === 'time') {
        this.timerService.startCountDown(this.modeValue(), () => this.finish());
      } else {
        this.timerService.startStopwatch();
      }
    }

    this.typingService.handleInput(value);

    if (this.mode() === 'words' && this.typingService.currentWordIndex() >= this.words().length - 1 && value.endsWith(' ')) {
      this.finish();
    }
  }

  getCharClass(wordIndex: number, charIndex: number, char: string): string {
    const typedChars = this.input().split(' ');
    const typedWord = typedChars[wordIndex] ?? '';

    if (charIndex < typedWord.length) {
      return typedWord[charIndex] === char ? 'correct' : 'incorrect';
    }

    if (wordIndex === this.currentWordIndex() && charIndex === this.currentCharIndex()) {
      return 'current';
    }

    return '';
  }

  private finish(): void {
    this.timerService.stop();
    const elapsed = Math.max(1, this.elapsedSeconds() || this.modeValue());
    this.typingService.finalize(elapsed);
    void this.router.navigateByUrl('/result');
  }
}
