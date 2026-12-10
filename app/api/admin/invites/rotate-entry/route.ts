import { handleAdminRotateEntry } from '../../../../server/inviteRoutes.mjs';

export const maxDuration = 15;

export async function POST(request: Request) {
  return handleAdminRotateEntry(request);
}
