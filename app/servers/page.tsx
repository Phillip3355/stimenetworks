import type { Metadata } from 'next';
import ServersHub from '../components/ServersHub';
import { getServerGroupPresentation } from '../shared/serverGroup.mjs';

const group = getServerGroupPresentation();
export const metadata: Metadata = {
  title: '서버 소개 · 26.4 Terralith 야생',
  description: group.hasActive
    ? group.descriptionKo
    : 'Java PC와 Bedrock 모바일·콘솔이 별도 모드 없이 함께 즐기는 26.4 Terralith 크로스플레이 야생 서버 소개 및 오픈 현황.',
};

export default function ServersPage() {
  return <ServersHub />;
}
