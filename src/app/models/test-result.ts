export interface TestResult {
  userId?: string;
  wpm: number;
  accuracy: number;
  mode: 'time' | 'words';
  modeValue: number;
  timestamp: Date;
  wpmHistory: number[];
  correctKeystrokes: number;
  incorrectKeystrokes: number;
}
