import { handleAdminRevokeInvite } from '../../../../server/inviteRoutes.mjs';

export const maxDuration = 15;

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  return handleAdminRevokeInvite(request, id);
}
