import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import {
  CREATOR_COOKIE_NAME,
  createServiceSupabaseClient,
  verifyCreatorSession,
} from '../../server/inviteSecurity.mjs';
import InviteCreatorClient from './InviteCreatorClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '초대장 만들기',
  robots: { index: false, follow: false },
};

export default async function InviteCreatePage() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(CREATOR_COOKIE_NAME)?.value;
  if (!sessionCookie) notFound();

  const client = createServiceSupabaseClient();
  if (!client) notFound();

  const { data, error } = await client.rpc('get_invite_gate_config');
  if (error) notFound();

  const config = Array.isArray(data) ? data[0] : data;
  if (!config?.entry_key_hash) notFound();

  if (!verifyCreatorSession(sessionCookie, config.entry_key_version)) {
    notFound();
  }

  return <InviteCreatorClient />;
}
