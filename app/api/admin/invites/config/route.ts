import { handleAdminUpdateConfig } from '../../../../server/inviteRoutes.mjs';

export const maxDuration = 15;

export async function PUT(request: Request) {
  return handleAdminUpdateConfig(request);
}
