import type { Metadata } from 'next';
import Hero from './components/Hero';
import HomeServers from './components/HomeServers';
import HomeTechnology from './components/HomeTechnology';
import HomeAbout from './components/HomeAbout';
import HomeNews from './components/HomeNews';
import { getPublishedReports } from './server/reports';
import { loadHomeReports } from './server/homeReports.mjs';
import { getServerGroupPresentation } from './shared/serverGroup.mjs';

export const dynamic = 'force-dynamic';
const group = getServerGroupPresentation();

export const metadata: Metadata = {
  title: 'Stime Networks / StimeMC — Minecraft Server Group',
  description: group.hasActive
    ? group.descriptionKo
    : '여러 독립 마인크래프트 서버를 운영하는 StimeMC 서버 그룹. Stime Legacy와 신규 산하 서버, 기술, 역사, 소식을 확인하세요.',
};

export default async function Home() {
  const news = await loadHomeReports((signal: AbortSignal) =>
    getPublishedReports().limit(3).abortSignal(signal));

  return (
    <main>
      <Hero />
      <HomeServers />
      <HomeTechnology />
      <HomeAbout />
      <HomeNews {...news} />
    </main>
  );
}
