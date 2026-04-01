import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { TestResult } from '../models/test-result';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  saveResult(result: TestResult): Observable<any> {
    void this.http;
    return of({ ok: true, result });
  }

  getLeaderboard(): Observable<TestResult[]> {
    void this.http;
    return of([]);
  }
}
