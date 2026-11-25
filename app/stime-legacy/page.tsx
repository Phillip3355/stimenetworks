import type { Metadata } from 'next';
import ServerSlotPage from '../components/ServerSlotPage';
import { serverGroupSlots } from '../shared/siteContent.mjs';

const legacySlot = serverGroupSlots.find((slot) => slot.id === 'stime-legacy')!;

export const metadata: Metadata = {
  title: 'Stime Legacy',
  description: '기존 StimeMC 월드의 맥락과 커뮤니티 기록을 보존하는 비공개 지향 레거시 서버 페이지입니다.',
};

export default function StimeLegacyPage() {
  return <ServerSlotPage slot={legacySlot} />;
}
