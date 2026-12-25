import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hasRisk,topicCodes} from '../public/assets/study-privacy.mjs';

test('common identifiers block the local review', () => {
  for (const text of ['a@example.invalid', 'https://example.invalid', '12 34 56 78', 'Innsatt 123456', 'Navn: Eksempel', 'Saksnummer: 2026/123', '１２３４５６７８']) {
    assert.equal(hasRisk(text),true);
  }
});
test('coded topics carry no quotes, references or dates', () => {
  const codes=topicCodes('Klagefrist 01.01.2026. § 42. Eksempeltekst.');
  assert.deepEqual(codes, ['legal_basis','appeal']);
});
test('a name alone can escape detection, so human review is required', () => {
  assert.equal(hasRisk('Ola Eksempel'),false);
});
