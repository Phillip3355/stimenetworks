import type { Metadata } from 'next';
import ServerSlotPage from '../components/ServerSlotPage';
import { serverGroupSlots } from '../shared/siteContent.mjs';

const unifiedSlot = serverGroupSlots[0];

export const metadata: Metadata = {
  title: '26.4 Terralith 야생 서버 · StimeMC',
  description: '기존 Stime Legacy와 신규 서버는 하나의 26.4 Terralith 크로스플레이 야생 서버로 통합되었습니다.',
};

export default function StimeLegacyPage() {
  return <ServerSlotPage slot={unifiedSlot} />;
}
