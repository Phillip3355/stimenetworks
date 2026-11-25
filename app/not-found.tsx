'use client';

import Link from 'next/link';
import { useLanguage } from './components/LanguageProvider';

export default function NotFound() {
  const { t } = useLanguage();
  return (
    <main
      style={{
        minHeight: '65svh',
        padding: 'calc(var(--nav-height) + 96px) var(--gutter) 96px',
        textAlign: 'center',
        background: 'var(--m2-light-canvas)',
        color: 'var(--m2-light-ink)',
      }}
    >
      <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--m2-teal-deep)', marginBottom: 16 }}>
        404
      </p>
      <h1 style={{ fontSize: 'clamp(36px, 4.5vw, 56px)', fontWeight: 400, lineHeight: 1.1, letterSpacing: '-0.015em' }}>
        {t('페이지를 찾을 수 없습니다.', 'This page could not be found.')}
      </h1>
      <div className="homeActionRow" style={{ justifyContent: 'center', marginTop: 32 }}>
        <Link href="/" className="homeActionPrimary">
          {t('홈으로 이동', 'Back to home')}
        </Link>
        <Link href="/news" className="homeActionSecondary">
          {t('StimeMC 소식', 'StimeMC news')}
        </Link>
      </div>
    </main>
  );
}
