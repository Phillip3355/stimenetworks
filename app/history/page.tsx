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
    <DocsLayout
      toc={[
        ...historyEntries.map((entry) => ({
          id: `history-${entry.year.replace(/[^0-9a-zA-Z]+/g, '-')}`,
          labelKo: `${entry.year} · ${entry.labelKo}`,
          labelEn: `${entry.year} · ${entry.labelEn}`,
        })),
        { id: 'history-today', labelKo: '지금의 운영 방향', labelEn: 'Current direction' },
      ]}
    >
      <GuideHeader
        eyebrow="STIMEMC / HISTORY"
        titleKo="운영 기록"
        titleEn="Operational history"
        descriptionKo="초기 자체 호스팅 경험부터 지금의 26.4 Terralith 크로스플레이 단일 야생 서버로 통합하기까지의 흐름을 정리했습니다."
        descriptionEn="A brief record of how StimeMC grew from early self-hosting into one unified 26.4 Terralith crossplay survival server."
      />
      <div className={styles.historyIndex}>
        <span>{t('주요 변화', 'Key milestones')}</span>
        <span>2023 — 2026</span>
      </div>
      <div className={styles.chapters}>
        {historyEntries.map((entry) => {
          const slug = entry.year.replace(/[^0-9a-zA-Z]+/g, '-');
          return (
            <section data-scroll-reveal key={entry.year} id={`history-${slug}`} className={styles.chapter} aria-labelledby={`title-${slug}`}>
              <div className={styles.chapterMeta}>
                <span className={styles.chapterYear}>{entry.year}</span>
                <span>{isKorean ? entry.labelKo : entry.labelEn}</span>
              </div>
              <h2 id={`title-${slug}`}>{isKorean ? entry.titleKo : entry.titleEn}</h2>
              <p>{isKorean ? entry.descriptionKo : entry.descriptionEn}</p>
              <ul className={styles.facts}>
                {(isKorean ? entry.pointsKo : entry.pointsEn).map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <section data-scroll-reveal id="history-today" className={styles.direction} aria-labelledby="today-title">
        <p className={styles.eyebrow}>TODAY · UNIFIED SERVER</p>
        <h2 id="today-title">{t('하나의 26.4 Terralith 야생 서버와 투명한 운영', 'One 26.4 Terralith server, run openly')}</h2>
        <p>
          {t(
            '예전에 나뉘어 있던 서버 구성을 26.4 Terralith 크로스플레이 야생 서버 하나로 통합했습니다. 바닐라 레드스톤과 공장을 그대로 유지하면서, 누구나 확인할 수 있는 규칙·업데이트 기록·1:1 문의를 중심으로 운영합니다.',
            'Earlier split plans are now unified into a single 26.4 Terralith crossplay survival server—keeping vanilla redstone and farms intact alongside public rules, changelogs, and 1:1 support.',
          )}
        </p>
        <Link href="/server-mechanism">
          {t('서버 구조 살펴보기', 'See server setup')} <span aria-hidden="true">→</span>
        </Link>
      </section>
    </DocsLayout>
  );
}
