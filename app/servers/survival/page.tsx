import type { Metadata } from 'next';
import ServerDetail from '../../components/ServerDetail';
import { getServerBySlug, getServerMetadata } from '../../shared/serverGroup.mjs';

export const metadata: Metadata = getServerMetadata(getServerBySlug('survival'), {
  title: '26.4 Terralith 야생 서버',
  description: 'Java PC와 Bedrock 모바일·콘솔이 함께 즐기는 StimeMC 26.4 Terralith 크로스플레이 야생 서버입니다.',
});

export default function SurvivalPage() {
  return <ServerDetail server={getServerBySlug('survival')!} />;
}
