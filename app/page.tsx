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
  title: 'Stime Networks / StimeMC — Minecraft Server Group',
  description: group.hasActive
    ? group.descriptionKo
    : 'Rust 기반 서버 코어와 자체 크로스플레이 프로토콜을 지향하는 StimeMC. Stime Legacy와 운영 전 신규 서버(???), 아키텍처와 소식을 확인하세요.',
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
