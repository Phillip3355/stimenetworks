import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '실시간 월드 맵',
  description:
    'StimeMC 26.4 Terralith 크로스플레이 야생 서버의 실시간 2D 월드 맵. 청크·리전 그리드, 실시간 좌표 HUD, 접속 플레이어, 주요 건축물 마커를 탐색할 수 있습니다.',
};

export default function MapLayout({ children }: { children: React.ReactNode }) {
  return children;
}
