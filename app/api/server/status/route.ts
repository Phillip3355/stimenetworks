import { MAP_PREVIEW } from '../../../shared/mapProtocol.mjs';
import { publishedStatus } from '../../../server/publicStatus.mjs';

export const dynamic = 'force-dynamic';

export async function GET() {
  const status = await publishedStatus(process.env, fetch, MAP_PREVIEW);
  return Response.json(status, { headers: {
    'Cache-Control': 'public, max-age=0, s-maxage=10, must-revalidate',
  } });
}
