import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { TypingTestComponent } from './components/typing-test/typing-test.component';
import { ResultComponent } from './components/result/result.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'test', component: TypingTestComponent },
  { path: 'result', component: ResultComponent },
  { path: '**', redirectTo: '' }
];
