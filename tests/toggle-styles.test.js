/**
 * Disclosure triangles should be easy to see and click.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(root, 'styles.css'), 'utf8');

/** Match a rule whose selector is exactly `selector`. */
function ruleBody(source, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?:^|})\\s*${escaped}\\s*\\{([^}]*)\\}`);
  const match = source.match(re);
  return match ? match[1] : '';
}

/** @param {string} body @param {string} prop */
function remValue(body, prop) {
  const re = new RegExp(`${prop}\\s*:\\s*([\\d.]+)rem`);
  const match = body.match(re);
  return match ? Number(match[1]) : NaN;
}

describe('disclosure toggle styles', () => {
  it('uses a larger triangle glyph and hit target than body text', () => {
    const toggle = ruleBody(css, '.toggle');
    assert.ok(toggle, 'expected .toggle rule');
    const fontSize = remValue(toggle, 'font-size');
    const width = remValue(toggle, 'width');
    const height = remValue(toggle, 'height');
    assert.ok(fontSize >= 1.35, `font-size ${fontSize}rem should be at least 1.35rem`);
    assert.ok(width >= 1.75, `width ${width}rem should be at least 1.75rem`);
    assert.ok(height >= 1.75, `height ${height}rem should be at least 1.75rem`);
  });

  it('vertically centers the disclosure triangle with its row', () => {
    const row = ruleBody(css, '.row');
    assert.ok(row, 'expected .row rule');
    assert.match(row, /align-items\s*:\s*center/);
    const col = row.match(/grid-template-columns\s*:\s*([\d.]+)rem/);
    assert.ok(col, 'expected a rem-sized toggle column');
    const toggle = ruleBody(css, '.toggle');
    const width = remValue(toggle, 'width');
    assert.equal(Number(col[1]), width, 'toggle column should match toggle width');
  });

  it('nudges the triangle slightly upward for optical alignment with the text', () => {
    const toggle = ruleBody(css, '.toggle');
    assert.match(
      toggle,
      /translateY\(\s*-\s*0\.(0[6-9]|1[0-2])rem\s*\)/,
      'expected a small negative translateY on .toggle',
    );
  });
});
