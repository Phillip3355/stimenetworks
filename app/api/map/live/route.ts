import { handleGetMapLive } from '../../../server/mapRoutes.mjs';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  return handleGetMapLive(request, process.env);
}
