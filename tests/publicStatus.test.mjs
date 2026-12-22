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
test('planned release stays private on origin failure, never fabricates live service', async () => {
  const { publishedStatus } = await import('../app/server/publicStatus.mjs');
  const failure = async () => { throw Error('offline'); };
  assert.deepEqual(await publishedStatus(env, failure, true), {state:'preparing', degraded:true});
  assert.deepEqual(await publishedStatus(env, failure, false), {state:'unknown'});
  const data = state => Response.json({state,players:2,mapReady:true,at:Math.floor(Date.now()/1000)});
  assert.deepEqual(await publishedStatus(env, async()=>data('maintenance'), true),{state:'maintenance'});
  assert.deepEqual(await publishedStatus(env, async()=>data('online'), true),{state:'preparing'});
  let calls = 0;
  assert.equal((await publishedStatus(env, async()=>++calls===1?failure():data('offline'),false)).state,'offline');
});
test('offline preview keeps player data and origin requests out of the response',async()=>{
  const { handleGetMapLive } = await import('../app/server/mapRoutes.mjs');
  let calls = 0;
  const res = await handleGetMapLive(new Request('https://example.org/api/map/live'),env,{
    preview:true, createPublicClient:()=>null,fetchImpl:async()=>{calls++;throw Error();},
  });
  const result=await res.json();
  assert.equal(calls,0);
  assert.equal(result.source,'preview');
  assert.equal(result.online,false);
  assert.deepEqual(result.spawn,{x:-16,z:-16});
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
