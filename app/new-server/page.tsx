import type { Metadata } from 'next';
import ServerSlotPage from '../components/ServerSlotPage';
import { serverGroupSlots } from '../shared/siteContent.mjs';

const newServerSlot = serverGroupSlots.find((slot) => slot.id === 'new-server')!;

export const metadata: Metadata = {
  title: '신규 서버 · ???',
  description: '운영 전 단계의 StimeMC 신규 서버 페이지입니다. 확정 전 세부 정보는 ???로 유지됩니다.',
};

export default function NewServerPage() {
  return <ServerSlotPage slot={newServerSlot} />;
}
