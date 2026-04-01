import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TypingService, TestMode } from '../../services/typing.service';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  private readonly typingService = inject(TypingService);
  private readonly router = inject(Router);

  readonly selectedMode = signal<TestMode>('time');
  readonly selectedValue = signal(60);

  readonly timeModes = [15, 30, 60, 5];
  readonly wordModes = [50, 100, 300];

  setMode(mode: TestMode): void {
    this.selectedMode.set(mode);
    this.selectedValue.set(mode === 'time' ? 60 : 50);
  }

  setValue(value: number): void {
    this.selectedValue.set(value);
  }

  start(): void {
    this.typingService.configure(this.selectedMode(), this.selectedValue());
    this.typingService.startNewTest();
    void this.router.navigateByUrl('/test');
  }
}
