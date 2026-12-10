import type { Metadata } from 'next';
import ServerDetail from '../../components/ServerDetail';
import { getServerBySlug, getServerMetadata } from '../../shared/serverGroup.mjs';

export const metadata: Metadata = getServerMetadata(getServerBySlug('the-great-war'), {
  title: '이전 서버 기록',
  description: '이전 서버 기록 페이지입니다. 현재 StimeMC는 하나의 26.4 Terralith 크로스플레이 야생 서버로 통합 운영합니다.',
});

export default function GreatWarPage() {
  return <ServerDetail server={getServerBySlug('the-great-war')!} />;
}
