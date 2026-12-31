import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, access} from 'node:fs/promises';

test('historical browser harness is superseded by a non-executable public test notice', async () => {
  const harness = new URL('../qa/browser-regression.html', import.meta.url);
  const source = await readFile(harness, 'utf8');
  assert.match(source, /superseded/i);
  assert.match(source, /disabled/i);
  assert.match(source, /node --test tests\/\*\.test\.mjs/);
  assert.match(source, /synthetic browser fixtures/i);
  assert.match(source, /not real (?:Google )?OAuth/i);
  assert.doesNotMatch(source, /<\s*(?:script|iframe|object|embed|button|form)\b/i);
  assert.doesNotMatch(source, /\bon[a-z]+\s*=|javascript\s*:|http-equiv\s*=/i);
  assert.doesNotMatch(source, /family-trip-v1|options\.length|\b13\b/);
  const reports = [...source.matchAll(/href="([^"#]+)"/g)].map(match => match[1]);
  assert.ok(reports.includes('demo-integration.json'), 'notice must link the public demo test report');
  for (const report of reports) {
    assert.match(report, /^[\w.-]+\.(?:json|md)$/);
    await access(new URL(report, harness));
  }
});
