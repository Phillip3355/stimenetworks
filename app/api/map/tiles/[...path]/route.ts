import { handleGetMapTile } from '../../../../server/mapRoutes.mjs';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  return handleGetMapTile(request, path, process.env);
}
