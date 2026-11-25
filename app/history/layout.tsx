import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = { title: '운영 기록', description: '초기 자체 호스팅에서 Rust 기반 서버 코어로 전환하기까지의 간략한 배경 기록.' };

export default function PageLayout({ children }: { children: ReactNode }) { return children; }
