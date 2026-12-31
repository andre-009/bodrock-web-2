import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';

test('demo artifact contains only the standalone approved page', async () => {
  const output = new URL('../demo-dist/', import.meta.url);
  assert.deepEqual(await readdir(output), ['index.html']);
  const document = await readFile(new URL('index.html', output), 'utf8');
  assert.equal(document, await readFile(new URL('../docs/index.html', import.meta.url), 'utf8'));
  assert.match(document, /name="robots" content="noindex, nofollow"/);
  assert.match(document, /Demo only\. Use sample details\. Nothing is sent or stored/);
  assert.match(document, /recorded tests with sample data/);
  assert.match(document, /event\.preventDefault\(\)/);
  assert.doesNotMatch(document, /<script\s+[^>]*src=|\b(?:fetch|sendBeacon)\s*\(|XMLHttpRequest/);
});

test('Vercel disables automatic deployments and outbound form requests', async () => {
  const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.equal(config.git.deploymentEnabled, false);
  assert.equal(config.outputDirectory, 'demo-dist');
  const policy = config.headers.flatMap(entry => entry.headers)
    .find(header => header.key === 'Content-Security-Policy');
  assert.match(policy.value, /default-src 'none';/);
  assert.match(policy.value, /form-action 'none';/);
});
