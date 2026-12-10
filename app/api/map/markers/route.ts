import { handleCreateMapMarker, handleGetMapMarkers } from '../../../server/mapRoutes.mjs';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  return handleGetMapMarkers(request, process.env);
}

export async function POST(request: Request) {
  return handleCreateMapMarker(request, process.env);
}
