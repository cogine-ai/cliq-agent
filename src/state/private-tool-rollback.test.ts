import assert from 'node:assert/strict';
import { test } from 'node:test';

import { canonicalSha256 } from '../kernel/canonical.js';
import { digestOmitting } from '../kernel/identity.js';
import type { InvocationJournalEntry } from '../kernel/types.js';
import type { ToolRequestV1 } from '../kernel/tool-authorization.js';
import {
  decodePrivateToolRollback,
  hasOnlySettledPrivateToolUnknowns,
  planPrivateRollbackResult,
  type PrivateToolRollbackV1
} from './private-tool-rollback.js';

const ref = (digit: string) => digit.repeat(64);
const budget = Object.freeze({ modelTokens: 0, costMicros: 0, toolCalls: 1, repairAttempts: 0 });
const ts = '2026-10-17T01:00:00.000Z';

function journalEntry(overrides: Partial<InvocationJournalEntry> & Pick<InvocationJournalEntry, 'seq' | 'phase'>): InvocationJournalEntry {
  return {
    runId: 'run-1', opId: 'tool-op', opKind: 'tool', attempt: 0, leaseEpoch: 1,
    target: ref('1'), requestRef: ref('2'), replayClass: 'manual', budgetDelta: budget,
    timestamp: ts, ...overrides
  };
}

function rollbackEvidence(overrides: Partial<PrivateToolRollbackV1> = {}): PrivateToolRollbackV1 {
  const value: PrivateToolRollbackV1 = {
    schemaVersion: 1, format: 'cliq-private-tool-rollback-v1', code: 'TOOL_EXECUTION_FAILED',
    failureKind: 'private_effect_rolled_back', runId: 'run-1', opId: 'tool-op', attempt: 0,
    dispatchId: 'dispatch-1', preparedJournalSeq: 1, claimJournalSeq: 2, unknownJournalSeq: 3,
    requestRef: ref('3'), targetRef: ref('4'), grantRef: ref('5'), sandboxLaunchSpecRef: ref('6'),
    workerLaunchId: 'launch-1', leaseEpoch: 1, generationRef: ref('7'), generationIdentityDigest: ref('8'),
    checkpointId: 'checkpoint-1', workspaceStateRef: ref('9'), quarantineEvidenceRef: ref('a'),
    quarantineEvidenceDigest: ref('b'), retirementEvidenceRef: ref('c'), retirementEvidenceDigest: ref('d'),
    inspectorIdentityRef: ref('e'), inspectorIdentityDigest: ref('f'), observedAt: ts, evidenceDigest: '',
    ...overrides
  };
  value.evidenceDigest = digestOmitting(value, 'evidenceDigest');
  return value;
}

test('hasOnlySettledPrivateToolUnknowns accepts one charged manual private unknown', () => {
  const prepared = journalEntry({ seq: 1, phase: 'prepared', grantRef: ref('7') });
  const unknown = journalEntry({ seq: 3, phase: 'unknown', budgetSettlementRef: ref('8'), budgetDelta: budget });
  assert.equal(hasOnlySettledPrivateToolUnknowns([prepared, unknown]), true);
});

test('hasOnlySettledPrivateToolUnknowns rejects extra open phases or mismatched pessimistic charge', () => {
  const prepared = journalEntry({ seq: 1, phase: 'prepared', grantRef: ref('7') });
  const unknown = journalEntry({ seq: 3, phase: 'unknown', budgetSettlementRef: ref('8'), budgetDelta: budget });
  const otherPrepared = journalEntry({ seq: 4, phase: 'prepared', opId: 'other-op', grantRef: ref('9') });
  assert.equal(hasOnlySettledPrivateToolUnknowns([prepared, unknown, otherPrepared]), false, 'two latest open phases');
  assert.equal(hasOnlySettledPrivateToolUnknowns([prepared, journalEntry({ seq: 3, phase: 'unknown', budgetSettlementRef: ref('8'),
    budgetDelta: { ...budget, toolCalls: 2 } })]), false, 'charge differs from preparation');
  assert.equal(hasOnlySettledPrivateToolUnknowns([prepared, journalEntry({ seq: 2, phase: 'prepared' })]), false, 'latest phase is not unknown');
  assert.equal(hasOnlySettledPrivateToolUnknowns([prepared, journalEntry({ seq: 2, phase: 'unknown' })]), false, 'unknown lacks settlement');
  const model = journalEntry({ seq: 1, phase: 'prepared', opKind: 'model', replayClass: 'retry' });
  assert.equal(hasOnlySettledPrivateToolUnknowns([model, journalEntry({ seq: 2, phase: 'unknown', budgetSettlementRef: ref('8') })]), false);
});

test('decodePrivateToolRollback requires closed original invocation evidence', () => {
  const evidence = rollbackEvidence();
  assert.deepEqual(decodePrivateToolRollback(evidence), evidence);
  for (const change of [
    { claimJournalSeq: 1 }, { unknownJournalSeq: 2 }, { failureKind: 'remote_failure' },
    { observedAt: 'not-canonical' }, { generationRef: 'short' }
  ]) {
    const mutated = { ...evidence, ...change, evidenceDigest: '' } as PrivateToolRollbackV1;
    mutated.evidenceDigest = digestOmitting(mutated, 'evidenceDigest');
    assert.throws(() => decodePrivateToolRollback(mutated), TypeError);
  }
  const forgedDigest = rollbackEvidence();
  forgedDigest.evidenceDigest = ref('0');
  assert.throws(() => decodePrivateToolRollback(forgedDigest), TypeError);
});

test('planPrivateRollbackResult binds retained diagnostics to the sealed worker proof', () => {
  const evidence = rollbackEvidence();
  const request: ToolRequestV1 = {
    schemaVersion: 1, format: 'cliq-tool-request-v1', runId: 'run-1', opId: 'tool-op',
    frontierRef: ref('1'), assemblyRef: ref('2'), batchItemId: 'batch-1', callId: 'call-1', callIndex: 0,
    toolName: 'edit', inputRef: ref('3'), inputDigest: ref('4'), targetRef: ref('5'), targetDigest: ref('6'),
    requestDigest: ref('7')
  };
  const createdAt = '2026-10-17T01:01:00.000Z';
  const planned = planPrivateRollbackResult(request, evidence, createdAt);
  assert.equal(planned.item.outcome, 'error');
  assert.equal(planned.item.runId, request.runId);
  assert.equal(planned.artifacts.length, 2);
  const payloadPlan = planned.artifacts[1]!;
  const payload = JSON.parse(Buffer.from(payloadPlan.bytes).toString('utf8')) as {
    format: string; diagnosticRef: string; diagnosticDigest: string; journalErrorDigest: string;
  };
  assert.equal(payload.format, 'cliq-tool-result-payload-v1');
  assert.equal(payload.diagnosticRef, canonicalSha256(evidence));
  assert.equal(payload.diagnosticDigest, evidence.evidenceDigest);
  assert.equal(payload.journalErrorDigest, evidence.evidenceDigest);
  assert.equal(planned.item.createdAt, createdAt);
});