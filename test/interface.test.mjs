import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';
import vm from 'node:vm';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const layout = read('src/layouts/Layout.astro');
const css = read('public/style.css');

// Runs the layout's real theme script against a minimal DOM.
function runTheme(saved, blocked = false) {
  const script = layout.match(/<script>([\s\S]*?)<\/script>/)[1];
  const store = new Map(saved === undefined ? [] : [['tools-theme', saved]]);
  const state = { light: undefined, pressed: undefined, click: undefined, store };
  const guard = () => { if (blocked) throw new Error('storage blocked'); };
  vm.runInNewContext(stripTypeScriptTypes(script), {
    document: {
      body: { classList: { toggle: (_name, on) => { state.light = on; } } },
      getElementById: () => ({
        setAttribute: (_name, value) => { state.pressed = value; },
        addEventListener: (_name, handler) => { state.click = handler; },
      }),
    },
    localStorage: {
      getItem: (key) => { guard(); return store.get(key) ?? null; },
      setItem: (key, value) => { guard(); store.set(key, value); },
    },
    // A light system preference must not override the dark default.
    matchMedia: () => ({ matches: true }),
  });
  return state;
}

test('theme defaults to dark and restores a saved choice', () => {
  assert.equal(runTheme().light, false);
  assert.equal(runTheme('dark').light, false);
  assert.equal(runTheme('light').light, true);
});

test('theme toggle updates the page, button state and saved choice', () => {
  const state = runTheme();
  state.click();
  assert.equal(state.light, true);
  assert.equal(state.pressed, 'true');
  assert.equal(state.store.get('tools-theme'), 'light');
  state.click();
  assert.equal(state.light, false);
  assert.equal(state.store.get('tools-theme'), 'dark');
});

test('theme toggle works when storage is blocked', () => {
  const state = runTheme(undefined, true);
  assert.equal(state.light, false);
  state.click();
  assert.equal(state.light, true);
});

test('every layout class has a style rule', () => {
  const names = [...layout.matchAll(/class="([^"]+)"/g)].flatMap((match) => match[1].split(/\s+/));
  assert.ok(names.length > 0);
  for (const name of names) assert.match(css, new RegExp(`\\.${name}(?![\\w-])`), name);
});

test('skip link becomes visible on focus and targets main', () => {
  assert.match(layout, /class="skip-link" href="#main"/);
  assert.match(layout, /<main[^>]*id="main"[^>]*tabindex="-1"/);
  assert.match(css, /\.skip-link:focus \{ transform: none; \}/);
});

test('trees receive the page locale and use the built-in controls', () => {
  for (const name of ['ToolsHub', 'Visualizer', 'Minifier', 'CsvConverters', 'JsonYamlConverter']) {
    const source = read(`src/components/${name}.tsx`);
    const trees = source.match(/<Tree\b[^>]*>/g) ?? [];
    assert.ok(trees.length > 0, name);
    for (const tree of trees) assert.match(tree, /locale=\{locale\}/, name);
    assert.doesNotMatch(source, /querySelectorAll/, name);
  }
  for (const name of ['ToolsHub', 'Visualizer']) {
    assert.match(read(`src/components/${name}.tsx`), /<Tree\b[^>]*\bcontrols\b/, name);
  }
});
