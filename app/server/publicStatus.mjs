import { resolveMapOrigin } from './mapRoutes.mjs';

export function filterMap(map, status) {
  if (status.state === 'online' && status.mapReady) return map;
  return { ...map, visibility: 'hidden', players: [], totalOnline: null,
    playerCount: null, dimensionCounts: {}, serviceState: status.state };
}

export async function publishedStatus(env, fetchImpl = fetch, preview = false) {
  let result = await getStatus(env, fetchImpl);
  if (result.state === 'unknown') result = await getStatus(env, fetchImpl);
  if (!preview || ['preparing','maintenance'].includes(result.state)) return result;
  return result.state === 'unknown' ? {state:'preparing', degraded:true} : {state:'preparing'};
}

export async function getStatus(env, fetchImpl = fetch) {
  const unknown = { state: 'unknown' };
  const { url } = resolveMapOrigin(env);
  if (!url) return unknown;
  try {
    const response = await fetchImpl(`${url}/tiles/service.json`, {
      redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(2800),
    });
    if (!response.ok) return unknown;
    const data = await response.json();
    if (!Number.isSafeInteger(data?.at) || Math.abs(Date.now()/1000 - data.at) > 45) return unknown;
    const { state, players, mapReady } = data;
    if (!['preparing', 'maintenance', 'offline', 'online'].includes(state)) return unknown;
    const result = { state };
    if (state === 'online') {
      if (!Number.isSafeInteger(players) || players < 0 || players > 100000) return unknown;
      Object.assign(result, { players, mapReady: mapReady === true });
    }
    for (const field of ['noticeKo', 'noticeEn']) {
      if (typeof data[field] === 'string') result[field] = data[field].slice(0, 160);
    }
    return result;
  } catch {
    return unknown;
  }
}
