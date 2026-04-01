import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { TypingService } from '../../services/typing.service';

@Component({
  selector: 'app-result',
  standalone: true,
  imports: [BaseChartDirective],
  templateUrl: './result.component.html',
  styleUrl: './result.component.scss'
})
export class ResultComponent {
  private readonly typingService = inject(TypingService);
  private readonly router = inject(Router);

  readonly result = computed(() => this.typingService.lastResult());

  readonly chartData = computed<ChartConfiguration<'line'>['data']>(() => ({
    labels: this.typingService.checkpointLabels(),
    datasets: [
      {
        label: 'WPM',
        data: this.typingService.wpmHistory(),
        borderColor: '#e2b714',
        backgroundColor: 'rgba(226,183,20,0.2)',
        tension: 0.35,
        fill: true
      }
    ]
  }));

  readonly chartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    scales: {
      x: { ticks: { color: '#a9adc1' }, grid: { color: '#2a2d46' } },
      y: { ticks: { color: '#a9adc1' }, grid: { color: '#2a2d46' } }
    },
    plugins: {
      legend: { labels: { color: '#a9adc1' } }
    }
  };

  retest(): void {
    this.typingService.startNewTest(false);
    void this.router.navigateByUrl('/test');
  }

  next(): void {
    this.typingService.startNewTest(true);
    void this.router.navigateByUrl('/test');
  }
}
