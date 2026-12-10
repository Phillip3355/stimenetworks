import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = { title: '서버 아키텍처', description: '바닐라 로직 100% 보존 Fabric 0.20.1 + Java 25 Generational ZGC + Geyser/Floodgate + 차등 시야(8~32청크) + Playit 3-터널 + Jarvis 자동 관제 아키텍처.' };

export default function PageLayout({ children }: { children: ReactNode }) { return children; }
