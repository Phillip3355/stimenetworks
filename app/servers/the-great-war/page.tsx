import type { Metadata } from 'next';
import ServerDetail from '../../components/ServerDetail';
import { getServerBySlug, getServerMetadata } from '../../shared/serverGroup.mjs';
export const metadata: Metadata = getServerMetadata(getServerBySlug('the-great-war'), { title: 'Archive Slot', description: '기존 아카이브 슬롯입니다. 현재 서버 구성은 Stime Legacy와 운영 전 신규 서버(???) 두 공간으로 정리되었습니다.' });
export default function GreatWarPage() { return <ServerDetail server={getServerBySlug('the-great-war')!} />; }
