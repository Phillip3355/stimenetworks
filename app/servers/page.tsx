import type { Metadata } from 'next';
import ServersHub from '../components/ServersHub';
import { getServerGroupPresentation } from '../shared/serverGroup.mjs';
const group = getServerGroupPresentation();
export const metadata: Metadata = { title: 'Servers', description: group.hasActive ? group.descriptionKo : '현재 공개 운영 중인 서버는 없으며, Stime Legacy(비공개 지향)와 신규 서버(운영 전 · ???) 두 공간으로 구성됩니다. Rust 자체 프로토콜 기반 Java × Bedrock 크로스플레이를 지향합니다.' };
export default function ServersPage() { return <ServersHub />; }
