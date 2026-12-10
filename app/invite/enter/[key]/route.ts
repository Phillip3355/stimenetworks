import { NextResponse } from 'next/server';
import {
  CREATOR_COOKIE_NAME,
  CREATOR_COOKIE_TTL_SECONDS,
  createServiceSupabaseClient,
  hashInviteSecret,
  signCreatorSession,
  timingSafeHexEqual,
  validateInviteCodeFormat,
} from '../../../server/inviteSecurity.mjs';

export const dynamic = 'force-dynamic';

function notFoundResponse() {
  return new NextResponse('Not Found', {
    status: 404,
    headers: {
      'cache-control': 'no-store',
      'referrer-policy': 'no-referrer',
      'x-robots-tag': 'noindex, nofollow',
    },
  });
}

export async function GET(
  request: Request,
  context: { params: Promise<{ key: string }> },
) {
  const { key } = await context.params;
  const validKey = validateInviteCodeFormat(key);
  if (!validKey) return notFoundResponse();

  const client = createServiceSupabaseClient();
  if (!client) return notFoundResponse();

  try {
    const { data, error } = await client.rpc('get_invite_gate_config');
    if (error) return notFoundResponse();

    const config = Array.isArray(data) ? data[0] : data;
    if (!config?.entry_key_hash) return notFoundResponse();

    const keyHash = hashInviteSecret(validKey);
    if (!timingSafeHexEqual(keyHash, config.entry_key_hash)) {
      return notFoundResponse();
    }

    const signed = signCreatorSession({
      version: config.entry_key_version,
      exp: Date.now() + CREATOR_COOKIE_TTL_SECONDS * 1000,
    });

    const parsedReqUrl = new URL(request.url);
    const rawHost =
      request.headers.get('x-forwarded-host')?.split(',')[0]?.trim() ||
      request.headers.get('host')?.trim() ||
      '';
    const rawProto =
      request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() ||
      parsedReqUrl.protocol.replace(/:$/, '') ||
      'http';
    const safeProto = rawProto === 'https' ? 'https' : 'http';
    const safeOrigin =
      rawHost && /^[a-zA-Z0-9._:\-[\]]+$/.test(rawHost) && !rawHost.startsWith('0.0.0.0')
        ? `${safeProto}://${rawHost}`
        : parsedReqUrl.origin;

    const targetUrl = new URL('/invite/create', safeOrigin);
    const response = NextResponse.redirect(targetUrl, {
      status: 303,
      headers: {
        'cache-control': 'no-store',
        'referrer-policy': 'no-referrer',
        'x-robots-tag': 'noindex, nofollow',
      },
    });

    response.cookies.set({
      name: CREATOR_COOKIE_NAME,
      value: signed,
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: CREATOR_COOKIE_TTL_SECONDS,
      secure: targetUrl.protocol === 'https:',
    });

    return response;
  } catch {
    return notFoundResponse();
  }
}
