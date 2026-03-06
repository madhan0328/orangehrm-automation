// utils/custom-reporter.ts
import type {
  Reporter,
  TestCase,
  TestResult,
  FullResult,
  Suite,
} from '@playwright/test/reporter';
import * as fs from 'fs';
import * as path from 'path';

interface TestRecord {
  name: string;
  status: string;
  duration: number;
  error?: string;
  retries: number;
}

class CustomReporter implements Reporter {
  private results: TestRecord[] = [];
  private startTime: number = 0;

  onBegin(_config: unknown, suite: Suite): void {
    this.startTime = Date.now();
    console.log(`\n🚀 Starting test run with ${suite.allTests().length} tests\n`);
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const record: TestRecord = {
      name: test.titlePath().join(' > '),
      status: result.status,
      duration: result.duration,
      retries: result.retry,
    };

    if (result.error) {
      record.error = result.error.message || 'Unknown error';
    }

    this.results.push(record);

    const icon = result.status === 'passed' ? '✅' : result.status === 'failed' ? '❌' : '⚠️';
    console.log(`${icon} ${record.name} (${(result.duration / 1000).toFixed(2)}s)`);
  }

  onEnd(result: FullResult): void {
    const totalDuration = (Date.now() - this.startTime) / 1000;
    const passed = this.results.filter(r => r.status === 'passed').length;
    const failed = this.results.filter(r => r.status === 'failed').length;
    const skipped = this.results.filter(r => r.status === 'skipped').length;

    console.log('\n' + '='.repeat(60));
    console.log('📊 TEST EXECUTION SUMMARY');
    console.log('='.repeat(60));
    console.log(`Total Tests : ${this.results.length}`);
    console.log(`✅ Passed   : ${passed}`);
    console.log(`❌ Failed   : ${failed}`);
    console.log(`⚠️  Skipped  : ${skipped}`);
    console.log(`⏱  Duration : ${totalDuration.toFixed(2)}s`);
    console.log(`📋 Status   : ${result.status.toUpperCase()}`);
    console.log('='.repeat(60) + '\n');

    this.generateHTMLReport(passed, failed, skipped, totalDuration);
  }

  private generateHTMLReport(passed: number, failed: number, skipped: number, duration: number): void {
    const reportsDir = path.join(process.cwd(), 'reports');
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }

    const passRate = this.results.length > 0
      ? ((passed / this.results.length) * 100).toFixed(1)
      : '0';

    const rowsHTML = this.results.map(r => {
      const statusClass = r.status === 'passed' ? 'pass' : r.status === 'failed' ? 'fail' : 'skip';
      const statusIcon = r.status === 'passed' ? '✅' : r.status === 'failed' ? '❌' : '⚠️';
      const errorHTML = r.error
        ? `<div class="error-msg">${r.error.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>`
        : '';
      return `
        <tr class="${statusClass}-row">
          <td>${r.name}</td>
          <td><span class="badge ${statusClass}">${statusIcon} ${r.status.toUpperCase()}</span></td>
          <td>${(r.duration / 1000).toFixed(2)}s</td>
          <td>${r.retries}</td>
          <td>${errorHTML || '-'}</td>
        </tr>`;
    }).join('');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>OrangeHRM Test Execution Report</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f0f2f5; color: #333; }
    .header { background: linear-gradient(135deg, #FF6B35, #F7C59F); color: white; padding: 30px 40px; }
    .header h1 { font-size: 28px; font-weight: 700; }
    .header p { opacity: 0.9; margin-top: 5px; }
    .container { max-width: 1200px; margin: 30px auto; padding: 0 20px; }
    .stats-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px; margin-bottom: 30px; }
    .stat-card { background: white; border-radius: 12px; padding: 20px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .stat-card .value { font-size: 36px; font-weight: 700; }
    .stat-card .label { font-size: 13px; color: #666; margin-top: 4px; text-transform: uppercase; letter-spacing: 0.5px; }
    .stat-card.total .value { color: #333; }
    .stat-card.passed .value { color: #22c55e; }
    .stat-card.failed .value { color: #ef4444; }
    .stat-card.skipped .value { color: #f59e0b; }
    .stat-card.rate .value { color: #6366f1; }
    .progress-bar { background: white; border-radius: 12px; padding: 20px; margin-bottom: 30px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .progress-bar h3 { margin-bottom: 12px; font-size: 14px; color: #666; }
    .bar-track { height: 14px; border-radius: 7px; background: #f0f2f5; overflow: hidden; display: flex; }
    .bar-pass { height: 100%; background: #22c55e; width: ${passRate}%; transition: width 1s; }
    .bar-fail { height: 100%; background: #ef4444; width: ${this.results.length > 0 ? ((failed / this.results.length) * 100).toFixed(1) : 0}%; }
    .table-card { background: white; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); overflow: hidden; }
    .table-card h2 { padding: 20px 24px; font-size: 16px; border-bottom: 1px solid #eee; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #f8f9fa; padding: 12px 16px; text-align: left; font-size: 13px; color: #666; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    td { padding: 14px 16px; border-bottom: 1px solid #f0f2f5; font-size: 14px; vertical-align: top; }
    tr:last-child td { border-bottom: none; }
    .pass-row { background: rgba(34, 197, 94, 0.03); }
    .fail-row { background: rgba(239, 68, 68, 0.03); }
    .badge { padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
    .badge.pass { background: #dcfce7; color: #166534; }
    .badge.fail { background: #fee2e2; color: #991b1b; }
    .badge.skip { background: #fef3c7; color: #92400e; }
    .error-msg { font-size: 12px; color: #ef4444; background: #fee2e2; padding: 8px; border-radius: 6px; font-family: monospace; max-width: 400px; word-break: break-word; }
    .footer { text-align: center; padding: 30px; color: #999; font-size: 13px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>🧪 OrangeHRM Test Execution Report</h1>
    <p>Generated: ${new Date().toLocaleString()} | Duration: ${duration.toFixed(2)}s</p>
  </div>
  <div class="container">
    <div class="stats-grid">
      <div class="stat-card total"><div class="value">${this.results.length}</div><div class="label">Total Tests</div></div>
      <div class="stat-card passed"><div class="value">${passed}</div><div class="label">Passed</div></div>
      <div class="stat-card failed"><div class="value">${failed}</div><div class="label">Failed</div></div>
      <div class="stat-card skipped"><div class="value">${skipped}</div><div class="label">Skipped</div></div>
      <div class="stat-card rate"><div class="value">${passRate}%</div><div class="label">Pass Rate</div></div>
    </div>
    <div class="progress-bar">
      <h3>PASS RATE VISUALIZATION</h3>
      <div class="bar-track">
        <div class="bar-pass"></div>
        <div class="bar-fail"></div>
      </div>
    </div>
    <div class="table-card">
      <h2>📋 Test Results</h2>
      <table>
        <thead>
          <tr>
            <th>Test Name</th>
            <th>Status</th>
            <th>Duration</th>
            <th>Retries</th>
            <th>Error</th>
          </tr>
        </thead>
        <tbody>${rowsHTML}</tbody>
      </table>
    </div>
  </div>
  <div class="footer">OrangeHRM Automation Framework — Playwright + TypeScript</div>
</body>
</html>`;

    const reportFile = path.join(reportsDir, 'test-report.html');
    fs.writeFileSync(reportFile, html);
    console.log(`\n📄 Custom HTML report saved: ${reportFile}\n`);
  }
}

export default CustomReporter;
