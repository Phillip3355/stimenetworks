import test from 'node:test';
import assert from 'node:assert/strict';
test('test world map keeps tiles but not player data', async () => {
  const { filterMap } = await import('../app/server/publicStatus.mjs');
  const map = { online:true, players:['private'], totalOnline:1, playerCount:1, dimensionCounts:{a:1} };
  const hidden = filterMap(map, {state:'preparing'});
  assert.deepEqual(hidden.players, []);
  assert.equal(hidden.totalOnline, null);
  assert.equal(hidden.online,true);
  assert.equal(filterMap(map,{state:'online',mapReady:true}).totalOnline,1);
});
import { getStatus } from '../app/server/publicStatus.mjs';
const env = { MAP_ORIGIN_URL: 'https://example.org', VERCEL: '1' };
const load = data => getStatus(env, async (url, options) => {
  assert.equal(url, 'https://example.org/tiles/service.json');
  assert.equal(options.redirect, 'error');
  return Response.json({ at: Math.floor(Date.now()/1000), ...data });
});
test('public projection strips extras and hides prelaunch counts', async () => {
  assert.deepEqual(await load({state:'online',players:0,mapReady:true,secret:1}),{state:'online',players:0,mapReady:true});
  for (const state of ['preparing','maintenance','offline']) assert.deepEqual(await load({state,players:2}),{state});
});
test('stale, malformed or unreachable status is never live', async () => {
  for (const data of [{state:'online',players:-1},{state:'online',at:1,players:5},{state:'bad'}]) assert.deepEqual(await load(data),{state:'unknown'});
  assert.deepEqual(await getStatus(env,async()=>{ throw Error(); }),{state:'unknown'});
});
