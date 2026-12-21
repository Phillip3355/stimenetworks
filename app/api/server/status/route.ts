import { getStatus } from '../../../server/publicStatus.mjs';

export const dynamic = 'force-dynamic';

export async function GET() {
  const status = await getStatus(process.env);
  return Response.json(status, { headers: {
    'Cache-Control': 'public, max-age=0, s-maxage=10, must-revalidate',
  } });
}
