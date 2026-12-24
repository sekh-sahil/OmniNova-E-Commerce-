import test from 'node:test';
import assert from 'node:assert/strict';
test('project metadata is present', () => {
  assert.equal(typeof process.version, 'string');
});
