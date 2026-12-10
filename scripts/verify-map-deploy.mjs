#!/usr/bin/env node
/**
 * End-to-end live map deployment verifier for StimeMC (`/map`).
 * Usage:
 *   npm run verify:map -- --local   (verify local Next.js + Squaremap loopback)
 *   npm run verify:map              (verify production stimemc.xyz + Tailscale Funnel :8443)
 */
import assert from 'node:assert/strict';

const DEFAULT_PROD_ORIGIN = 'https://phillip-hp-probook-440-g8-notebook-pc.taileb70e7.ts.net:8443';
const isLocal = process.argv.includes('--local');
const siteBase = (
  process.env.VERIFY_SITE_URL || (isLocal ? 'http://127.0.0.1:3000' : 'https://stimemc.xyz')
).replace(/\/+$/, '');
const tileBase = (
  process.env.VERIFY_TILE_ORIGIN || (isLocal ? `${siteBase}/api/map/tiles` : `${DEFAULT_PROD_ORIGIN}/tiles`)
).replace(/\/+$/, '');
const expectedTileOrigin = (() => {
  try {
    return new URL(tileBase).origin;
  } catch {
    return DEFAULT_PROD_ORIGIN;
  }
})();

let passed = 0;
let failed = 0;

async function check(label, fn) {
  try {
    const detail = await fn();
    passed += 1;
    console.log(`✔ ${label}${detail ? ` — ${detail}` : ''}`);
  } catch (err) {
    failed += 1;
    console.error(`✘ ${label} — ${err instanceof Error ? err.message : String(err)}`);
  }
}

async function fetchWithTimeout(url, options = {}) {
  return fetch(url, {
    ...options,
    signal: AbortSignal.timeout(8000),
    redirect: 'manual',
  });
}

console.log(`Verifying StimeMC Live Map (${isLocal ? 'LOCAL' : 'PRODUCTION'})`);
console.log(`  Site:  ${siteBase}`);
console.log(`  Tiles: ${tileBase}\n`);

await check('GET /map HTML & security headers', async () => {
  const res = await fetchWithTimeout(`${siteBase}/map`);
  assert.equal(res.status, 200, `expected 200, got ${res.status}`);
  assert.equal(res.headers.get('x-frame-options'), 'DENY', 'missing X-Frame-Options: DENY');
  const csp = res.headers.get('content-security-policy') || '';
  if (!isLocal) {
    assert.ok(csp.includes(expectedTileOrigin), `CSP missing ${expectedTileOrigin}`);
  } else {
    assert.ok(csp.includes(DEFAULT_PROD_ORIGIN), `CSP missing ${DEFAULT_PROD_ORIGIN}`);
  }
  return 'HTTP 200, X-Frame-Options: DENY, CSP OK';
});

await check('GET /api/map/live?dim=overworld', async () => {
  const res = await fetchWithTimeout(`${siteBase}/api/map/live?dim=overworld`);
  assert.equal(res.status, 200, `expected 200, got ${res.status}`);
  const data = await res.json();
  assert.equal(data.online, true, `expected online=true, got ${JSON.stringify({ online: data.online, source: data.source })}`);
  assert.equal(data.worldKey, 'minecraft_overworld');
  return `online=${data.online}, source=${data.source}, players=${data.totalOnline}/${data.maxPlayers}`;
});

await check('GET /api/map/markers?dim=overworld', async () => {
  const res = await fetchWithTimeout(`${siteBase}/api/map/markers?dim=overworld`);
  assert.equal(res.status, 200, `expected 200, got ${res.status}`);
  const data = await res.json();
  assert.ok(Array.isArray(data.markers), 'markers must be array');
  if (!isLocal) {
    assert.equal(data.schemaReady, true, 'Supabase map_markers migration not applied (schemaReady=false)');
  }
  return `schemaReady=${data.schemaReady}, publicMarkers=${data.markers.length}`;
});

await check('GET structures.json (structures + spawners + geodes)', async () => {
  const res = await fetchWithTimeout(`${tileBase}/structures.json`);
  assert.equal(res.status, 200, `expected 200, got ${res.status}`);
  if (!isLocal) {
    const acao = res.headers.get('access-control-allow-origin') || '';
    assert.ok(acao === '*' || acao === siteBase, `unexpected CORS header: ${acao}`);
  }
  const data = await res.json();
  const ow = data?.worlds?.minecraft_overworld ?? [];
  assert.ok(Array.isArray(ow), 'missing worlds.minecraft_overworld');
  return `overworld=${ow.length} items, generatedAt=${data.generatedAt || 'n/a'}`;
});

await check('GET slime-chunks.json (seed-free bitset)', async () => {
  const res = await fetchWithTimeout(`${tileBase}/slime-chunks.json`);
  assert.equal(res.status, 200, `expected 200, got ${res.status}`);
  const text = await res.text();
  assert.ok(!/"seed"/i.test(text), 'seed field must never appear in slime-chunks.json');
  const data = JSON.parse(text);
  assert.ok(typeof data.bits === 'string' && data.bits.length > 0, 'missing Base64 bits');
  return `chunks=[${data.minChunkX}..${data.maxChunkX}]x[${data.minChunkZ}..${data.maxChunkZ}], slimeCount=${data.slimeCount}`;
});

await check('GET players.json direct access blocked (403)', async () => {
  const res = await fetchWithTimeout(`${tileBase}/players.json`);
  assert.equal(res.status, 403, `expected 403 Forbidden for direct players.json, got ${res.status}`);
  return 'HTTP 403 Forbidden';
});

await check('GET /api/map/tiles/players.json proxy blocked (403)', async () => {
  const res = await fetchWithTimeout(`${siteBase}/api/map/tiles/players.json`);
  assert.equal(res.status, 403, `expected 403 Forbidden on proxy players.json, got ${res.status}`);
  return 'HTTP 403 Forbidden';
});

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
