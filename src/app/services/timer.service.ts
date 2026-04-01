import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TimerService {
  readonly elapsedSeconds = signal(0);
  readonly remainingSeconds = signal(0);
  readonly running = signal(false);

  private intervalId: number | null = null;

  startCountDown(seconds: number, onDone: () => void): void {
    this.stop();
    this.remainingSeconds.set(seconds);
    this.elapsedSeconds.set(0);
    this.running.set(true);

    this.intervalId = window.setInterval(() => {
      this.elapsedSeconds.update((v) => v + 1);
      this.remainingSeconds.update((v) => Math.max(0, v - 1));

      if (this.remainingSeconds() === 0) {
        this.stop();
        onDone();
      }
    }, 1000);
  }

  startStopwatch(): void {
    this.stop();
    this.elapsedSeconds.set(0);
    this.remainingSeconds.set(0);
    this.running.set(true);

    this.intervalId = window.setInterval(() => {
      this.elapsedSeconds.update((v) => v + 1);
    }, 1000);
  }

  stop(): void {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.running.set(false);
  }

  reset(): void {
    this.stop();
    this.elapsedSeconds.set(0);
    this.remainingSeconds.set(0);
  }
}
