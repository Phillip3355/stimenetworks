import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getServerGroupPresentation } from '../shared/serverGroup.mjs';

const group = getServerGroupPresentation();
export const metadata: Metadata = { title: '접속 안내', description: group.hasActive ? `${group.descriptionKo} Java × Bedrock 접속 안내와 기존 공개 가이드.` : 'Stime Legacy(비공개 지향)와 신규 서버(운영 전 · ???) 현황, Java × Bedrock 접속 안내.' };

export default function PageLayout({ children }: { children: ReactNode }) { return children; }
