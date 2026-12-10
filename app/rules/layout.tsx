import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: '서버 규칙',
  description:
    'StimeMC 서버 핵심 규칙 요약과 StimeMC Survival 서버 이용 규정 전문(제1장~제8장 · 부칙)을 확인하세요.',
};

export default function PageLayout({ children }: { children: ReactNode }) {
  return children;
}
