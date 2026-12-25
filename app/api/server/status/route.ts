import { publishedStatus } from '../../../server/publicStatus.mjs';

export const dynamic = 'force-dynamic';

export async function GET() {
  const status = await publishedStatus(process.env, fetch, false);
  return Response.json(status, { headers: {
    'Cache-Control': 'public, max-age=0, s-maxage=10, must-revalidate',
  } });
}
