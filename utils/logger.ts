// utils/logger.ts
// Test logging utility

import * as fs from 'fs';
import * as path from 'path';

type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG' | 'PASS' | 'FAIL';

class Logger {
  private logFile: string;
  private logs: string[] = [];

  constructor() {
    const reportsDir = path.join(process.cwd(), 'reports');
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    this.logFile = path.join(reportsDir, `test-log-${timestamp}.log`);
  }

  private formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level.padEnd(5)}] ${message}`;
  }

  private write(level: LogLevel, message: string): void {
    const formatted = this.formatMessage(level, message);
    this.logs.push(formatted);
    console.log(formatted);

    try {
      fs.appendFileSync(this.logFile, formatted + '\n');
    } catch {
      // Silently fail if file write fails
    }
  }

  info(message: string): void {
    this.write('INFO', message);
  }

  warn(message: string): void {
    this.write('WARN', message);
  }

  error(message: string): void {
    this.write('ERROR', message);
  }

  debug(message: string): void {
    this.write('DEBUG', message);
  }

  pass(message: string): void {
    this.write('PASS', `✅ ${message}`);
  }

  fail(message: string): void {
    this.write('FAIL', `❌ ${message}`);
  }

  step(stepNumber: number, description: string): void {
    this.write('INFO', `--- STEP ${stepNumber}: ${description} ---`);
  }

  testStart(testName: string): void {
    const separator = '='.repeat(60);
    this.write('INFO', separator);
    this.write('INFO', `TEST STARTED: ${testName}`);
    this.write('INFO', separator);
  }

  testEnd(testName: string, status: 'PASSED' | 'FAILED'): void {
    const separator = '='.repeat(60);
    this.write(status === 'PASSED' ? 'PASS' : 'FAIL', `TEST ${status}: ${testName}`);
    this.write('INFO', separator);
  }

  getLogs(): string[] {
    return this.logs;
  }
}

// Export singleton instance
export const logger = new Logger();
