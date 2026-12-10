import { handleDeleteMapMarker } from '../../../../server/mapRoutes.mjs';

export const dynamic = 'force-dynamic';

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  return handleDeleteMapMarker(request, id, process.env);
}
