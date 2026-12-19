import type { Metadata } from 'next';
import ServersHub from '../components/ServersHub';
import { getServerGroupPresentation } from '../shared/serverGroup.mjs';

const group = getServerGroupPresentation();
export const metadata: Metadata = {
  title: '서버 소개 · 26.4 Terralith 야생',
  description: group.hasActive
    ? group.descriptionKo
    : 'Java PC와 Bedrock(모바일·Windows)이 모드 없이 함께하는 26.4 Terralith 야생 서버 소개.',
};

export default function ServersPage() {
  return <ServersHub />;
}
