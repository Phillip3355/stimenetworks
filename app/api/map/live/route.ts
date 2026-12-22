import { MAP_PREVIEW } from '../../../shared/mapProtocol.mjs';
import { handleGetMapLive } from '../../../server/mapRoutes.mjs';

import { filterMap, getStatus } from '../../../server/publicStatus.mjs';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  if (MAP_PREVIEW) return handleGetMapLive(request, process.env, { preview: true });
  const [response, status] = await Promise.all([
    handleGetMapLive(request, process.env), getStatus(process.env),
  ]);
  if (!response.ok || (status.state === 'online' && 'mapReady' in status && status.mapReady)) return response;
  return Response.json(filterMap(await response.json(), status), { headers: { 'Cache-Control': 'no-store' } });
}
