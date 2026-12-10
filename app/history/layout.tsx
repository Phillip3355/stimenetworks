import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = { title: '운영 기록', description: '초기 자체 호스팅과 Rust 실험 코어를 거쳐 바닐라 무손실 Fabric 0.20.1 · Java 25 ZGC · Jarvis 아키텍처로 전환하기까지의 기록.' };

export default function PageLayout({ children }: { children: ReactNode }) { return children; }
