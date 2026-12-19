import type { Metadata } from 'next';
import ServerSlotPage from '../components/ServerSlotPage';
import { serverGroupSlots } from '../shared/siteContent.mjs';

const unifiedSlot = serverGroupSlots[0];

export const metadata: Metadata = {
  title: '26.4 Terralith 야생 서버',
  description: 'Java PC와 Bedrock(모바일·Windows)이 모드 없이 함께하는 StimeMC 26.4 Terralith 야생 서버.',
};

export default function NewServerPage() {
  return <ServerSlotPage slot={unifiedSlot} />;
}
