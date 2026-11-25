'use client';

import Link from 'next/link';
import { historyEntries } from '../shared/siteContent.mjs';
import { useLanguage } from './LanguageProvider';
import styles from '../styles/home-sections.module.css';

export default function HomeAbout() {
  const { language, t } = useLanguage();
  const isKorean = language === 'ko';

  return (
    <section id="about" className={`${styles.lightSection} ${styles.lightSectionBordered}`} aria-labelledby="home-about-title">
      <div className={styles.container}>
        <div className={styles.aboutSplit}>
          <div className={styles.aboutIntro}>
            <p className={styles.tealEyebrow}>{t('역사와 기반', 'History & Foundation')}</p>
            <h2 id="home-about-title">
              {t('작은 서버에서 시작해 하나의 서버 그룹으로', 'Built through years of hands-on hosting')}
            </h2>
            <p className={styles.aboutCopy}>
              {t(
                '2023년 네 명이 함께한 소규모 Bedrock 서버에서 출발한 Stime은 직접 호스팅과 운영 경험을 쌓으며 Stime 161, Stime Networks를 거쳐 오늘의 StimeMC로 성장했습니다.',
                'Beginning in 2023 as a four-player Bedrock server, Stime evolved through Stime 161 and Stime Networks into today’s multi-world StimeMC server group.',
              )}
            </p>
            <div className={styles.aboutActions}>
              <Link href="/history" className={styles.tealPill}>
                {t('전체 연혁 읽기', 'Our History')}
              </Link>
              <Link href="/rules" className={styles.tealInlineLink}>
                {t('커뮤니티 규칙', 'Rules')} <span aria-hidden="true">›</span>
              </Link>
            </div>
          </div>

          <ol className={styles.milestoneList} aria-label={t('StimeMC 주요 연혁', 'StimeMC milestones')}>
            {historyEntries.map((entry) => (
              <li key={entry.year} className={styles.milestoneRow}>
                <div className={styles.milestoneBody}>
                  <div className={styles.milestoneMeta}>
                    <time dateTime={entry.year.replace('.', '-')}>{entry.year}</time>
                    <span>{isKorean ? entry.labelKo : entry.labelEn}</span>
                  </div>
                  <h3>{isKorean ? entry.titleKo : entry.titleEn}</h3>
                  <p>{isKorean ? entry.descriptionKo : entry.descriptionEn}</p>
                </div>
                <Link href="/history" className={styles.milestoneLink}>
                  {t('기록 보기', 'Read more')} <span aria-hidden="true">›</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
