import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getServerGroupPresentation } from '../shared/serverGroup.mjs';

const group = getServerGroupPresentation();
export const metadata: Metadata = {
  title: '접속 안내',
  description: group.hasActive
    ? `${group.descriptionKo} Java × Bedrock 접속 안내.`
    : '26.4 Terralith 크로스플레이 야생 서버 오픈 현황 및 Java × Bedrock 접속 안내.',
};

export default function PageLayout({ children }: { children: ReactNode }) {
  return children;
}
