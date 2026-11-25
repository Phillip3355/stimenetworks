'use client';

import Link from 'next/link';
import GuideHeader from '../components/GuideHeader';
import DocsLayout from '../components/DocsLayout';
import { useLanguage } from '../components/LanguageProvider';
import { historyEntries } from '../shared/siteContent.mjs';
import styles from '../styles/history.module.css';

export default function HistoryPage() {
  const { language, t } = useLanguage();
  const isKorean = language === 'ko';

  return (
    <DocsLayout toc={[...historyEntries.map((entry) => ({ id: `history-${entry.year.replace(/[^0-9a-zA-Z]+/g, '-')}`, labelKo: `${entry.year} · ${entry.labelKo}`, labelEn: `${entry.year} · ${entry.labelEn}` })), { id: 'history-today', labelKo: '지금의 방향', labelEn: 'Current direction' }]}>
      <GuideHeader eyebrow="STIMEMC / ARCHIVE" titleKo="간략한 운영 기록" titleEn="Brief operational record" descriptionKo="초기 자체 호스팅에서 오늘의 Rust 기반 서버 아키텍처로 전환하기까지의 핵심 배경만 간략히 남깁니다." descriptionEn="A concise record of the shift from early self-hosting to today’s Rust-based server architecture." />
      <div className={styles.historyIndex}><span>{t('핵심 전환 요약', 'Key transitions')}</span><span>2023 — 2026</span></div>
      <div className={styles.chapters}>
        {historyEntries.map((entry) => {
          const slug = entry.year.replace(/[^0-9a-zA-Z]+/g, '-');
          return (
          <section data-scroll-reveal key={entry.year} id={`history-${slug}`} className={styles.chapter} aria-labelledby={`title-${slug}`}>
            <div className={styles.chapterMeta}><span className={styles.chapterYear}>{entry.year}</span><span>{isKorean ? entry.labelKo : entry.labelEn}</span></div>
            <h2 id={`title-${slug}`}>{isKorean ? entry.titleKo : entry.titleEn}</h2>
            <p>{isKorean ? entry.descriptionKo : entry.descriptionEn}</p>
            <ul className={styles.facts}>{(isKorean ? entry.pointsKo : entry.pointsEn).map((point) => <li key={point}>{point}</li>)}</ul>
          </section>
          );
        })}
      </div>
      <section data-scroll-reveal id="history-today" className={styles.direction} aria-labelledby="today-title">
        <p className={styles.eyebrow}>TODAY / ARCHITECTURE</p>
        <h2 id="today-title">{t('퍼포먼스와 자체 프로토콜 중심의 재정비', 'Refocused around performance and an in-house protocol')}</h2>
        <p>{t('현재 공개 운영 중인 서버는 없으며, 기존 커뮤니티 보존 성격의 Stime Legacy와 운영 전 단계의 신규 서버(???) 두 공간으로 단순화했습니다. 기술 구현은 Rust 서버 코어와 자체 크로스플레이 프로토콜에 집중하고 있습니다.', 'No public server is currently live. Spaces are simplified into the private-leaning Stime Legacy and the pre-launch New Server (???), while engineering focuses on the Rust core and custom crossplay protocol.')}</p>
        <Link href="/server-mechanism">{t('Rust 아키텍처 살펴보기', 'Explore Rust architecture')} <span aria-hidden="true">→</span></Link>
      </section>
    </DocsLayout>
  );
}
