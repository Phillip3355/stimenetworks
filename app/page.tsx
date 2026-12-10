import type { Metadata } from 'next';
import Hero from './components/Hero';
import HomeTechnology from './components/HomeTechnology';
import HomeServers from './components/HomeServers';
import HomeAbout from './components/HomeAbout';
import HomeNews from './components/HomeNews';
import { getPublishedReports } from './server/reports';
import { loadHomeReports } from './server/homeReports.mjs';
import { getServerGroupPresentation } from './shared/serverGroup.mjs';

export const dynamic = 'force-dynamic';
const group = getServerGroupPresentation();

export const metadata: Metadata = {
  title: 'StimeMC — 26.4 Terralith 크로스플레이 야생 서버',
  description: group.hasActive
    ? group.descriptionKo
    : 'Java PC와 Bedrock 모바일·콘솔이 별도 모드 없이 함께 즐기는 26.4 Terralith 크로스플레이 야생 서버. 투명한 커뮤니티, 업데이트 기록, 명확한 규칙으로 운영합니다.',
};

export default async function Home() {
  const news = await loadHomeReports((signal: AbortSignal) =>
    getPublishedReports().limit(3).abortSignal(signal));

  return (
    <main>
      <Hero />
      <HomeTechnology />
      <HomeServers />
      <HomeAbout />
      <HomeNews {...news} />
    </main>
  );
}
