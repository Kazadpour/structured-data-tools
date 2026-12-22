// Consume data tokens only. Keep numeric tokens as text even beyond IEEE-754.
export function formatJson(source) {
  let pos = 0;
  let treeSafe = true;

  // Positions are 1-based UTF-16 code units; EOF is source.length + 1.
  function fail(message, at = pos) {
    throw new SyntaxError(message + ' at character ' + (at + 1));
  }

  function take(pattern) {
    pattern.lastIndex = pos;
    const match = pattern.exec(source);
    if (!match) return '';
    pos = pattern.lastIndex;
    return match[0];
  }

  function peek() {
    take(/[ \t\r\n]+/y);
    return source[pos];
  }

  function string() {
    const quote = source[pos++];
    let json = '"';
    while (pos < source.length) {
      const c = source[pos++];
      if (c === quote) return JSON.parse(json + '"');
      if (c < ' ') fail('Escape control characters', pos - 1);
      if (c === '\\') {
        if (quote === "'" && source[pos] === "'") {
          pos++;
          json += "'";
        } else {
          const escape = take(/(?:["\\/bfnrt]|u[\da-fA-F]{4})/y);
          if (!escape) fail('Invalid string escape');
          json += '\\' + escape;
        }
      } else {
        json += c === '"' ? '\\"' : c;
      }
    }
    fail('Unterminated string');
  }

  function value(depth) {
    const c = peek();
    if (c === '"' || c === "'") return JSON.stringify(string());
    if (c !== '{' && c !== '[') {
      const literal = take(/true|false|null/y);
      if (literal) return literal;
      const number = take(/-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y);
      if (!number) fail('Expected a JSON value. Quote strings and remove expressions');
      if (String(Number(number)) !== number) treeSafe = false;
      return number;
    }

    if (depth >= 100) fail('Maximum nesting is 100 levels');
    pos++;
    const object = c === '{';
    const close = object ? '}' : ']';
    const keys = new Set();
    const entries = [];
    const indent = '  '.repeat(depth);
    while (peek() !== close) {
      let prefix = '';
      if (object) {
        const start = pos;
        const quoted = peek() === '"' || peek() === "'";
        const key = quoted ? string() : take(/[a-zA-Z_$][\w$]*/y);
        if (!quoted && !key) fail('Expected a quoted key or ASCII identifier');
        if (keys.has(key)) fail('Duplicate object key', start);
        keys.add(key);
        if (peek() !== ':') fail('Expected ":" after key');
        pos++;
        prefix = JSON.stringify(key) + ': ';
      }
      entries.push(indent + '  ' + prefix + value(depth + 1));
      if (peek() === close) break;
      if (peek() !== ',') fail('Expected "," or "' + close + '"');
      pos++;
    }
    pos++;
    return entries.length ? c + '\n' + entries.join(',\n') + '\n' + indent + close : c + close;
  }

  const text = value(0);
  if (peek() !== undefined) fail('Unexpected input after value');
  return { text, treeSafe };
}
