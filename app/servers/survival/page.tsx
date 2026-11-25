import type { Metadata } from 'next';
import ServerDetail from '../../components/ServerDetail';
import { getServerBySlug, getServerMetadata } from '../../shared/serverGroup.mjs';
export const metadata: Metadata = getServerMetadata(getServerBySlug('survival'), { title: 'New Server — ???', description: '운영 전 단계의 신규 서버 슬롯입니다. 세부 정보와 일정은 확정 전까지 ???로 유지됩니다.' });
export default function SurvivalPage() { return <ServerDetail server={getServerBySlug('survival')!} />; }
