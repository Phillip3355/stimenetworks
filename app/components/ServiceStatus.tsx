'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from './LanguageProvider';

type Status = {
  state: 'preparing' | 'maintenance' | 'offline' | 'online' | 'unknown';
  players?: number;
  mapReady?: boolean;
  noticeKo?: string;
  noticeEn?: string;
};

export default function ServiceStatus({ planned = true }: { planned?: boolean }) {
  const { t, language } = useLanguage();
  const [status, setStatus] = useState<Status>({ state: planned ? 'preparing' : 'unknown' });
  useEffect(() => {
    let disposed = false;
    let pending = false;
    async function refresh() {
      if (document.hidden || pending) return;
      pending = true;
      try {
        const response = await fetch('/api/server/status', { signal: AbortSignal.timeout(7000) });
        if (!response.ok) throw Error();
        const data = await response.json();
        if (!disposed) setStatus(data);
      } catch {
        if (!disposed) setStatus({ state: 'unknown' });
      } finally {
        pending = false;
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      disposed = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  const label = {
    preparing: t('26.4 오픈 준비 중', 'Preparing for 26.4'),
    maintenance: t('서버 점검 중', 'Under maintenance'),
    offline: t('서버 오프라인', 'Server offline'),
    unknown: t('서버 상태 확인 불가', 'Status unavailable'),
    online: t(`운영 중 · 접속 ${status.players}명`, `Online · ${status.players} players`),
  }[status.state];
  const notice = language === 'ko' ? status.noticeKo : status.noticeEn;
  return (
    <span role="status" data-service={status.state} style={{ display: 'block', whiteSpace: 'normal', overflowWrap: 'anywhere', lineHeight: 1.6 }}>
      <strong>{label}</strong>
      {status.state === 'online' && !status.mapReady && t(' · 지도 연결 지연', ' · Map unavailable')}
      {notice && <span style={{ display: 'block', fontSize: '0.875rem', maxWidth: '36ch' }}>{notice}</span>}
    </span>
  );
}
