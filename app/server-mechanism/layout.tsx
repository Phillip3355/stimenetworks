import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = { title: 'Rust 서버 아키텍처', description: 'Geyser 없는 자체 프로토콜 기반 Java × Bedrock 크로스플레이와 Rust 서버 코어 설계 방향.' };

export default function PageLayout({ children }: { children: ReactNode }) { return children; }
