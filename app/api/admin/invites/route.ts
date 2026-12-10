import { handleAdminGetInvites } from '../../../server/inviteRoutes.mjs';

export const maxDuration = 15;

export async function GET(request: Request) {
  return handleAdminGetInvites(request);
}
