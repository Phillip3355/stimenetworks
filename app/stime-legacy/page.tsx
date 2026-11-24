import type { Metadata } from 'next';
import ServerSlotPage from '../components/ServerSlotPage';
import { serverGroupSlots } from '../shared/siteContent.mjs';

const legacySlot = serverGroupSlots.find((slot) => slot.id === 'stime-legacy')!;

export const metadata: Metadata = {
  title: 'Stime Legacy',
  description: '기존 StimeMC 서버를 Stime Legacy로 분류한 개별 서버 페이지 슬롯입니다.',
};

export default function StimeLegacyPage() {
  return <ServerSlotPage slot={legacySlot} />;
}
