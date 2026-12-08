import { test } from 'node:test';
import assert from 'node:assert/strict';
import { templateEditorUrl, TEMPLATES_EDITOR_ORIGIN } from '../src/lib/templates-editor.mjs';

test('editor URL points at the templates site edit route', () => {
  assert.equal(templateEditorUrl('4th-of-july-celebration'), 'https://templates.laravelmail.com/templates/4th-of-july-celebration/edit');
  assert.equal(TEMPLATES_EDITOR_ORIGIN, 'https://templates.laravelmail.com');
});

test('editor URL honours a custom origin and trims the trailing slash', () => {
  assert.equal(templateEditorUrl('apology-email', 'http://localhost:8000/'), 'http://localhost:8000/templates/apology-email/edit');
});

test('unsafe or empty slugs are rejected', () => {
  for (const bad of ['', '../x', 'a/b', 'a b', '"><script>', null, undefined]) {
    assert.throws(() => templateEditorUrl(bad), /Invalid template slug/, String(bad));
  }
});
