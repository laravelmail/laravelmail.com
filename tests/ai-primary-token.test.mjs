import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const client = readFileSync(new URL('../src/lib/ai-client.ts', import.meta.url), 'utf8');
const provider = readFileSync(new URL('../src/lib/ai-provider.ts', import.meta.url), 'utf8');

// llm.laravelmail.com sits behind an nginx Bearer gate; the server-side Worker
// must authenticate with PRIMARY_AI_TOKEN (SSR env only, never shipped to the browser).

test('primary token is read from the SSR env only', () => {
  assert.match(client, /function getPrimaryAiToken\(\)/);
  assert.match(client, /import\.meta\.env\.SSR[\s\S]{0,120}PRIMARY_AI_TOKEN/);
});

test('primary token is passed to the LocalProvider', () => {
  assert.match(client, /runtimeEnv\?\.PRIMARY_AI_TOKEN\?\.trim\(\) \|\| getPrimaryAiToken\(\)/);
  assert.match(client, /new LocalProvider\(primaryEndpoint, DEFAULT_PRIMARY_MODEL, primaryAiToken\)/);
});

test('the API endpoint forwards the Workers runtime env binding', () => {
  const endpoint = readFileSync(new URL('../src/pages/api/ai-generate.ts', import.meta.url), 'utf8');
  const calls = endpoint.match(/generateWithProviderFallback\(prompt, \{ env: \(event\.locals as any\)\?\.runtime\?\.env \}\)/g) || [];
  assert.equal(calls.length, 2, 'GET and POST both forward locals.runtime.env');
});

test('LocalProvider sends Authorization only when a key is configured', () => {
  assert.match(provider, /constructor\(endpoint: string, model: string, apiKey\?: string\)/);
  assert.match(provider, /if \(this\.apiKey\) headers\["Authorization"\] = `Bearer \$\{this\.apiKey\}`/);
  // both call paths (isAvailable + generate) must use the shared headers helper
  assert.ok((provider.match(/headers: this\.headers\(\)/g) || []).length >= 2);
});
