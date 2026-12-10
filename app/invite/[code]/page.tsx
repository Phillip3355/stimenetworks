import type { Metadata } from 'next';
import {
  createServiceSupabaseClient,
  hashInviteSecret,
  validateInviteCodeFormat,
} from '../../server/inviteSecurity.mjs';
import InviteLandingClient, { type InviteStatus } from './InviteLandingClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'StimeMC로 초대합니다',
  description: 'StimeMC 공식 멤버 초대장입니다. 규칙과 이용약관 동의 후 커뮤니티에 참여하세요.',
  robots: { index: false, follow: false },
};

async function resolveInviteState(code: string | null) {
  let status: InviteStatus = 'not_found';
  let inviterName = '';
  let expiresAt: string | null = null;
  let schemaUnavailable = false;

  if (!code) {
    return { status, inviterName, expiresAt, schemaUnavailable };
  }

  const client = createServiceSupabaseClient();
  if (!client) {
    return { status, inviterName, expiresAt, schemaUnavailable };
  }

  const tokenHash = hashInviteSecret(code);
  const { data, error } = await client.rpc('get_invite_by_hash', {
    p_token_hash: tokenHash,
  });

  if (error) {
    schemaUnavailable = true;
    return { status, inviterName, expiresAt, schemaUnavailable };
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (row) {
    inviterName = row.inviter_name ?? '';
    expiresAt = row.expires_at ?? null;
    if (row.revoked_at) status = 'revoked';
    else if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) status = 'expired';
    else status = 'active';
  }

  return { status, inviterName, expiresAt, schemaUnavailable };
}

export default async function InviteCodePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code: rawCode } = await params;
  const code = validateInviteCodeFormat(rawCode);
  const { status, inviterName, expiresAt, schemaUnavailable } = await resolveInviteState(code);

  return (
    <InviteLandingClient
      code={code ?? ''}
      status={status}
      inviterName={inviterName}
      expiresAt={expiresAt}
      schemaUnavailable={schemaUnavailable}
    />
  );
}
