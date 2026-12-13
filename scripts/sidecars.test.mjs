import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const bytes = name => readFileSync(new URL('./fixtures/' + name, import.meta.url));
const evidence = JSON.parse(bytes('evidence.json'));
const hub = JSON.parse(bytes('hub-summary.json'));
const sidecarSchema = 'jankurai.evidence.v1.schema.json';
const hubSchema = 'hub-summary.schema.json';

// Distinguish schema rejection from a missing validator, timeout or crash.
function validate(schema, value, rejection) {
  const file = fileURLToPath(new URL('../schemas/' + schema, import.meta.url));
  const result = spawnSync('python3', ['-I', '-m', 'jsonschema', file], {
    input: JSON.stringify(value), encoding: 'utf8', timeout: 10000
  });
  assert.ifError(result.error);
  assert.equal(result.status, rejection ? 1 : 0, result.stderr);
  if (rejection) assert.match(result.stderr, rejection);
}

test('emitted Fleet bundle matches manifest, size budget and schemas', () => {
  const manifest = JSON.parse(bytes('manifest.json'));
  for (const name of ['evidence.json', 'hub-summary.json']) {
    const digest = createHash('sha256').update(bytes(name)).digest('hex');
    assert.equal(manifest.files[name], 'sha256:' + digest);
  }
  assert.ok(bytes('hub-summary.json').length <= 4096);
  validate(sidecarSchema, evidence);
  validate(hubSchema, hub);
  assert.equal(hub.score, evidence.result.score);
  assert.equal(manifest.report_fingerprint, evidence.proof.report_fingerprint);
});

test('incomplete provenance and missing counts fail closed', () => {
  for (const path of ['subject.repo', 'subject.dirty_worktree_known', 'inputs.input_fingerprint',
    'inputs.policy_fingerprint', 'inputs.scope_mode', 'proof.report_fingerprint',
    'proof.generated_at', 'explain', 'result.findings_by_severity.high']) {
    const value = structuredClone(evidence);
    const parts = path.split('.');
    const field = parts.pop();
    delete parts.reduce((obj, key) => obj[key], value)[field];
    validate(sidecarSchema, value, /required property/);
  }
});

test('invalid digests, oversized explanations and unknown freshness fail', () => {
  const bad = structuredClone(evidence);
  bad.proof.report_sha256 = 'sha256:bad';
  validate(sidecarSchema, bad, /not valid under any/);
  validate(sidecarSchema, { ...evidence, explain: Array(6).fill(evidence.explain[0]) }, /too long/);
  validate(hubSchema, { ...hub, score_freshness: 'probably' }, /not one of/);
  validate(hubSchema, { ...hub, score_freshness: undefined }, /required property/);
});

test('the earlier repo_name shape still requires freshness', () => {
  const prior = structuredClone(evidence);
  prior.subject.repo_name = prior.subject.repo;
  delete prior.subject.repo;
  prior.inputs = { scope_mode: 'full', freshness: 'fresh' };
  delete prior.explain;
  validate(sidecarSchema, prior);
  delete prior.inputs.freshness;
  validate(sidecarSchema, prior, /required property/);
});
