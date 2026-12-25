import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '실시간 월드 맵',
  description:
    'StimeMC 26.4.1 Terralith 크로스플레이 야생 서버의 실시간 2D 월드 맵. Squaremap 26.4.1 미지원으로 정식 실시간 지도는 준비 중입니다.',
};

export default function MapLayout({ children }: { children: React.ReactNode }) {
  return children;
}
