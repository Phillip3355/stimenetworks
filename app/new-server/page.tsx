import type { Metadata } from 'next';
import ServerSlotPage from '../components/ServerSlotPage';
import { serverGroupSlots } from '../shared/siteContent.mjs';

const newServerSlot = serverGroupSlots.find((slot) => slot.id === 'new-server')!;

export const metadata: Metadata = {
  title: '신규 산하 서버',
  description: '독립적인 브랜드와 운영 체계를 갖춘 StimeMC 신규 산하 서버 개별 페이지 슬롯입니다.',
};

export default function NewServerPage() {
  return <ServerSlotPage slot={newServerSlot} />;
}
