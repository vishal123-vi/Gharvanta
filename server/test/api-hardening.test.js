import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { app } from '../src/app.js';

const serverRoot = fileURLToPath(new URL('..', import.meta.url));
let server;
let baseUrl;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test('health is live while readiness reports a disconnected database', async () => {
  const health = await fetch(`${baseUrl}/api/health`);
  assert.equal(health.status, 200);

  const readiness = await fetch(`${baseUrl}/api/ready`);
  assert.equal(readiness.status, 503);
  assert.equal((await readiness.json()).dbState, 'disconnected');
});

test('authentication endpoints rate-limit repeated attempts', async () => {
  let response;
  for (let attempt = 0; attempt < 11; attempt += 1) {
    response = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
  }

  assert.equal(response.status, 429);
});

test('production config rejects the example JWT secret', () => {
  const result = spawnSync(
    process.execPath,
    ['--input-type=module', '-e', "import('./src/config/env.js')"],
    {
      cwd: serverRoot,
      encoding: 'utf8',
      env: {
        ...process.env,
        NODE_ENV: 'production',
        MONGO_URI: 'mongodb://127.0.0.1:27017/gharvanta',
        JWT_SECRET: 'replace_with_a_strong_secret_key',
      },
    }
  );

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /unique JWT_SECRET of at least 32 characters/);
});
