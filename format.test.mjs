import { parseXml } from './src/lib/xml.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { formatJson } from './src/lib/format.mjs';

test('nested repairs leave punctuation, quotes and escapes inside strings alone', () => {
  const input = String.raw`{items:[{_id:'it\'s "ok", } //', $x:'\\path',},], empty:'',}`;
  const expected = { items: [{ _id: "it's \"ok\", } //", $x: '\\path' }], empty: '' };
  assert.equal(formatJson(input).text, JSON.stringify(expected, null, 2));
});

test('preserve numeric tokens, special keys and scalar roots', () => {
  for (const token of ['null', 'false', '0', '""', '-0', '1e400', '0.0000000000000000000000001', '9007199254740993']) {
    assert.equal(formatJson(token).text, token);
  }
  assert.equal(formatJson('[9007199254740993]').treeSafe, false);
  assert.equal(formatJson('{__proto__:true,"":null}').text, '{\n  "__proto__": true,\n  "": null\n}');
  const text = JSON.stringify({ value: '📦\n"\\', valid: [true, false, 0, null] });
  assert.deepEqual(JSON.parse(formatJson(text).text), JSON.parse(text));
});

test('reject malformed, ambiguous and executable input', () => {
  for (const input of ['', '{', '{x:}', '[,]', '[1,,2]', '[1 2]', '01', 'null {}', "'oops", "'\\q'", '{"a":1, a:2}', '{a:1,"\\u0061":2}', '{x:undefined}', 'NaN', 'Infinity', '{x:run()}', '{...obj}', '{[key]:1}', '/*comment*/{}', '['.repeat(101)]) {
    assert.throws(() => formatJson(input), /at character/, input);
  }
});

test('XML preserves string attributes, repeated tags, entities and typed values', async () => {
  const xml = '<root id="007"><item>A &amp; B</item><item>42</item><active>true</active><empty/></root>';
  assert.deepEqual(await parseXml(xml), {
    root: { '@_id': '007', item: ['A & B', 42], active: true, empty: '' }
  });
});

test('XML keeps namespace prefixes and CDATA text', async () => {
  assert.deepEqual(await parseXml('<r xmlns:a="urn:x"><a:n><![CDATA[<ok>]]></a:n></r>'), {
    r: { '@_xmlns:a': 'urn:x', 'a:n': '<ok>' }
  });
});

const VALUE = 'Expected a JSON value. Quote strings and remove expressions';
const KEY = 'Expected a quoted key or ASCII identifier';

function rejects(cases) {
  for (const [input, message, character] of cases) {
    assert.throws(
      () => formatJson(input),
      { name: 'SyntaxError', message: `${message} at character ${character}` },
      JSON.stringify(input)
    );
  }
}

test('duplicate key errors point to the start of the repeated key', () => {
  rejects([
    ['{"a":1, a:2}', 'Duplicate object key', 9],
    ['{a:1,"\\u0061":2}', 'Duplicate object key', 6],
    ['{a:1,\n  a:2}', 'Duplicate object key', 9],
    ['{"📦":1,"📦":2}', 'Duplicate object key', 9]
  ]);
  assert.doesNotThrow(() => formatJson('[{a:1},{a:2}]'));
});

test('control character errors point to the control character', () => {
  rejects([
    ['"a\nb"', 'Escape control characters', 3],
    ['"\u0000"', 'Escape control characters', 2],
    ["'\t'", 'Escape control characters', 2],
    ['"📦\t"', 'Escape control characters', 4],
    ['{"a\tb":1}', 'Escape control characters', 4]
  ]);
  assert.equal(formatJson('"a\\nb"').text, '"a\\nb"');
});

test('EOF errors use 1-based UTF-16 positions', () => {
  const cases = [
    ['', VALUE, 1],
    ['   ', VALUE, 4],
    ['"📦', 'Unterminated string', 4],
    ['"📦\\', 'Invalid string escape', 5],
    ['["📦",', VALUE, 7],
    ['{"📦"', 'Expected ":" after key', 6],
    ['{"📦":', VALUE, 7],
    ['{"📦":1', 'Expected "," or "}"', 8]
  ];
  for (const [input, , character] of cases) {
    assert.equal(character, input.length + 1);
  }
  rejects(cases);
  rejects([['"📦" x', 'Unexpected input after value', 6]]);
});

test('malformed input reports exact messages and positions', () => {
  rejects([
    ['[,]', VALUE, 2],
    ['[1,,2]', VALUE, 4],
    ['[1 2]', 'Expected "," or "]"', 4],
    ['[1}', 'Expected "," or "]"', 3],
    ['{a:1]', 'Expected "," or "}"', 5],
    ['{,}', KEY, 2],
    ['{1:2}', KEY, 2],
    ['{a 1}', 'Expected ":" after key', 4],
    ['{a:undefined}', VALUE, 4],
    ['[]]', 'Unexpected input after value', 3],
    ['truex', 'Unexpected input after value', 5],
    ['01', 'Unexpected input after value', 2],
    ['1.', 'Unexpected input after value', 2],
    ['1e', 'Unexpected input after value', 2],
    ['.5', VALUE, 1],
    ['+1', VALUE, 1],
    ['-', VALUE, 1],
    ['"\\x41"', 'Invalid string escape', 3],
    ['"\\u12G4"', 'Invalid string escape', 3],
    ['"\\\'"', 'Invalid string escape', 3],
    ['\uFEFF{}', VALUE, 1],
    ['\u00A0{}', VALUE, 1]
  ]);
});

test('balanced nesting accepts 100 levels and rejects 101', () => {
  const arrays = (n) => '['.repeat(n) + ']'.repeat(n);
  const objects = (n) => '{"a":'.repeat(n) + 'null' + '}'.repeat(n);
  for (const nest of [arrays, objects]) {
    const input = nest(100);
    assert.equal(formatJson(input).text, JSON.stringify(JSON.parse(input), null, 2));
  }
  rejects([
    [arrays(101), 'Maximum nesting is 100 levels', 101],
    [objects(101), 'Maximum nesting is 100 levels', 501]
  ]);
});

test('treeSafe is true only when every numeric token round-trips lexically', () => {
  const safe = ['0', '-1', '1.5', '0.1', '9007199254740991', '9007199254740992', '1e+21', '1e-7'];
  const unsafe = ['-0', '1.0', '1e2', '1e3', '1.234567890123456789', '1E+21', '0.0000001', '1e400', '9007199254740993'];
  for (const [tokens, expected] of [[safe, true], [unsafe, false]]) {
    for (const token of tokens) {
      assert.deepEqual(formatJson(token), { text: token, treeSafe: expected }, token);
      assert.equal(formatJson(`{"a":[${token},1]}`).treeSafe, expected, token);
    }
  }
  assert.equal(formatJson('["1.0",{"1e400":true}]').treeSafe, true);
});
