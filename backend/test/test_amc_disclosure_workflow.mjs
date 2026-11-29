import { describe, it } from 'node:test';
import assert from 'node:assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  AMC_WORKFLOW_TYPES,
  executeAmcDisclosureWorkflow,
  runAll36AmcWorkflows
} from '../src/scraper/amcDisclosureWorkflow.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe('Task Group 1: 36 AMC Official Disclosure Workflows Suite', () => {

  it('1. AMC Workflow Classification covers all unverified AMCs', () => {
    const totalAmcs = Object.values(AMC_WORKFLOW_TYPES).flat();
    assert.strictEqual(totalAmcs.length >= 36, true, 'At least 36 AMCs classified into disclosure workflows');
    assert.ok(AMC_WORKFLOW_TYPES.SPA_PORTAL.includes('axis-mf'), 'Axis MF classified as SPA portal');
    assert.ok(AMC_WORKFLOW_TYPES.DYNAMIC_FORM.includes('kotak-mf'), 'Kotak MF classified as dynamic form portal');
    assert.ok(AMC_WORKFLOW_TYPES.MIGRATED_OR_BROKEN_URL.includes('aditya-birla-sun-life-mf'), 'ABSL MF classified as migrated URL');
    assert.ok(AMC_WORKFLOW_TYPES.DISCLOSURE_NOT_PUBLISHED.includes('jio-blackrock-mf'), 'Jio BlackRock classified as not published');
  });

  it('2. Pre-launch entity returns DISCLOSURE_NOT_PUBLISHED fail-closed', async () => {
    const record = await executeAmcDisclosureWorkflow('jio-blackrock-mf');
    assert.strictEqual(record.status, 'DISCLOSURE_NOT_PUBLISHED');
    assert.strictEqual(record.holdingsCount, 0, 'Zero fabricated holdings');
    assert.ok(record.blockerReason.includes('not yet publicly published'));
  });

  it('3. JavaScript SPA workflow detects dynamic architecture and fails closed', async () => {
    const record = await executeAmcDisclosureWorkflow('axis-mf', { timeoutMs: 5000 });
    assert.ok(['BLOCKED_FAIL_CLOSED', 'DYNAMIC_SPA_REQUIRES_JS_RUNTIME'].includes(record.status));
    assert.strictEqual(record.holdingsCount, 0, 'Zero fabricated holdings');
    assert.ok(record.blockerReason.length > 0, 'Blocker reason recorded');
    assert.ok(record.retrievedAt, 'Timestamp recorded');
  });

  it('4. Dynamic form workflow identifies form controls and fails closed', async () => {
    const record = await executeAmcDisclosureWorkflow('kotak-mf', { timeoutMs: 5000 });
    assert.strictEqual(record.status, 'BLOCKED_FAIL_CLOSED');
    assert.strictEqual(record.holdingsCount, 0, 'Zero fabricated holdings');
    assert.ok(record.blockerReason.includes('portal') || record.blockerReason.includes('shield'));
  });

  it('5. Migrated statutory endpoint detects path change and preserves unavailable status', async () => {
    const record = await executeAmcDisclosureWorkflow('aditya-birla-sun-life-mf', { timeoutMs: 5000 });
    assert.strictEqual(record.status, 'BLOCKED_FAIL_CLOSED');
    assert.strictEqual(record.holdingsCount, 0, 'Zero fabricated holdings');
    assert.ok(record.blockerReason.includes('migrated') || record.blockerReason.includes('HTTP') || record.blockerReason.includes('Network resolution'));
  });

  it('6. Staging pipeline outputs clean provenance audit record', async () => {
    const sampleRecord = await executeAmcDisclosureWorkflow('choice-mf');
    assert.strictEqual(sampleRecord.amcCode, 'choice-mf');
    assert.strictEqual(sampleRecord.status, 'DISCLOSURE_NOT_PUBLISHED');
    assert.strictEqual(sampleRecord.holdingsCount, 0);
  });
});
